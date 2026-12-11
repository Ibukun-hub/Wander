// The original East lookout, unchanged, wired into the region system.
import {east,LANDS} from '../scenes.js';
const views={};
for(const [id,L] of Object.entries(LANDS))views[id]={pos:[L.x,6,L.z+22],look:[L.x-1,6,L.z-8],walk:id==='japan'?[[-1,12],[-6,4]]:id==='china'?[[-1,12],[-10,2]]:[[-1,12],[7,2]]};
export default {build:east,veil:'#f2dcd2',line:'Choose where to set foot.',home:{pos:[2.2,19.5,36],look:[0,8,-34],fov:55},spawn:[0,29],enter:[0,22],views};
