def sub(f,a,b,c=1):
    s=open('src/'+f).read();assert a in s,(f,a);open('src/'+f,'w').write(s.replace(a,b,c))
# expose shared builders to country modules (behaviour unchanged)
sub('scenes.js',"function paint(","export function paint(")
sub('scenes.js',"function paving(","export function paving(")
sub('scenes.js',"const base=(name,env,extra)","export const base=(name,env,extra)")
sub('scenes.js',"function palms(","export function palms(")

s=open('src/engine.js').read()
s=s.replace("import {entrance,crossroads,east,japan,AT,DIRS,SPOTS,LANDS} from './scenes.js';","""import {entrance,crossroads,AT,DIRS} from './scenes.js';
import {REGIONS,COUNTRIES} from './atlas.js';""")
a=s.index("const HOME={");b=s.index("const OFFSET")
s=s[:a]+"""const HOME={
  entrance:{pos:[1.5,2.7,14.6],look:[0,4.4,0],fov:50},
  crossroads:{pos:[0,5.4,11],look:[0,2,-9],fov:55},
};
const KEEP=3; // built places held in memory besides the doorway and the crossroads
"""+s[b:]
# lazy loading
a=s.index("  async load(progress){");b=s.index("    progress(.8,'Waiting")
s=s[:a]+"""  async load(progress){
    const list=[['entrance',entrance,'Raising the old doorway'],['crossroads',crossroads,'Laying the four roads']];
    await document.fonts?.ready;
    for(let i=0;i<list.length;i++){const [k,fn,label]=list[i];progress(i/(list.length+1),label);await next();this.worlds[k]=fn();}
"""+s[b:]
a=s.index("  set(name,{keepCamera}={}){")
s=s[:a]+"""  // build a region or country the first time it is needed, and let go of the oldest
  ensure(key){
    let w=this.worlds[key];
    if(!w){const def=COUNTRIES[key]||REGIONS[key].lookout;w=this.worlds[key]=def.build();w.name=key;
      this.recent=(this.recent||[]);
      this.renderer.compile(w.scene,this.camera);
      if(COUNTRIES[key])this.onWorld?.(key);}
    if(COUNTRIES[key]||REGIONS[key]){this.recent=[key,...(this.recent||[]).filter(k=>k!==key)];
      while(this.recent.length>KEEP){const old=this.recent.pop();if(this.worlds[old]!==this.world)this.dispose(old);else{this.recent.unshift(old);break;}}}
    return w;
  }
  dispose(key){
    const w=this.worlds[key];if(!w)return;
    w.scene.traverse(o=>{o.geometry?.dispose();o.shadow?.map?.dispose();if(o.userData.rt)o.userData.rt.dispose();if(o.isInstancedMesh)o.dispose();});
    delete this.worlds[key];
  }
  home(name){return COUNTRIES[name]?.home||REGIONS[name]?.lookout.home||HOME[name];}
"""+s[a:]
s=s.replace("const h=HOME[name];this.pos.set(...h.pos);this.look.set(...h.look);this.baseFov=h.fov;","const h=this.home(name);this.pos.set(...h.pos);this.look.set(...h.look);this.baseFov=h.fov||55;")

