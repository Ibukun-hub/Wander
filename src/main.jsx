import React,{useEffect,useRef,useState,useCallback} from 'react';
import {createRoot} from 'react-dom/client';
import {Engine} from './engine.js';
import {pictures,thumb} from './data.js';
import {REGIONS,COUNTRIES,PLACES} from './atlas.js';
import {journey,MONTHS,LIMITS} from './journey.js';

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=matchMedia('(pointer: coarse)').matches||innerWidth<720;
const KEY='wander.journey.v1';
const TKEY='wander.thumbs.v1';
const J=journey(PLACES,COUNTRIES);
const {info,cname,plan,brief}=J;
const read=(k)=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
const loadState=()=>J.cleanState(read(KEY));
const loadThumbs=()=>J.cleanThumbs(read(TKEY));

// a number box that lets you finish typing before it applies the limits
function Count({label,value,range:[min,max],onValue}){
  const [text,setText]=useState(String(value));
  useEffect(()=>setText(String(value)),[value]);
  return <label>{label}<input type="number" inputMode="numeric" min={min} max={max} value={text}
    onChange={e=>{setText(e.target.value);const n=Number(e.target.value);if(Number.isInteger(n)&&n>=min&&n<=max)onValue(n);}}
    onBlur={()=>{const n=Math.round(Number(text));const v=text===''||!Number.isFinite(n)?value:Math.max(min,Math.min(max,n));setText(String(v));onValue(v);}}/></label>;
}

// something went wrong that the page cannot draw its way out of
function Notice({text,hint,children}){
  return <div className="loading" role="alert"><p className="mark">WANDER</p><p>{text}</p>{hint&&<small>{hint}</small>}<div className="recover">{children}</div></div>;
}
const reload=()=>location.reload();
class Guard extends React.Component{
  state={broken:false};
  static getDerivedStateFromError(){return {broken:true};}
  render(){if(!this.state.broken)return this.props.children;
    return <main><Notice text="Something went wrong on this path." hint="Reloading usually fixes it. If not, start again with an empty journey.">
      <button className="primary" onClick={reload}>Reload</button>
      <button onClick={()=>{try{localStorage.removeItem(KEY);localStorage.removeItem(TKEY);}catch{}reload();}}>Clear saved places and reload</button></Notice></main>;}
}

function Sheet({id,pics,saved,onSave,onClose,onJourney}){
  const p=PLACES[id];const ref=useRef();const [shot,setShot]=useState(0);
  useEffect(()=>{setShot(0);ref.current?.focus({preventScroll:true});ref.current.scrollTop=0;},[id]);
  const on=saved.includes(id);
  return <aside className="sheet" ref={ref} tabIndex={-1} aria-label={p.name}>
    <button className="close" onClick={onClose} aria-label="Close and step back">×</button>
    <figure>{pics[id]&&<img src={pics[id][shot]} alt={`${p.name}, as seen in the WANDER world`}/>}
      <div className="shots">{[0,1].map(i=><button key={i} aria-pressed={shot===i} onClick={()=>setShot(i)}>{i?'From the path':'Close up'}</button>)}</div></figure>
    <div className="body">
      <h2>{p.name}</h2><p className="jp">{p.local&&<><span lang={p.lang}>{p.local}</span> · </>}{p.area}, {COUNTRIES[p.country].name}</p>
      <p className="lede">{p.line}</p>
      <h3>What you can do here</h3><ul>{p.do.map(x=><li key={x}>{x}</li>)}</ul>
      <h3>Before you go</h3><dl>{p.info.map(([a,b])=><React.Fragment key={a}><dt>{a}</dt><dd>{b}</dd></React.Fragment>)}</dl>
      <p className="fine">Prices, hours and access change, so confirm with the site before you travel. Pictures are views from the WANDER world, not photographs.</p>
    </div>
    <div className="actions">
      <button className="primary" aria-pressed={on} onClick={()=>onSave(id)}>{on?'Saved to My Journey ✓':'Save to My Journey'}</button>
      {on&&<button onClick={onJourney}>Open My Journey</button>}
    </div>
  </aside>;
}

