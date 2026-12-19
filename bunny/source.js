import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id),pi=Math.PI,{sin,cos}=Math,scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.1,110)
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch(e){$('brand').innerHTML='<b>3D unavailable</b>';throw e}
$('field').append(renderer.domElement)
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=Math.max(50,Math.min(82,36/cam.aspect));cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight)}
resize();window.addEventListener('resize',resize)
scene.fog=new T.Fog(0xbef3ff,18,56)
scene.add(new T.HemisphereLight(0xfffaff,0xffd2ec,1.85))
let light=new T.DirectionalLight(0xfff7df,2.05);light.position.set(-5,10,5);scene.add(light)
function group(p=scene,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const materials={},sphere=new T.SphereGeometry(1,20,14),low=new T.SphereGeometry(1,10,7)
function mesh(p,geo,col,x,y,z){let m=new T.Mesh(geo,materials[col]??=new T.MeshStandardMaterial({color:col}));p.add(m);m.position.set(x,y,z);return m}
function ball(p,col,x,y,z,a,b=a,d=a,geo=sphere){let m=mesh(p,geo,col,x,y,z);m.scale.set(a,b,d);return m}
function box(p,col,x,y,z,a,b,d,r=.12){return mesh(p,new RoundedBoxGeometry(a,b,d,1,r),col,x,y,z)}
let mergedMat=new T.MeshStandardMaterial({vertexColors:true})
function bake(g){let list=[];g.updateWorldMatrix(true,true);let inv=g.matrixWorld.clone().invert();g.traverse(o=>{if(!o.isMesh)return;let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));geo.deleteAttribute('uv');let a=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<a.length;i+=3)o.material.color.toArray(a,i);geo.setAttribute('color',new T.BufferAttribute(a,3));list.push(geo)});g.clear();g.add(new T.Mesh(mergeGeometries(list),mergedMat));return g}
const pink=0xff5096,yellow=0xffc31b,dark=0x321942,mint=0x15d9af,blue=0x3574ed,white=0xfff8f4
let shape=new T.Shape()
for(let i=0;i<10;i++){let a=i*pi/5,r=i%2?.51:1;shape[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}
const starGeo=new T.ExtrudeGeometry(shape,{depth:.17,bevelSize:.08,bevelThickness:.08,bevelSegments:3})
function star(p,x,y,z,r){let s=mesh(p,starGeo,yellow,x,y,z);s.scale.setScalar(r);return s}
function shade(p,x,z,w){let m=ball(p,0x353077,x,.018,z,w,.012,w*.62);m.material=materials.shadow??=new T.MeshBasicMaterial({color:0x291863,transparent:true,opacity:.22,depthWrite:false});return m}
let bunny=group(),feet=[],ears=[],paws=[],fur=[],shadow=shade(scene,0,0,.72)
function fluff(p,...args){let b=ball(p,white,...args);fur.push(b);return b}
let head=group(bunny,0,1.34,0)
fluff(head,0,0,0,.72,.62,.61)
fluff(bunny,0,.65,0,.49,.56,.42)
ball(bunny,blue,0,.93,0,.55,.19,.46)
box(bunny,blue,0,.72,-.38,.68,.65,.33,.15)
star(bunny,0,.74,-.58,.21)
star(bunny,0,.9,.46,.155)
fluff(bunny,0,.37,-.5,.19)
for(let i of [-1,1]){
let ear=group(head,i*.29,.38,0);ears.push(ear)
fluff(ear,0,.38,0,.19,.56,.165);ball(ear,0xff87ac,0,.41,.092,.122,.427,.084)
let eye=ball(head,dark,i*.275,.017,.549,.077,.11,.052);ball(head,0xffffff,i*.275-.018,.058,.597,.028)
ball(head,0xff80a2,i*.425,-.115,.47,.112,.057,.042).rotation.y=i*.6
let smile=mesh(head,new T.TorusGeometry(.06,.013,6,12,pi),dark,i*.058,-.089,.611);smile.rotation.z=pi
feet.push(fluff(bunny,i*.275,.178,.085,.226,.18,.31))
paws.push(fluff(bunny,i*.45,.665,.104,.153,.244,.175))
}
ball(head,0xdb4761,0,-.069,.621,.05,.036,.03)
const colors=[white,0xffb342,0x96eaff,0xff90c5,0xb69aff,0x8bfbc2],names=['Snow','Mango','Sky','Berry','Grape','Mint'],cost=[0,0,10,25,50,100]
let bank=0,skin=0,level=1,mute=false
try{[bank,skin,level,mute]=JSON.parse(localStorage.bbsky1)}catch{}
if(location.search.includes('quiet=1'))mute=true
function save(){try{localStorage.bbsky1=JSON.stringify([bank,skin,level,mute])}catch{}}
function dress(){for(let f of fur)f.material=materials['fur'+skin]??=new T.MeshStandardMaterial({color:colors[skin]})}dress()
function flower(p,x,y,z,r,col){let f=group(p,x,y,z);f.scale.setScalar(r);for(let i=0;i<6;i++)ball(f,col,.52*sin(i*pi/3),.52*cos(i*pi/3),0,.39,.39,.21,low);ball(f,yellow,0,0,.18,.44,.44,.22,low)}
let islands=[],tiles=[],clouds=[]
for(let i=0;i<4;i++){
let p=group();ball(p,0xad72c9,0,-.86,0,2,1.15,1.84,low);ball(p,0x51d864,0,-.22,0,2.18,.58,2,low)
box(p,0x9c5141,0,1,0,.36,2,.36)
let col=[pink,0x8461f9,0x12ceb0,0xffac29][i]
for(let k=-1;k<=1;k++)ball(p,col,k*.56,2.1+(k===0?.63:0),0,.85,1.12,.84,low)
flower(p,1,.65,.56,.71,white);flower(p,-1,.65,.77,.57,pink);bake(p)
for(let k=0;k<5;k++)islands.push(k?p.clone():p)
}
islands.forEach(o=>scene.add(o))
for(let i=0;i<17;i++){let p=group();for(let k=-2;k<=2;k++)ball(p,0xffffff,k*1.52,0,0,1.9,2.7-Math.abs(k)*.78,1.8,low);bake(p);clouds.push(p)}
let rainbow=group(scene,0,-3,-23)
for(let i=0;i<6;i++)mesh(rainbow,new T.TorusGeometry(13-i*.7,.39,8,56,pi),[pink,0xff8833,yellow,mint,blue,0x9851f6][i],0,0,0)
let balloons=[]
for(let i=0;i<6;i++){let p=group();ball(p,[pink,yellow,blue][i%3],0,0,0,.86,1.07,.86);ball(p,white,-.38,.46,.63,.14,.26,.08);box(p,0xaa6837,0,-1.52,0,.56,.45,.5);for(let k of [-1,1])box(p,0x763963,k*.22,-1.14,0,.044,.59,.044);balloons.push(bake(p))}
for(let i=0;i<2;i++){let p=group()
box(p,0x774ac8,0,-.5,0,7.55,.75,4)
for(let k=-1;k<=1;k++)box(p,[0x70edcf,0x8ff3d8][i],2.16*k,-.156,0,2.15,.31,3.99,.067)
for(let k of [-1,1]){
box(p,i?0xff98b9:0xff6191,k*3.49,-.07,0,.55,.51,4)
for(let j of [-1,1])box(p,white,k*3.49,.178,j,.47,.03,.48,.01)
}
bake(p);for(let j=0;j<8;j++){let t=j?p.clone():p;scene.add(t);tiles.push(t)}}
let blob=group();ball(blob,0xf44765,0,.51,0,.83,.59,.65)
for(let k of [-1,1]){ball(blob,dark,k*.26,.6,.61,.067,.1,.055);ball(blob,0xffb87a,k*.43,.48,.54,.103,.05,.053);ball(blob,0x5eb846,k*.13,1.14,0,.16,.31,.1).rotation.z=-k*.8}
ball(blob,dark,0,.43,.65,.084,.06,.035);bake(blob);scene.remove(blob)
let gate=group()
for(let k of [-1,1]){box(gate,0xff427d,k*3.19,2.1,0,.26,4.2,.28);star(gate,k*3.19,4.3,0,.47)}
for(let i=0;i<12;i++)for(let j=0;j<2;j++)box(gate,(i+j)%2?dark:white,(i-5.5)*.52,3.45+j*.46,0,.52,.46,.12,.015)
bake(gate)
let objects=[],particles=[]
for(let i=0;i<48;i++){let m=mesh(scene,new T.BoxGeometry(.09,.15,.05),[pink,yellow,blue,mint][i%4],0,0,0);m.visible=false;particles.push(m)}
let part=0
function burst(x,y,z,n){while(n--){let p=particles[part++%48];p.visible=true;p.position.set(x,y,z);p.v=new T.Vector3(Math.random()*5-2.5,Math.random()*5,Math.random()*3);p.life=.74}}
function place(type,l,d,h=.86){let m=type?blob.clone():star(scene,0,0,0,.42);scene.add(m);let x=l*2.16;m.position.set(x,type?0:h,-d);objects.push({m,d,h,type,x,s:shade(scene,x,-d,type?.79:.37)})}
let mode='home',distance=0,lane=0,y=0,vy=0,hearts=3,immune=0,time=0,earned=0,end=0,audio,beat=0
function unlock(){try{audio??=new AudioContext();audio.resume()}catch{}}
function beep(f,g=f,d=.16){if(!audio||mute)return;let a=audio.createOscillator(),v=audio.createGain();a.connect(v);v.connect(audio.destination);a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(g,audio.currentTime+d);v.gain.value=.105;v.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);a.start();a.stop(audio.currentTime+d)}
function sound(){$('audio').innerHTML='<svg viewBox="0 0 26 26" fill="currentColor"><path d="M2 9H7L14 3V23L7 17H2Z"/><path fill="none" stroke="currentColor" stroke-width="2.7" d="'+(mute?'M17 9L24 17M24 9L17 17':'M17 8Q22 13 17 18M20 4Q29 13 20 22')+'"/></svg>'}sound()
function screen(m){mode=m;$('home').hidden=m!=='home';$('hud').hidden=m!=='run';$('modal').hidden=m==='home'||m==='run';$('pause').hidden=$('lives').hidden=m!=='run';$('audio').hidden=m==='run';$('points').textContent=bank}
function course(){
objects.forEach(o=>scene.remove(o.m,o.s));objects=[]
distance=0;hearts=3;lane=0;y=vy=immune=earned=0;bunny.position.set(0,0,0)
particles.forEach(p=>p.visible=false)
let n=8+Math.min(level,12),gap=12-Math.min(level*.21,2)
for(let i=0;i<n;i++){
let d=8+i*gap,k=i===0?0:((i*7+Math.floor(i/3)+level)%3)-1
if(i>0){
if(i%4===2){for(let l=-1;l<=1;l++)place(true,l,d);place(false,k,d,2.05);continue}
place(true,k===0?(i%2?1:-1):0,d)
if(level>2&&k!==0)place(true,-k,d)
}
for(let j=0;j<3;j++)place(false,k,d+j*2.25)
}
end=8+n*gap;beat=0
}
function home(){course();screen('home');$('play').lastChild.nodeValue=level>1?'PLAY  '+level:'PLAY'}
function play(){unlock();course();screen('run');beep(440,880)}
function panel(m,t,d,b,fn){screen(m);$('title').textContent=t;$('desc').textContent=d;$('next').textContent=b;$('next').onclick=fn;$('menu').replaceChildren()}
function option(t,fn,on){let b=document.createElement('button');b.textContent=t;b.onclick=fn;b.classList.toggle('chosen',!!on);$('menu').append(b)}
function closet(){panel('wear','Bunny colors',bank+' ★ collected • Keep your stars!','DONE',home);names.forEach((name,i)=>{let ok=bank>=cost[i];option(name+(ok?'':'  '+cost[i]+'★'),()=>{if(ok){skin=i;save();dress();beep(630);home()}else $('desc').textContent='Collect '+(cost[i]-bank)+' more stars for '+name+'!'},i===skin)})}
function pause(){if(mode!=='run')return;panel('pause','Paused','Swipe sideways to move. Tap to jump over the red berries.','RESUME',()=>screen('run'));option('Home',home);option(mute?'Sound on':'Sound off',()=>{toggle();screen('run');pause()})}
function toggle(){unlock();mute=!mute;sound();save();beep(700)}
function finish(win){
if(win){level++;save();burst(0,2,0,48);beep(440,1320,.55)}else beep(230,70,.5)
panel('end',win?'You did it!':'Nice try!',earned+' stars collected • '+bank+' total',win?'NEXT TRAIL':'TRY AGAIN',play);option('Home',home);option('Bunny colors',closet)}
function action(k){if(mode!=='run')return;if(k){lane=Math.max(-1,Math.min(1,lane+k));beep(280,360,.065)}else if(y<=.01){vy=8.7;beep(280,810,.22)}}
$('play').onclick=play;$('wear').onclick=closet;$('audio').onclick=toggle;$('pause').onclick=pause
;['left','jump','right'].forEach((id,i)=>{$(id).onpointerdown=e=>{e.preventDefault();action(i-1)};$(id).onclick=e=>{if(!e.detail)action(i-1)}})
let start
$('field').onpointerdown=e=>{start=e;$('field').setPointerCapture(e.pointerId)}
$('field').onpointerup=e=>{if(!start)return;let dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;action(Math.abs(dx)>22&&Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0);start=null}
window.onkeydown=e=>{if(e.repeat)return;let k=e.key.toLowerCase();if(k==='escape'||k==='p'){if(mode==='pause')screen('run');else pause();return}
if(mode==='home'&&(k===' '||k==='enter')){e.preventDefault();play();return}
if(mode!=='run')return;e.preventDefault();if(k==='arrowleft'||k==='a')action(-1);if(k==='arrowright'||k==='d')action(1);if([' ','w','arrowup'].includes(k))action(0)}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
home()
function update(dt){
time+=dt
let title=mode==='home'||mode==='wear',run=mode==='run',speed=6.5+Math.min(level*.45,5)
if(run){
distance+=speed*dt;immune-=dt
vy-=20*dt;y=Math.max(0,y+vy*dt);if(!y)vy=0
bunny.position.x+=(lane*2.16-bunny.position.x)*(1-Math.exp(-16*dt))
$('label').textContent='TRAIL '+level
$('bar').style.width=Math.min(100,100*distance/end)+'%'
$('hint').textContent=level===1?(distance<11?'Move left or right':distance>21&&distance<32?'Jump the berries!':''):''
}
let x=bunny.position.x,step=title?0:sin(distance*2.1),hop=title?.1+.09*sin(time*3):y+.12*Math.abs(step)
bunny.position.y=hop;bunny.rotation.y=title?.16*sin(time*1.7):pi+(lane*2.16-x)*.14
bunny.visible=immune<=0||Math.floor(immune*10)%3!==1
head.rotation.z=title?.09*sin(time*2):step*.06
for(let i=0;i<2;i++){let k=i?1:-1;ears[i].rotation.z=-k*(.17+.08*cos(time*4));ears[i].rotation.x=title?.04:-.28+.18*step;feet[i].position.z=.08+k*step*.25;feet[i].position.y=.18+(y?.14:Math.max(0,k*step)*.21);paws[i].rotation.z=k*(title&&i===1?2+.45*sin(time*7):.48+y*.46);paws[i].position.y=title&&i===1?.94:.68}
shadow.position.x=x;shadow.scale.x=.69-.12*y
let portrait=cam.aspect<.75
let z=title?5.85:portrait?8.4:7.5
cam.position.set(title?0:x*.28,title?2.1:5.3,z)
cam.lookAt(title?0:x*.19,title?1.42:1.30,0)
if(title)cam.position.z=3.85/Math.tan(cam.fov*pi/360)*.72
if(title)cam.lookAt(0,1.46,0);let move=title?time*.66:distance
tiles.forEach((t,i)=>t.position.z=6+(move%8)-Math.floor(i/2)*8-(i%2)*4)
islands.forEach((p,i)=>{let k=i%2?1:-1;p.position.set(k*(6.2+(i%5)*1.2),-.91+sin(i+time)*.38,7-((Math.floor(i/2)*6+9-move%60+60)%60))})
clouds.forEach((p,i)=>p.position.set(i*13%39-17+sin(i+time*.21)*2,i%3===1?-4:3+i*7%10,-9-i*17%24))
balloons.forEach((p,i)=>p.position.set((i%2?1:-1)*(3.7+Math.floor(i/2)*6),3.15+i%3+sin(time+i)*.36,-9-Math.floor(i/2)*4))
gate.position.z=distance-end
for(let o of objects){
let a=distance-o.d;o.m.position.z=o.s.position.z=a;o.m.visible=o.s.visible=!o.got&&a<5&&a> -43
if(!o.m.visible)continue
if(!o.type){o.m.rotation.y=.66*sin(time*4+o.d);o.m.position.y=o.h+.07*sin(time*4+o.d)}
else o.m.scale.y=1+.08*sin(time*5+o.d)
if(run&&Math.abs(a)<.65&&Math.abs(o.x-x)<(o.type?1.04:.94)){
if(o.type){if(y<.85&&immune<=0){hearts--;immune=1.22;beep(190,62,.25);o.got=true;if(!hearts){finish(false);break}}}
else if(Math.abs(y+.9-o.h)<1.42){o.got=true;earned++;bank++;save();$('points').textContent=bank;burst(o.x,o.h,a,8);beep([523,659,784,1046][earned%4])}
}}
$('lives').textContent='♥'.repeat(hearts)+'♡'.repeat(3-hearts)
if(run&&distance>=end)finish(true)
for(let p of particles)if(p.visible){p.position.addScaledVector(p.v,dt);p.rotation.x+=dt*6;p.rotation.z+=dt*5;p.v.y-=10*dt;if((p.life-=dt)<=0)p.visible=false}
}
let last=performance.now()
function loop(now){let dt=Math.min(.05,(now-last)*.001);last=now;if(mode!=='pause')update(dt);renderer.render(scene,cam);requestAnimationFrame(loop)}
requestAnimationFrame(loop)
