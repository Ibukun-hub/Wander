def sub(f,a,b):
    s=open('src/'+f).read();assert a in s,(f,a);open('src/'+f,'w').write(s.replace(a,b,1))
sub('world.js',"mirror.up.copy(up);","mirror.view=cam.view?{...cam.view}:null;mirror.up.copy(up);")
sub('engine.js',"this.walking=false;this.orbit","this.inset={x:0,y:0};this.walking=false;this.orbit")
sub('engine.js',"cam.fov=this.fov(this.baseFov);cam.updateProjectionMatrix();","""cam.fov=this.fov(this.baseFov);
    // slide the view so the subject stays clear of an open discovery sheet
    if(Math.abs(this.inset.x)>.5||Math.abs(this.inset.y)>.5)cam.setViewOffset(this.w,this.h,this.inset.x,this.inset.y,this.w,this.h);else cam.view=null;
    cam.updateProjectionMatrix();""")
sub('engine.js',"  async visit(id){\n    if(this.world.name!=='japan')return;","""  sheet(open){
    const wide=this.w>=900;gsap.to(this.inset,{x:open&&wide?210:0,y:open&&!wide?this.h*.29:0,duration:this.reduced?.01:1.1,ease:'power2.inOut',overwrite:true});
  }
  async visit(id){
    if(this.world.name!=='japan')return;this.sheet(!!id);""")
sub('engine.js',"this.walking=false;this.mouse.sx","this.inset.x=this.inset.y=0;this.walking=false;this.mouse.sx")
s=open('src/engine.js').read();a=s.index("  place(){")
s=s[:a]+'''  place(){
    const W=this.w,H=this.h,v=V(),items=[];
    for(const [id,el] of this.markers){
      const a=this.world.anchors[id];if(!a){continue;}
      v.copy(a).applyMatrix4(this.camera.matrixWorldInverse);const behind=v.z>0;v.applyMatrix4(this.camera.projectionMatrix);
      let x=(v.x+1)/2*W,y=(1-v.y)/2*H;
      if(behind){x=W-x;y=H;}
      const mx=Math.min(78,W*.2),off=behind||x<mx||x>W-mx;
      const px=clamp(x,mx,W-mx),py=behind?H-(this.mobile?170:88):clamp(y,96,H-(this.mobile?190:150));
      const span=el.querySelector('span');items.push({el,x:px,y:py,off,w:span.offsetWidth,h:span.offsetHeight+22});
    }
    // lift labels that would sit on top of one another
    items.sort((a,b)=>b.y-a.y);const done=[];
    for(const it of items){let moved=true;while(moved){moved=false;for(const o of done)if(Math.abs(it.x-o.x)<(it.w+o.w)/2+6&&it.y>o.y-o.h&&it.y-it.h<o.y){it.y=o.y-o.h-1;moved=true;}}
      done.push(it);it.el.style.transform=`translate(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px)`;it.el.classList.toggle('pinned',it.off);}
  }
}
'''
open('src/engine.js','w').write(s)
