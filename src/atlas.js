// Every direction, country and place in one registry.
import japan from './countries/japan.js';
import eastLookout from './countries/eastLookout.js';
import north from './regions/north.js';
import south from './regions/south.js';
import west from './regions/west.js';
import east from './regions/east.js';
export const REGIONS={
  north:{name:'North',veil:'#d5e0ea',glimpse:'Snow forest and white peaks',...north},
  east:{name:'East',glimpse:'Blossom, shrine gates and blue ranges',lookout:eastLookout,countries:[japan,...east.countries]},
  south:{name:'South',glimpse:'Golden plain running to the sea',...south},
  west:{name:'West',glimpse:'Red canyons at the end of the day',...west},
};
export const COUNTRIES={};export const PLACES={};
for(const [rid,R] of Object.entries(REGIONS))for(const c of R.countries){c.region=rid;COUNTRIES[c.id]=c;
  for(const [id,p] of Object.entries(c.places)){p.country=c.id;PLACES[id]=p;}}
