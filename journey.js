// My Journey: what is saved, how it is checked when read back, and how it becomes a route and an enquiry.
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const fresh={saved:[],month:'April',nights:7,party:2,pace:'easy'};
export const LIMITS={nights:[2,45],party:[1,12]};

export function journey(PLACES,COUNTRIES){
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const known=(i)=>typeof i==='string'&&(own(PLACES,i)||(i.startsWith('land:')&&own(COUNTRIES,i.slice(5))));
  const whole=(v,[min,max],d)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):d;
  // browser storage can be edited, damaged or left over from an older version: trust none of it
  const cleanState=(raw)=>{const s=raw&&typeof raw==='object'?raw:{};return{
    saved:Array.isArray(s.saved)?[...new Set(s.saved.filter(known))]:[],
    month:MONTHS.includes(s.month)?s.month:fresh.month,
    nights:whole(s.nights,LIMITS.nights,fresh.nights),party:whole(s.party,LIMITS.party,fresh.party),
    pace:s.pace==='full'?'full':'easy'};};
  const cleanThumbs=(raw)=>Object.fromEntries(Object.entries(raw&&typeof raw==='object'?raw:{})
    .filter(([k,v])=>known(k)&&typeof v==='string'&&v.startsWith('data:image/jpeg;base64,')));
  const info=(id)=>id.startsWith('land:')?{name:COUNTRIES[id.slice(5)].name,country:id.slice(5),area:'A country on your mind',wish:true}:PLACES[id];
  const cname=(id)=>COUNTRIES[info(id).country].name;

  function plan(s){
    const places=s.saved.filter(i=>own(PLACES,i));if(!places.length)return{days:[],left:[]};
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
    const countries=[...new Set(s.saved.filter(i=>own(PLACES,i)).map(cname))];
    return ['WANDER trip enquiry',...(countries.length?[`Countries: ${countries.join(', ')}`]:[]),`When: ${s.month}`,`Length: ${s.nights} nights`,`Travellers: ${s.party}`,`Pace: ${s.pace==='full'?'Full days':'Unhurried'}`,'',
      ...(s.saved.some(i=>own(PLACES,i))?['Places saved:',...s.saved.filter(i=>own(PLACES,i)).map(i=>`- ${PLACES[i].name} (${cname(i)})`),'']:[]),
      ...(p.days.length?['Draft route:',...p.days.map((d,i)=>`Day ${i+1} (${d.where}): ${d.what}`)]:[]),
      ...(p.left.length?[`Did not fit: ${p.left.map(i=>PLACES[i].name).join(', ')}`]:[]),
      ...(lands.length?['',`Also curious about: ${lands.join(', ')}`]:[])].join('\n');
  }
  return{known,cleanState,cleanThumbs,info,cname,plan,brief};
}