# crossroads → any region; region → any country
a=s.index("  async goEast(){");b=s.index("  /* ── moving back ── */")
s=s[:a]+"""  // the same follow shot for every road
  async goRegion(dir){
    await this.face(dir);const [a,b]=DIRS[dir].v;const along=(d,side)=>[a*d-b*side,b*d+a*side];
    this.stroll([along(7,0),along(14,1),along(23,0)],4.6);
    const [px,pz]=along(13,.6),[lx,lz]=along(30,0);
    this.move([px,4.4,pz],[lx,3.4,lz],4.6,'sine.inOut');
    await new Promise(r=>setTimeout(r,this.reduced?0:2900));
    const R=REGIONS[dir].lookout;
    await this.veilTo(1,R.veil,1.3);
    await next();this.ensure(dir);this.set(dir);const home=R.home;
    this.pos.set(home.pos[0],home.pos[1]+4,home.pos[2]+12);
    const w=this.world,t=w.traveller,[sx,sz]=R.spawn,[ex,ez]=R.enter;t.position.set(sx,w.height(sx,sz)+.06,sz);t.rotation.y=0;
    this.move(home.pos,home.look,3.4,'power2.out');this.stroll([R.enter],2.4);
    await this.veilTo(0,null,1.6);
  }
  async viewRegion(){const R=REGIONS[this.world.name]?.lookout;if(R)await this.move(R.home.pos,R.home.look,2);}
  /* walk toward a country seen from the lookout, then arrive inside it */
  async enterCountry(id){
    const C=COUNTRIES[id],R=REGIONS[C.region].lookout,v=R.views[id];
    if(this.world.name===C.region&&v){
      this.stroll(v.walk,5);
      this.move(v.pos,v.look,3.4,'power2.in');
      await new Promise(r=>setTimeout(r,this.reduced?0:2200));
    }
    await this.veilTo(1,C.veil,1.2);
    await next();this.arrive(id);
    await this.veilTo(0,null,1.6);
    await this.arriving;
  }
  // each country has its own way in: a camera path and a first walk
  arrive(id){
    const C=COUNTRIES[id];this.ensure(id);this.set(id);
    const w=this.world,t=w.traveller,[sx,sz]=C.spawn;t.position.set(sx,w.height(sx,sz)+.06,sz);t.rotation.y=0;
    const h=C.home,keys=C.arrival.keys,each=C.arrival.duration/keys.length;
    this.pos.set(...keys[0].pos);this.look.set(...keys[0].look);
    const path=[...keys.slice(1),{pos:h.pos,look:h.look}];const mine=this.token=(this.token||0)+1;
    this.stroll(C.arrival.walk,C.arrival.speed||2.2);
    this.arriving=(async()=>{for(let i=0;i<path.length;i++){if(this.token!==mine||this.world.name!==id)return;
      await this.move(path[i].pos,path[i].look,each,path.length===1?'power2.out':i===0?'sine.in':i===path.length-1?'sine.out':'none');}})();
  }
  sheet(open){
    const wide=this.w>=900;gsap.to(this.inset,{x:open&&wide?210:0,y:open&&!wide?this.h*.29:0,duration:this.reduced?.01:1.1,ease:'power2.inOut',overwrite:true});
  }
  async visit(id){
    const C=COUNTRIES[this.world.name];if(!C)return;this.sheet(!!id);
    const w=this.world,t=w.traveller;this.drag.yaw=this.drag.pitch=0;
    const hub=C.hub||C.arrival.walk[C.arrival.walk.length-1];
    if(!id){this.move(C.home.pos,C.home.look,2.2);await this.stroll(C.hub?[C.hub,...C.arrival.walk]:C.arrival.walk,7);t.rotation.y=0;return;}
    const s=C.places[id];
    this.move(s.cam,s.look,3);
    // from far away, set off from the crossing of the lanes
    if(Math.hypot(t.position.x-s.walk[0][0],t.position.z-s.walk[0][1])>14)t.position.set(s.walk[0][0],w.height(...s.walk[0])+.06,s.walk[0][1]);
    await this.stroll(s.walk,6);
    t.rotation.y=Math.atan2(-(s.look[0]-t.position.x),-(s.look[2]-t.position.z));
  }
"""+s[b:]
a=s.index("  async travel(name,color='#d9dccf'){");b=s.index("  // pictures for the journal")
s=s[:a]+"""  async travel(name,color){
    await this.veilTo(1,color||COUNTRIES[name]?.veil||REGIONS[name]?.lookout.veil||'#d9dccf',.8);
    await next();
    if(name==='crossroads')this.arriveCross();
    else if(COUNTRIES[name])this.arrive(name);
    else if(REGIONS[name]){this.ensure(name);this.set(name);const R=REGIONS[name].lookout,t=this.world.traveller,[x,z]=R.enter;t.position.set(x,this.world.height(x,z)+.06,z);t.rotation.y=0;}
    else if(name==='entrance'){const w=this.worlds.entrance;w.doors.forEach(d=>d.rotation.y=0);w.spill.intensity=0;w.pool.material.opacity=0;w.traveller.position.set(.25,.06,6.4);w.traveller.rotation.y=0;this.set('entrance');this.atmosphere(null,0);}
    await this.veilTo(0,null,1.1);
    if(COUNTRIES[name])await this.arriving;
  }

"""+s[b:]
s=s.replace("snapshot(world,cam,look,fov=42,W=720,H=450){\n    const w=this.worlds[world]","snapshot(world,cam,look,fov=42,W=720,H=450){\n    const w=this.worlds[world]")
# shadows follow the traveller in countries and at the crossroads
s=s.replace("""if(w.name!=='entrance'){const t=w.traveller.position;if(w.name==='japan'||w.name==='crossroads'){w.sun.target.position.set(t.x*.6,0,t.z*.6+(w.name==='japan'?-14:0));""","""{const t=w.traveller.position,fz=w.name==='crossroads'?0:COUNTRIES[w.name]?.followZ;if(fz!==undefined){w.sun.target.position.set(t.x*.6,0,t.z*.6+fz);""")
assert "followZ" in s
open('src/engine.js','w').write(s)
