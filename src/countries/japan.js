// The original Japan experience, described in the same shape as every other country.
import {japan,SPOTS} from '../scenes.js';
const PLACES={
 inari:{name:'Fushimi Inari Taisha',local:'伏見稲荷大社',lang:'ja',area:'Southern Kyoto',base:'Kyoto',
  line:'Thousands of vermilion gates climb a wooded mountain, each one given by someone who had a wish or a thanks to offer.',
  do:['Walk the paired gate tunnels behind the main shrine','Look for the fox messengers, some holding keys or grain','Climb as far as you like. The full summit loop takes about 2 to 3 hours'],
  info:[['Getting there','About 5 minutes from Kyoto Station to Inari on the JR Nara line'],['Hours','Open all day and night'],['Entry','Free'],['Go','Early morning, before the lower gates fill']],
  close:{cam:[-8.8,1.9,-6.8],look:[-16,2.1,-15.5],fov:55}},
 higashiyama:{name:'Higashiyama and Yasaka Pagoda',local:'八坂の塔',lang:'ja',area:'Eastern Kyoto',base:'Kyoto',
  line:'Stone lanes, timber townhouses and a five-storey pagoda that keeps appearing between the rooftops.',
  do:['Follow Ninenzaka and Sannenzaka towards Kiyomizu-dera','Stop for tea and sweets in an old townhouse','Return at dusk, when the lanes quieten and the lamps come on'],
  info:[['Getting there','City bus to Kiyomizu-michi, then about 5 minutes on foot'],['Pagoda hours','Usually 10:00 to 15:00, closing days vary'],['Entry','Lanes free. Pagoda interior ¥400, no young children'],['Go','Late afternoon']],
  close:{cam:[.8,2.6,-22],look:[0,9,-49],fov:48}},
 kinkaku:{name:'Kinkaku-ji, the Golden Pavilion',local:'金閣寺',lang:'ja',area:'Northern Kyoto',base:'Kyoto',
  line:'Two upper floors covered in gold leaf, standing over a still pond that doubles every line of them.',
  do:['See the pavilion and its reflection from across the pond','Follow the one-way garden path past old stones and pines','Pause for matcha at the garden teahouse'],
  info:[['Getting there','City bus to Kinkakuji-michi, about 40 minutes or more from Kyoto Station'],['Hours','09:00 to 17:00 all year'],['Entry','¥500 adults, ¥300 children'],['Go','At opening time']],
  close:{cam:[17.5,2.2,-15],look:[30,4.6,-27],fov:46}},
 fuji:{name:'Mount Fuji from Lake Kawaguchi',local:'河口湖と富士山',lang:'ja',area:'Yamanashi, west of Tokyo',base:'Kawaguchiko',
  line:'The mountain rises alone above the water. Cloud often hides it, so a clear morning feels like a gift.',
  do:['Walk the northern shore for the open view','Ride the ropeway above the lake','Stay overnight to catch the mountain at first light'],
  info:[['Getting there','Highway bus from Shinjuku, about 1 hour 45 minutes'],['Fare','Around ¥2,200 each way. Book ahead in busy seasons'],['Entry','The lakeshore is free'],['Go','Early morning, especially late autumn and winter']],
  close:{cam:[12,1.8,-83],look:[33,27,-300],fov:50},farFov:34},
};
for(const k in PLACES)Object.assign(PLACES[k],SPOTS[k]);
export default {
  id:'japan',name:'Japan',region:'east',line:'Shrine gates, quiet lanes and one great mountain.',veil:'#f0e2da',
  build:japan,places:PLACES,followZ:-14,hub:[0,2],
  home:{pos:[2.6,6.4,18.5],look:[0,5.2,-22],fov:55},
  spawn:[0,15],
  arrival:{keys:[{pos:[2.6,7.9,27.5],look:[0,5.2,-22]}],duration:3.6,walk:[[0,9]]},
};
