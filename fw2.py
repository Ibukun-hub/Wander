s=open('src/main.jsx').read()
def sub(a,b,c=1):
    global s
    assert a in s,a;s=s.replace(a,b,c)
def between(a,b,new):
    global s
    i=s.index(a);j=s.index(b);s=s[:i]+new+s[j:]
sub("import {PLACES,LANDS_INFO,IDS,pictures} from './data.js';","""import {pictures,thumb} from './data.js';
import {REGIONS,COUNTRIES,PLACES} from './atlas.js';""")
between("const loadState=","const NAMES=","""const TKEY='wander.thumbs.v1';
const known=(i)=>PLACES[i]||(i.startsWith('land:')&&COUNTRIES[i.slice(5)]);
const loadState=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return s?{...fresh,...s,saved:(s.saved||[]).filter(known)}:fresh;}catch{return fresh;}};
const loadThumbs=()=>{try{return JSON.parse(localStorage.getItem(TKEY))||{};}catch{return {};}};
const info=(id)=>id.startsWith('land:')?{name:COUNTRIES[id.slice(5)].name,country:id.slice(5),area:'A country on your mind',wish:true}:PLACES[id];
const cname=(id)=>COUNTRIES[info(id).country].name;
""")
between("const GLIMPSE=","const MONTHS=","")
between("function plan(s){","function Sheet(","""function plan(s){
  const places=s.saved.filter(i=>PLACES[i]);if(!places.length)return{days:[],left:[]};
  const per=s.pace==='full'?2:1,days=[],queue=[...places];let at=PLACES[queue[0]];
  const where=(p)=>`${p.base}, ${COUNTRIES[p.country].name}`;
  days.push({where:where(at),what:'Arrive and settle in'});
  while(queue.length&&days.length<s.nights){
    const next=PLACES[queue[0]];
    if(next.country!==at.country){days.push({where:`${COUNTRIES[at.country].name} to ${COUNTRIES[next.country].name}`,what:'Travel between countries. Allow the whole day'});at=next;continue;}
    if(next.base!==at.base){days.push({where:`${at.base} to ${next.base}`,what:'Travel day. Allow most of it'});at=next;continue;}
    const take=[queue.shift()];if(per===2&&queue.length&&PLACES[queue[0]].base===at.base&&PLACES[queue[0]].country===at.country)take.push(queue.shift());
    days.push({where:where(at),what:take.map(i=>PLACES[i].name).join(', then ')});
  }
  while(days.length<s.nights)days.push({where:where(at),what:'Left open for wandering'});
  days.push({where:where(at),what:'Head home'});
  return{days,left:queue};
}
function brief(s){
  const p=plan(s),lands=s.saved.filter(i=>i.startsWith('land:')).map(i=>info(i).name);
  const countries=[...new Set(s.saved.filter(i=>PLACES[i]).map(cname))];
  return ['WANDER trip enquiry',...(countries.length?[`Countries: ${countries.join(', ')}`]:[]),`When: ${s.month}`,`Length: ${s.nights} nights`,`Travellers: ${s.party}`,`Pace: ${s.pace==='full'?'Full days':'Unhurried'}`,'',
    ...(s.saved.some(i=>PLACES[i])?['Places saved:',...s.saved.filter(i=>PLACES[i]).map(i=>`- ${PLACES[i].name} (${cname(i)})`),'']:[]),
    ...(p.days.length?['Draft route:',...p.days.map((d,i)=>`Day ${i+1} (${d.where}): ${d.what}`)]:[]),
    ...(p.left.length?[`Did not fit: ${p.left.map(i=>PLACES[i].name).join(', ')}`]:[]),
    ...(lands.length?['',`Also curious about: ${lands.join(', ')}`]:[])].join('\\n');
}

""")
# sheet
sub('<p className="jp"><span lang="ja">{p.jp}</span> · {p.area}</p>','<p className="jp">{p.local&&<><span lang={p.lang}>{p.local}</span> · </>}{p.area}, {COUNTRIES[p.country].name}</p>')
# journal
sub("function Journal({s,set,pics,","function Journal({s,set,pics,thumbs,")
sub("<header><h2>My Journey</h2>","<header><div><h2>My Journey</h2>{s.saved.length>0&&<p>{s.saved.length} saved across {new Set(s.saved.map(cname)).size} {new Set(s.saved.map(cname)).size===1?'country':'countries'}</p>}</div>")
sub("Walk east into Japan, choose a place you find there and save it.","Take any road, step into a country, choose a place you find there and save it.")
sub('{pics[id]?<img src={pics[id][0]} alt=""/>:<span/>}','{pics[id]||thumbs[id]?<img src={thumbs[id]||pics[id][0]} alt=""/>:<span/>}')
sub('<span>{x.area}</span>','<span><b>{cname(id)}</b> · {x.area}</span>')
sub('max="21"','max="45"');sub('Math.min(21,','Math.min(45,')
sub('<p>Save a place in Japan to draft a day-by-day route.</p>','<p>Save a place to draft a day-by-day route.</p>')
between("function App(){","createRoot(","""function App(){
  const canvas=useRef(),veil=useRef(),eng=useRef();
  const [load,setLoad]=useState({p:0,label:'Opening the map'});
  const [failed,setFailed]=useState(false);
  const [scene,setScene]=useState('loading');
  const [busy,setBusy]=useState(false);const busyRef=useRef(false);
  const [dir,setDir]=useState(null);
  const [land,setLand]=useState(null);const [spot,setSpot]=useState(null);const [arrived,setArrived]=useState(false);
  const [journal,setJournal]=useState(false);const [title,setTitle]=useState(null);
  const [pics,setPics]=useState({});const [thumbs,setThumbs]=useState(loadThumbs);
  const [s,setS]=useState(loadState);const [toast,setToast]=useState('');
  const set=useCallback(u=>setS(o=>({...o,...u})),[]);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}},[s]);
  useEffect(()=>{try{localStorage.setItem(TKEY,JSON.stringify(thumbs));}catch{}},[thumbs]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2600);return()=>clearTimeout(t);},[toast]);
  useEffect(()=>{if(!COUNTRIES[scene]){setTitle(null);return;}setTitle(scene);const t=setTimeout(()=>setTitle(null),4200);return()=>clearTimeout(t);},[scene]);
  useEffect(()=>{(async()=>{try{
      const e=new Engine(canvas.current,{veil:veil.current,reduced,mobile});eng.current=e;window.__wander=e;window.__atlas={REGIONS,COUNTRIES,PLACES};
      e.onScene=n=>{setScene(n);setDir(null);setLand(null);setSpot(null);setArrived(false);};
      e.onWorld=k=>{const made=pictures(e,k);setPics(o=>({...o,...made}));};
      await e.load((p,label)=>setLoad({p,label}));
    }catch(err){console.error(err);setFailed(true);}})();},[]);

  const run=useCallback(async fn=>{if(busyRef.current)return;busyRef.current=true;setBusy(true);try{await fn(eng.current);}catch(err){console.error(err);const v=veil.current;v.style.opacity=0;setToast('That road gave way. Try again.');}finally{busyRef.current=false;setBusy(false);}},[]);
  const marker=useCallback(id=>el=>{const e=eng.current;if(!e)return;if(el)e.markers.set(id,el);else e.markers.delete(id);},[]);

  const country=COUNTRIES[scene],region=REGIONS[scene];
  const open=()=>run(e=>e.openDoor());
  const choose=d=>{if(busyRef.current)return;setDir(d);eng.current.face(d);};
  const walk=d=>run(async e=>{setDir(d);await e.goRegion(d);});
  const pickLand=id=>run(async e=>{setLand(id);await e.enterCountry(id);});
  const pickSpot=id=>run(async e=>{setSpot(id);setArrived(false);setTitle(null);await e.visit(id);setArrived(true);});
  const closeSpot=()=>run(async e=>{setSpot(null);await e.visit(null);});
  const go=name=>run(async e=>{setJournal(false);await e.travel(name);});
  const save=id=>{const on=s.saved.includes(id);set({saved:on?s.saved.filter(x=>x!==id):[...s.saved,id]});setToast(`${info(id).name} ${on?'removed from':'saved to'} My Journey`);
    if(!on&&pics[id])thumb(pics[id][0]).then(t=>t&&setThumbs(o=>({...o,[id]:t})));};
  const remove=id=>{set({saved:s.saved.filter(x=>x!==id)});setThumbs(({[id]:_,...rest})=>rest);setToast(`${info(id).name} removed`);};
  const visitSaved=id=>{setJournal(false);const x=info(id);
    run(async e=>{if(e.world.name!==x.country)await e.travel(x.country);if(!x.wish){setTitle(null);setSpot(id);setArrived(false);await e.visit(id);setArrived(true);}});};
  const back=()=>{
    if(journal)return setJournal(false);
    if(country)return spot?closeSpot():go(country.region);
    if(region)return go('crossroads');
    if(scene==='crossroads')return dir?choose(null):go('entrance');
  };

  useEffect(()=>{const k=ev=>{
    if(/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName))return;
    if(ev.key==='Escape'){back();return;}
    if(ev.key.toLowerCase()==='j'&&scene!=='loading'){setJournal(v=>!v);return;}
    if(journal)return;
    const d={ArrowUp:'north',ArrowRight:'east',ArrowDown:'south',ArrowLeft:'west'}[ev.key];
    if(d&&scene==='crossroads'){ev.preventDefault();choose(d);}
    if(ev.key==='Enter'&&ev.target.tagName!=='BUTTON'){if(scene==='entrance')open();else if(scene==='crossroads'&&dir)walk(dir);}
  };window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k);});

  const ready=scene!=='loading';
  const line=scene==='entrance'?'Somewhere, something is waiting.':
    scene==='crossroads'?(dir?REGIONS[dir].glimpse:'Four roads. Which one calls you?'):
    region?(region.lookout.line||'Choose where to set foot.'):
    country&&!spot?'Look around. Choose a place to walk to.':'';

  return <main className={`s-${scene}${spot?' has-sheet':''}`}>
    <canvas ref={canvas} aria-hidden="true"/>
    <div className="grade" aria-hidden="true"/>
    <div className="veil" ref={veil} aria-hidden="true"/>
    {!ready&&!failed&&<div className="loading" role="status"><p className="mark">WANDER</p><p>There is more to the world than you know.</p>
      <div className="bar"><i style={{transform:`scaleX(${load.p})`}}/></div><small>{load.label}</small></div>}
    {failed&&<div className="loading"><p className="mark">WANDER</p><p>This world needs 3D graphics, which this browser couldn’t start.</p><small>Turn on hardware acceleration or try a recent version of Chrome, Safari, Firefox or Edge.</small></div>}
    {ready&&<>
      <div className="chrome" inert={journal?'':undefined}>
        <button className="mark" onClick={()=>scene!=='entrance'&&go('entrance')} aria-label="WANDER. Leave and return to the doorway">WANDER</button>
        <button className="journey" onClick={()=>setJournal(true)} aria-label={`My Journey, ${s.saved.length} saved`}>My Journey<span>{s.saved.length}</span></button>

        {scene==='entrance'&&!busy&&<button className="door-hit" onClick={open} aria-label="Open the door"/>}

        {scene==='crossroads'&&<nav aria-label="Directions">{Object.keys(REGIONS).map(d=>
          <button key={d} ref={marker(d)} className={`marker road${dir===d?' active':''}${busy?' hide':''}`}
            onPointerEnter={e=>e.pointerType==='mouse'&&!dir&&choose(d)} onFocus={e=>e.target.matches(':focus-visible')&&choose(d)}
            onClick={()=>dir===d?walk(d):choose(d)}><span>{REGIONS[d].name}</span></button>)}</nav>}

        {region&&<nav aria-label="Countries">{region.countries.map(c=>
          <button key={c.id} data-country={c.id} ref={marker(c.id)} className={`marker land${land===c.id?' active':''}${busy?' hide':''}`} onClick={()=>pickLand(c.id)}><span>{c.name}</span></button>)}</nav>}

        {country&&<nav aria-label="Places to discover">{Object.entries(country.places).map(([k,p])=>
          <button key={k} data-place={k} ref={marker(k)} className={`marker place${s.saved.includes(k)?' kept':''}${busy||spot||title?' hide':''}`} onClick={()=>pickSpot(k)}><i aria-hidden="true"/><span>{p.name}</span></button>)}</nav>}

        {title&&!spot&&<div className="arrival" key={title}><h1>{COUNTRIES[title].name}</h1><p>{COUNTRIES[title].line}</p></div>}

        <div className={`say${busy||spot||title?' quiet':''}`} aria-live="polite">
          <p key={line}>{line}</p>
          <div className="say-actions">
            {scene==='entrance'&&!busy&&<button className="primary" onClick={open}>Open the door</button>}
            {scene==='crossroads'&&dir&&!busy&&<button className="primary" onClick={()=>walk(dir)}>Walk {dir}</button>}
          </div>
        </div>

        <div className="ways">
          {scene!=='entrance'&&!busy&&<button onClick={back}>{country?(spot?'Step back':`Back to the ${REGIONS[country.region].name}`):region?'Back to the four roads':dir?'Face north':'Back to the door'}</button>}
          {country&&!busy&&<button className="home" onClick={()=>go('crossroads')}>Four roads</button>}
        </div>
        {spot&&arrived&&<Sheet id={spot} pics={pics} saved={s.saved} onSave={save} onClose={closeSpot} onJourney={()=>setJournal(true)}/>}
      </div>
      {journal&&<Journal s={s} set={set} pics={pics} thumbs={thumbs} onClose={()=>setJournal(false)} onRemove={remove} onVisit={visitSaved} onCrossroads={()=>go('crossroads')}/>}
      <p className={`toast${toast?' on':''}`} role="status">{toast}</p>
    </>}
  </main>;
}
""")
open('src/main.jsx','w').write(s)