function Journal({s,set,pics,thumbs,onClose,onRemove,onVisit,onCrossroads}){
  const ref=useRef();const [copied,setCopied]=useState('');
  useEffect(()=>{const from=document.activeElement;ref.current?.focus();return()=>{if(from?.isConnected)from.focus({preventScroll:true});};},[]);
  useEffect(()=>setCopied(''),[s]);
  const p=plan(s);
  const move=(i,d)=>{const a=[...s.saved];const j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];set({saved:a});};
  const copy=async()=>{try{await navigator.clipboard.writeText(brief(s));setCopied('ok');}catch{setCopied('manual');}};
  return <div className="journal" role="dialog" aria-modal="true" aria-label="My Journey" ref={ref} tabIndex={-1}>
    <header><div><h2>My Journey</h2>{s.saved.length>0&&<p>{s.saved.length} saved across {new Set(s.saved.map(cname)).size} {new Set(s.saved.map(cname)).size===1?'country':'countries'}</p>}</div><div><button onClick={onClose}>Continue exploring</button><button onClick={onCrossroads}>Return to the four roads</button></div></header>
    {!s.saved.length?<div className="empty"><p>Nothing here yet.</p><p>Take any road, step into a country, choose a place you find there and save it. It will wait for you here, even after you leave.</p><button className="primary" onClick={onClose}>Continue exploring</button></div>:
    <div className="cols">
      <section><h3>Discoveries</h3><ol className="found">{s.saved.map((id,i)=>{const x=info(id);return <li key={id}>
          {pics[id]||thumbs[id]?<img src={thumbs[id]||pics[id][0]} alt=""/>:<span/>}
          <div><strong>{x.name}</strong><span><b>{cname(id)}</b> · {x.area}</span>
            <div className="row"><button onClick={()=>onVisit(id)}>Go there</button><button onClick={()=>onRemove(id)}>Remove</button></div></div>
          <div className="order"><button disabled={i===0} onClick={()=>move(i,-1)} aria-label={`Move ${x.name} earlier`}>↑</button><button disabled={i===s.saved.length-1} onClick={()=>move(i,1)} aria-label={`Move ${x.name} later`}>↓</button></div>
        </li>;})}</ol></section>
      <section><h3>Plan the trip</h3>
        <div className="fields">
          <label>Month<select value={s.month} onChange={e=>set({month:e.target.value})}>{MONTHS.map(m=><option key={m}>{m}</option>)}</select></label>
          <Count label="Nights" value={s.nights} range={LIMITS.nights} onValue={nights=>set({nights})}/>
          <Count label="Travellers" value={s.party} range={LIMITS.party} onValue={party=>set({party})}/>
          <label>Pace<select value={s.pace} onChange={e=>set({pace:e.target.value})}><option value="easy">Unhurried</option><option value="full">Full days</option></select></label>
        </div>
        {p.days.length?<ol className="days">{p.days.map((d,i)=><li key={i}><b>Day {i+1}</b><span>{d.what}<em>{d.where}</em></span></li>)}</ol>:<p>Save a place to draft a day-by-day route.</p>}
        {p.left.length>0&&<p className="warn">{p.left.length===1?'One place does':`${p.left.length} places do`} not fit. Add nights or choose full days.</p>}
        <button className="primary" onClick={copy}>{copied==='ok'?'Trip enquiry copied ✓':'Copy trip enquiry'}</button>
        <p className="fine">This prototype sends nothing. Copy the enquiry and share it with whoever is planning the trip.</p>
        {copied==='manual'&&<textarea readOnly rows="10" value={brief(s)} onFocus={e=>e.target.select()} aria-label="Trip enquiry text"/>}
      </section>
    </div>}
  </div>;
}

function App(){
  const canvas=useRef(),veil=useRef(),eng=useRef();
  const [load,setLoad]=useState({p:0,label:'Opening the map'});
  const [failed,setFailed]=useState(false);const [lost,setLost]=useState(false);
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
      const e=new Engine(canvas.current,{veil:veil.current,reduced,mobile});eng.current=e;if(__DEBUG__){window.__wander=e;window.__atlas={REGIONS,COUNTRIES,PLACES};}
      e.onContext=setLost;
      e.onScene=n=>{setScene(n);setDir(null);setLand(null);setSpot(null);setArrived(false);};
      e.onWorld=k=>{try{const made=pictures(e,k);setPics(o=>({...o,...made}));}catch(err){console.error(err);}};
      await e.load((p,label)=>setLoad({p,label}));
    }catch(err){console.error(err);setFailed(true);}})();},[]);

  const run=useCallback(async fn=>{if(busyRef.current)return;busyRef.current=true;setBusy(true);try{await fn(eng.current);}catch(err){console.error(err);const v=veil.current;v.style.opacity=0;setToast('That road gave way. Try again.');}finally{busyRef.current=false;setBusy(false);}},[]);
  const marker=useCallback(id=>el=>{const e=eng.current;if(!e)return;if(el)e.markers.set(id,el);else e.markers.delete(id);},[]);

  const country=COUNTRIES[scene],region=REGIONS[scene];
  const open=()=>run(e=>e.openDoor());
  const choose=d=>{if(busyRef.current)return;setDir(d);eng.current.face(d);};
  const walk=d=>{if(!REGIONS[d].lookout)return setToast(`The road ${d} isn’t open yet. Try another road for now.`);
    return run(async e=>{setDir(d);await e.goRegion(d);});};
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
    if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.repeat||/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName))return;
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
    {failed&&<Notice text="This world needs 3D graphics, which this browser couldn’t start." hint="Turn on hardware acceleration or try a recent version of Chrome, Safari, Firefox or Edge."><button className="primary" onClick={reload}>Try again</button></Notice>}
    {lost&&<Notice text="The view was interrupted." hint="Your saved places are kept."><button className="primary" onClick={reload}>Reload</button></Notice>}
    {ready&&<>
      <div className="chrome" inert={journal}>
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
createRoot(document.getElementById('root')).render(<Guard><App/></Guard>);
