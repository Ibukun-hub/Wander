import re
def sub(f,a,b,c=1):
    s=open('src/'+f).read();assert a in s,(f,a);s=s.replace(a,b,c);open('src/'+f,'w').write(s)
# foliage keeps its upward normals on both faces, so grass no longer renders black
sub('world.js',"mat.customProgramCacheKey=()=>'wind'+amp;","""const base=mat.onBeforeCompile;mat.onBeforeCompile=(s,r)=>{base(s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));};mat.customProgramCacheKey=()=>'wind'+amp;""")
sub('world.js',"fbm(px*.012*rough+seed*9,seed,5)","fbm(px*.009*rough+seed*9,seed,6)")
sub('world.js',"fbm(px*.09,t*7+seed,3)*h*.16","fbm(px*.045,t*7+seed,5)*h*.16")
sub('world.js',"blocks:std({map:T.blocks(),","blocks:std({color:0xbcc4c6,map:T.blocks(),")
sub('arch.js',"const built=g.build();built.position","const built=g.build(bag);built.position")
sub('arch.js',"  if(r()<.7){","""  for(const k of [-1,1]){const ez=z+k*(w/2+.05);
    for(const q of [-.48,0,.48])bag.add(box(.18,h,.1),M.dwood,V(x+q*d,y+h/2,ez));
    for(const yy of [.12,2.55,h-.05])bag.add(box(d,.16,.12),M.dwood,V(x,y+yy,ez));
    bag.add(box(d*.34,1.1,.08),M.lattice,V(x+d*.24*f,y+1.5,ez));}
  if(r()<.7){""")
sub('scenes.js',"sunColor:'#ffb98a'","sunColor:'#d9c2c4'")
sub('scenes.js',"new THREE.PointLight(0xff9a4a,14,14,1.6)","new THREE.PointLight(0xff9a4a,8,12,1.6)")
sub('scenes.js',"line:.34,crater","line:.56,crater")
sub('scenes.js',"rad*1.15,h,28,18","rad*1.15,h,44,28")
sub('scenes.js',"east:V(17,6.4,0)","east:V(17,4.2,0)")
sub('scenes.js',"if((side===1&&(i===1))||(side===-1&&i===1))continue;","if(i===1||(i===2&&side===1))continue;")
sub('scenes.js',"inari:{walk:[[0,2],[-5,-3],[-9,-7]],cam:[-3.6,3.1,1.8],look:[-14,2.9,-13]","inari:{walk:[[0,2],[-3.4,-1.4]],cam:[0,3.2,1.8],look:[-12,2.6,-10.4]")
sub('scenes.js',"kinkaku:{walk:[[0,2],[5,-8],[12.5,-11]],cam:[9.5,4.6,-3]","kinkaku:{walk:[[0,2],[5,-8],[13,-11.5]],cam:[13.6,5.2,-5.5]")
sub('scenes.js',"anchor:[36,50,-262]","anchor:[72,66,-262]")
sub('scenes.js',"[16,-6,.9],[8,-62,1],","[-10,-64,1],")
sub('data.js',"inari:[[-8.3,1.9,-6.4],[-16,2.1,-15.5],55]","inari:[[-8.8,1.9,-6.8],[-16,2.1,-15.5],55]")
sub('engine.js',"const px=clamp(x,mx,W-mx),py=clamp(y,96,H-(this.mobile?190:150));","const px=clamp(x,mx,W-mx),py=behind?H-(this.mobile?170:88):clamp(y,96,H-(this.mobile?190:150));")
sub('main.jsx',"nights:5,","nights:7,")
sub('styles.css',".place span{bottom:18px;font-size:16px;padding:6px 8px}",".place span{bottom:20px;font-size:15px;padding:4px 11px 6px;background:rgba(28,36,51,.8);border-radius:2px;text-shadow:none}")
