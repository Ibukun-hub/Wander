import test from 'node:test';import assert from 'node:assert/strict';
import {journey,fresh} from '../src/journey.js';
const COUNTRIES={japan:{name:'Japan'},italy:{name:'Italy'}};
const PLACES={kinkaku:{name:'Kinkaku-ji',base:'Kyoto',country:'japan'},fuji:{name:'Mount Fuji',base:'Kawaguchiko',country:'japan'},venice:{name:'Venice',base:'Venice',country:'italy'}};
const J=journey(PLACES,COUNTRIES);

test('damaged or hostile storage falls back to safe values',()=>{
  for(const raw of [null,undefined,5,'x',[],{saved:'kinkaku'}])assert.deepEqual(J.cleanState(raw),fresh);
  const s=J.cleanState({saved:['constructor','__proto__','toString','land:constructor',5,null,{},'kinkaku','kinkaku','land:italy'],month:{a:1},nights:1e12,party:-4,pace:'<img>'});
  assert.deepEqual(s,{saved:['kinkaku','land:italy'],month:'April',nights:45,party:1,pace:'easy'});
});
test('thumbnails must be inline JPEGs for known places',()=>{
  const ok='data:image/jpeg;base64,AAAA';
  assert.deepEqual(J.cleanThumbs({kinkaku:ok,fuji:'https://example.com/x.png',venice:'javascript:alert(1)',nope:ok}),{kinkaku:ok});
});
test('route covers travel days and reports what did not fit',()=>{
  const s={...fresh,saved:['kinkaku','fuji','venice'],nights:8};
  const p=J.plan(s);assert.equal(p.days.length,9);assert.equal(p.left.length,0);
  assert.ok(p.days.some(d=>d.where==='Japan to Italy'));
  assert.deepEqual(J.plan({...s,nights:2}).left,['fuji','venice']);
  assert.match(J.brief(s),/Countries: Japan, Italy/);
});
test('nothing saved means no route',()=>assert.deepEqual(J.plan(fresh),{days:[],left:[]}));