def f(name,a,b):
    t=open('src/'+name).read();assert a in t,(name,a);open('src/'+name,'w').write(t.replace(a,b,1))
f('world.js',"scene.add(mesh);\n  mesh.userData.reflect","scene.add(mesh);mesh.userData.rt=rt;\n  mesh.userData.reflect")
f('engine.js',"const C=COUNTRIES[id],R=REGIONS[C.region].lookout,v=R.views[id];","const C=COUNTRIES[id],R=REGIONS[C.region].lookout,v=R.views[id];this.veil.dataset.label=C.name;")
f('engine.js',"const R=REGIONS[dir].lookout;\n","const R=REGIONS[dir].lookout;this.veil.dataset.label='';\n")
f('engine.js',"  async travel(name,color){\n","  async travel(name,color){\n    this.veil.dataset.label=COUNTRIES[name]?.name||'';\n")
t=open('src/styles.css').read()
t=t.replace(".veil{position:fixed;inset:0;opacity:0;pointer-events:none;z-index:2}",""".veil{position:fixed;inset:0;opacity:0;pointer-events:none;z-index:2;display:grid;place-items:center}
.veil::after{content:attr(data-label);font:600 clamp(28px,5vw,48px) var(--serif);letter-spacing:.12em;color:var(--ink)}
.arrival{position:absolute;left:0;right:0;bottom:15vh;text-align:center;padding:0 20px;animation:arrive 4.2s ease both;text-shadow:0 2px 22px rgba(8,12,24,.9),0 0 4px rgba(8,12,24,.6)}
.arrival h1{font:600 clamp(40px,7vw,76px)/1.1 var(--serif)}.arrival p{font:400 clamp(16px,2vw,20px) var(--serif);margin-top:8px;text-wrap:balance}
@keyframes arrive{0%{opacity:0}18%,78%{opacity:1}100%{opacity:0}}
.journal header p{font-size:14px;color:#5b6272;margin-top:4px}.found span b{font-weight:500;color:var(--verm)}""")
open('src/styles.css','w').write(t)
