const cv=document.querySelector('canvas'),c=cv.getContext('2d'),{sin,cos,PI,abs,floor,hypot}=Math,TAU=2*PI,R=Math.random,rand=n=>floor(R()*n),pick=a=>a[rand(a.length)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
c.scale(2,2)
const gold='#ffdb4a',pink='#ff609f',mint='#42edbf',ink='#211d47',white='#ffffff',purple='#7255e8',blue='#61ceff',colors=[pink,blue,gold,mint,'#b68cff','#ff934f'],animals=Array.from('🐶🐯🐼🐸🐧🐻🐵🐷🦁🐨🐱🐮🐙🐠🐬🦖🐰🦋🐝🐢'),fruit=Array.from('🍎🍊🍋🍇🍓'),imgs={}
function pic(k,x,y,s=50){if(!k)return;let im=imgs[k];if(!im){im=imgs[k]=new Image();im.src=art(k)}
if(im.naturalWidth)c.drawImage(im,x-s/2,y-s/2,s,s);else text(k,x,y,s*.7)}
function text(t,x,y,s=22,col=white){c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=s+'px Fred,sans-serif';c.fillText(t,x,y)}
function box(x,y,w,h,col,r=10){c.fillStyle=col;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));else c.rect(x,y,w,h);c.fill()}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function line(x,y,u,v,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.stroke()}
function tile(x,y,w,h,col){box(x-w/2,y-h/2+4,w,h,'#11102c99');box(x-w/2,y-h/2,w,h,col)}
function grid(n,cols,size,y,fn){list(n).forEach(i=>fn(i,200+(i%cols-(cols-1)/2)*size,y+floor(i/cols)*size))}
function hit(x,y,w,h,fn){zones.push({x,y,w,h,fn})}
function button(x,y,w,h,t,fn,col=purple){tile(x,y,w,h,col);if(typeof t==='string'&&t.codePointAt(0)>10000)pic(t,x,y,Math.min(w,h)*.78);else text(t,x,y,Math.min(h*.47,25),col===gold||col===mint?ink:white);hit(x,y,w,h,fn)}
function dirs(fn){['←','↑','↓','→'].forEach((a,i)=>button(68+i*88,451,78,63,a,()=>fn(i)));key=k=>{let i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(k);if(i>=0)fn(i)};swipe=(x,y)=>fn(abs(x)>abs(y)?x<0?0:3:y<0?1:2)}
let state='off',time,points,lives,limit,goal,tick,draw,tap,move,key,swipe,zones,notice,flash,stats,drag
const noop=()=>{}
function dialog(title,body,label,fn){$('veil').hidden=false;$('badge').src=art(games[current].icon);$('msg').textContent=title;$('how').textContent=body;$('go').textContent=label;$('go').onclick=fn;$('hold').disabled=true}
function intro(){state='ready';$('score').textContent=$('timer').textContent=$('tip').textContent='';c.clearRect(0,0,400,500);dialog(games[current].name,games[current].tip,'Play',start)}
function resume(){state='run';$('veil').hidden=true;$('hold').disabled=false;cv.focus({preventScroll:true})}
function pause(){if(state!=='run')return;state='pause';dialog('Paused',games[current].tip,'Resume',resume)}
$('hold').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function start(){wake();time=points=limit=goal=flash=0;lives=3;notice='';tick=draw=tap=move=key=stats=noop;swipe=null;drag=null;resume();$('tip').textContent=games[current].tip;[arcade,puzzles,memory,shooters,sports][floor(current/10)](current);beep(480,.2,960);paint()}
function end(win=true){if(state!=='run')return;state='done';beep(win?520:270,.47,win?1300:70);let n=get('wins'+current,0)+Number(win);save('wins'+current,n);dialog(win?'You did it!':'Try again!',(stats()||'Score  '+points)+'  •  Wins  '+n,'Play again',start)}
function add(n=1){points+=n;beep(550+points%5*75,.13,1000);if(goal&&points>=goal)end()}
function fail(){if(state!=='run')return;beep(210,.22,80);flash=.24;if(--lives<=0)end(false)}
function paint(){
zones=[];let g=c.createLinearGradient(0,0,0,500);g.addColorStop(0,['#393582','#314477','#523384','#171438','#244e87'][floor(current/10)]);g.addColorStop(1,'#181433');box(0,0,400,500,g,0)
for(let i=0;i<55;i++)dot(i*173%400,i*133%500,1+i%2,'#ffffff22')
draw();if(flash>0)box(0,0,400,500,'#ff24512e')
$('score').textContent=stats()||(goal?points+' / '+goal:'Score  '+points)
$('timer').textContent=(limit?Math.ceil(Math.max(0,limit-time))+'s   ':'')+(lives>0?'♥'.repeat(lives):'')
}
function step(dt){if(state!=='run')return;time+=dt;flash-=dt;tick(dt);if(limit&&time>=limit&&state==='run')end(goal?points>=goal:false);paint()}
let last=performance.now()
function loop(t){let dt=Math.min(.065,(t-last)/1000);last=t;if(state==='run')step(dt);requestAnimationFrame(loop)}requestAnimationFrame(loop)
function pos(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*500/r.height]}
function press(x,y){if(state!=='run')return;beep(330,.045);let z=zones.slice().reverse().find(a=>abs(x-a.x)<=a.w/2&&abs(y-a.y)<=a.h/2);if(z)z.fn();else tap(x,y);if(state==='run')paint()}
cv.onpointerdown=e=>{if(state!=='run'||e.isPrimary===false)return;e.preventDefault();cv.focus({preventScroll:true});if(e.isTrusted)cv.setPointerCapture(e.pointerId);let p=pos(e);drag=p;if(!swipe||p[1]>407){move(...p);press(...p)}}
cv.onpointermove=e=>{if(state==='run'&&(drag||e.pointerType==='mouse'))move(...pos(e))}
cv.onpointerup=e=>{if(state==='run'&&drag&&swipe&&drag[1]<=407){let [x,y]=pos(e),dx=x-drag[0],dy=y-drag[1];if(hypot(dx,dy)>12)swipe(dx,dy);else press(x,y)}drag=null}
cv.onpointercancel=()=>drag=null
window.addEventListener('keydown',e=>{if(current===null)return;if(e.key==='Escape'){closeGame();return}if(current<2||e.repeat)return;if(e.key==='p'){if(state==='pause')resume();else pause();return}if(state==='run'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)){e.preventDefault();if(e.key===' ')press(200,250);else key(e.key)}})
function neighbors(i,n){return [i-n,i+n,...(i%n?[i-1]:[]),...(i%n<n-1?[i+1]:[])].filter(a=>a>=0&&a<n*n)}
function arcade(id){
let x=200,y=230,v=0,u=0,a=[],t=0,b=0,w=150,k=0,z=0
if(id===2){goal=8;lives=0;a=[440,690].map(x=>({x,y:130+rand(240)}));tap=()=>v=-285
tick=d=>{if(!b){if(!v)return;b=1}y+=(v+=740*d)*d;if(y<12||y>488)end(false);for(let o of a){o.x-=122*d;if(abs(o.x-90)<42&&abs(y-o.y)>66)end(false);if(o.x<20&&!o.got){o.got=true;add()}if(o.x< -40){o.x+=500;o.got=false;o.y=120+rand(260)}}}
draw=()=>{a.forEach(o=>{box(o.x-27,0,54,o.y-83,mint);box(o.x-27,o.y+83,54,500,mint)});pic('🐥',90,y,48);if(!b)text('Tap to fly',200,340)}
}else if(id===3){goal=10;lives=0;a=[[200,w]]
tick=d=>x=200+(195-w/2)*sin(time*(2+points*.21))
tap=()=>{let [p]=a.at(-1),r=Math.max(p,x)-w/2;w-=abs(x-p);if(w<3)return end(false);a.push([r+w/2,w]);add()}
draw=()=>{a.forEach(([q,s],i)=>tile(q,461-i*36,s,32,colors[i%6]));tile(x,461-a.length*36,w,32,colors[a.length%6]);text('Stack the blocks',200,34)}
}else if(id===4||id===8){let ham=id===4;goal=ham?15:12;limit=30
function next(){k=rand(9);z=(k+1+rand(8))%9;b=pick(fruit);a=list(9).map(()=>pick(fruit.filter(f=>f!==b)));a[k]=b;t=time+(ham?1.04:2.6)}next()
tick=()=>{if(time>t)next()}
draw=()=>{if(ham)text('Catch the hamster!',200,55);else pic(b,200,57,78);grid(9,3,120,164,(i,x,y)=>button(x,y,105,100,ham?i===k?'🐹':i===z?'💣':'':a[i],()=>{if(i===k)add();else if(!ham||i===z)fail();next()},'#53469c'))}
}else if(id===5){goal=12;move=p=>x=clamp(p,40,360);key=e=>move(x+(e==='ArrowLeft'?-45:45));tick=d=>{if(time>t){a.push({x:32+rand(336),y:0,k:R()<.23?'🪨':pick(fruit)});t=time+.72}for(let o of a){o.y+=d*(140+points*7);if(o.y>400&&o.y<458&&abs(x-o.x)<51){o.y=550;o.k==='🪨'?fail():add()}else if(o.y>490&&o.k!=='🪨')fail()}a=a.filter(o=>o.y<=490)}
draw=()=>{a.forEach(o=>pic(o.k,o.x,o.y,48));pic('🧺',x,438,93)}
}else if(id===6||id===45){let rally=id===45;goal=rally?10:24;v=-243;u=136;y=312;a=list(24);b=200
move=p=>x=clamp(p,50,350);key=e=>move(x+(e==='ArrowLeft'?-45:45))
tick=d=>{if(time<.7)return;k+=u*d; y+=v*d;if(abs(k)>189){k=Math.sign(k)*189;u*=-1}b=clamp(200+k,42,358)
if(y<(rally?58:11)&&v<0)v*=-1
if(y>=439&&y<465&&v>0&&abs(200+k-x)<61){v=-abs(v);u=clamp((200+k-x)*5,-250,250)||70;if(rally)add();else beep()}
if(y>500){fail();y=280;k=0;v=-243;u=125}
if(!rally)for(let i of a){if(abs(200+k-(40+i%6*64))<37&&abs(y-55-floor(i/6)*34)<22){a.splice(a.indexOf(i),1);v*=-1;add();break}}}
draw=()=>{if(rally){line(10,250,390,250,3,'#fff3');tile(b,39,88,16,pink)}else a.forEach(i=>tile(40+i%6*64,55+floor(i/6)*34,58,27,colors[i%6]));tile(x,459,103,17,mint);dot(200+k,y,11,gold)}
}else if(id===7){lives=0;goal=8;a=[112,111,110];let dir=1,next=1,apple=116
function turn(i){let n=[-1,-15,15,1][i];if(n!==-dir)next=n;b=1}
tick=()=>{if(!b||time<t)return;t=time+.235-points*.01;dir=next;let n=a[0]+dir;if(n<0||n>=225||!neighbors(a[0],15).includes(n)||a.includes(n))return end(false);a.unshift(n);if(n===apple){add();do apple=rand(225);while(a.includes(apple))}else a.pop()}
draw=()=>{grid(225,15,25,200,(i,x,y)=>{box(x-12,y-12,24,24,i===a[0]?gold:a.includes(i)?mint:'#ffffff0c',4);if(i===apple)pic('🍎',x,y,25)});dirs(turn)}
}else{goal=8;k=1.1;tick=d=>x=(time*(2+points*.24))%TAU;tap=()=>{if(cos(x-k)>.86){add();k=(x+1.7+R()*2.8)%TAU}else fail()}
draw=()=>{c.beginPath();c.arc(200,240,147,k-.54,k+.54);c.strokeStyle=gold;c.lineWidth=25;c.stroke();line(200,240,200+147*cos(x),240+147*sin(x),9,white);pic('💎',200,240,96);text('Tap on gold',200,449)}}
}
function puzzles(id){
lives=0;stats=()=>points+' moves'
let a=[],b=[],k=0,z=0,t=0,n=0,s=-1
if(id===10||id===11){let slide=id===10,m=slide?3:4;a=list(m*m).map(i=>slide?(i+1)%9:0)
function flip(i){if(slide){let e=a.indexOf(0);if(!neighbors(e,m).includes(i))return false;a[e]=a[i];a[i]=0}else for(let j of [i,...neighbors(i,m)])a[j]=1-a[j];return true}
for(let j=0;j<(slide?50:6);j++)flip(slide?pick(neighbors(a.indexOf(0),3)):rand(16))
const win=()=>a.every((v,i)=>v===(slide?(i+1)%9:0))
if(win())flip(slide?7:9)
draw=()=>grid(m*m,m,360/m,250-180+180/m,(i,x,y)=>button(x,y,360/m-8,360/m-8,slide?a[i]||'':a[i]?'💡':'',()=>{if(flip(i)){points++;if(win())end()}},a[i]?slide?colors[i%4]:gold:'#141332'))
}else if(id===12){goal=5;stats=()=>points+' / 5 words';let words=mix(['🐸FROG','🐧PENGUIN','🍎APPLE','🐱CAT','🐶DOG','🐯TIGER','🐰BUNNY','🐙OCTOPUS','🍓BERRY','🐢TURTLE']),w
function next(){w=words[points].slice(2);a=mix([...w]);b=[]}next()
draw=()=>{pic(Array.from(words[Math.min(points,9)])[0],200,86,128);text(b.map(i=>a[i]).join(' ')+' _'.repeat(w.length-b.length),200,193,30,gold)
grid(a.length,4,85,272,(i,x,y)=>button(x,y,76,65,b.includes(i)?'':a[i],()=>{if(b.includes(i))return;b.push(i);if(b.length===w.length){if(b.map(i=>a[i]).join('')===w){add();if(points<goal)next()}else{flash=.3;b=[]}}},b.includes(i)?ink:purple));button(200,446,145,54,'Undo',()=>b.pop())}
}else if(id===13){
let path=[0,1,5,4,8,9,10,6,2,3,7,11,15],dirs=[-4,1,4,-1]
a=list(16).map(i=>{let j=path.indexOf(i),d=j<0?[0,1]:[j===0?3:dirs.indexOf(path[j-1]-i),i===15?1:dirs.indexOf(path[j+1]-i)];let r=i===0?1:rand(4);return d.map(v=>(v+r)%4)})
function flow(){b=[];if(!a[0].includes(3))return;let q=[0];while(q.length){let i=q.pop();if(b.includes(i))continue;b.push(i);for(let d of a[i]){let j=i+dirs[d];if(neighbors(i,4).includes(j)&&a[j].includes((d+2)%4))q.push(j)}}if(b.includes(15)&&a[15].includes(1))end()}flow()
draw=()=>{line(2,118,30,118,13,blue);line(370,382,398,382,13,gold);grid(16,4,88,118,(i,x,y)=>{button(x,y,82,82,'',()=>{a[i]=a[i].map(d=>(d+1)%4);points++;flow()},ink);for(let d of a[i])line(x,y,x+42*sin(d*PI/2),y-42*cos(d*PI/2),15,b.includes(i)?blue:white)})}
}else if(id===14){b=mix(animals).slice(0,4);let sol=list(16).map(i=>(i%4+[0,2,1,3][floor(i/4)])%4),fixed=[0,3,5,6,8,10,13,15];a=sol.map((v,i)=>fixed.includes(i)?v:-1);s=1
draw=()=>{grid(16,4,85,66,(i,x,y)=>button(x+(i%4<2?-3:3),y+(i<8?-3:3),78,76,b[a[i]]||'',()=>{if(!fixed.includes(i))s=i},fixed.includes(i)?ink:i===s?gold:purple))
grid(4,4,86,437,(i,x,y)=>button(x,y,78,75,b[i],()=>{a[s]=i;points++;if(!a.includes(-1)){let ok=list(4).every(j=>[list(4).map(l=>a[j*4+l]),list(4).map(l=>a[j+l*4]),[0,1,4,5].map(l=>a[floor(j/2)*8+j%2*2+l])].every(g=>new Set(g).size===4));if(ok)end();else flash=.25}else s=a.indexOf(-1)},mint))}
}else if(id===15){limit=36;goal=10;stats=()=>points+' / 10 found';function next(){n=Math.min(7,3+floor(points/2));[k,z]=mix(animals);s=rand(n*n)}next();draw=()=>grid(n*n,n,372/n,64+186/n,(i,x,y)=>button(x,y,372/n-3,372/n-4,i===s?k:z,()=>{if(i===s){add();next()}else{time+=2;flash=.3}},'#ffffff15'))
}else if(id===16){a=[0];move=(px,py)=>{if(!drag)return;let i=zones.slice(0,16).findIndex(z=>hypot(z.x-px,z.y-py)<27);if(i>=0&&!a.includes(i)&&neighbors(a.at(-1),4).includes(i))zones[i].fn()};stats=()=>a.length+' / 16 dots'
draw=()=>{for(let i=1;i<a.length;i++){let j=a[i-1],k=a[i];line(65+j%4*90,90+floor(j/4)*90,65+k%4*90,90+floor(k/4)*90,14,mint)}
grid(16,4,90,90,(i,x,y)=>{dot(x,y,24,i===12?gold:a.includes(i)?mint:white);if(a.includes(i))text(a.indexOf(i)+1,x,y,20,ink);hit(x,y,76,76,()=>{if(a.includes(i))a=a.slice(0,a.indexOf(i)+1);else if(neighbors(a.at(-1),4).includes(i)){a.push(i);if(a.length===16&&i===12)end()}})});button(200,456,150,48,'Undo',()=>{if(a.length>1)a.pop()})}
}else if(id===17){a=list(64).map(()=>rand(5));stats=()=>(18-points)+' moves left'
function flood(v){let old=a[0];if(old===v)return;let q=[0];while(q.length){let i=q.pop();if(a[i]!==old)continue;a[i]=v;q.push(...neighbors(i,8))}points++;if(a.every(i=>i===v))end();else if(points>=18)end(false)}
draw=()=>{grid(64,8,45,46,(i,x,y)=>{box(x-21,y-21,42,42,colors[a[i]],6);if(!i)dot(x,y,6,ink)});grid(5,5,75,448,(i,x,y)=>button(x,y,62,62,'',()=>flood(i),colors[i]))}
}else if(id===18){k=19;z=14;let walls=[0,7,17,23,26,30];a=[]
function go(d){let j=k+[-1,-6,6,1][d];if(!neighbors(k,6).includes(j)||walls.includes(j))return;let m=z;if(j===z){m=z+j-k;if(!neighbors(z,6).includes(m)||walls.includes(m))return}a.push([k,z]);points++;z=m;k=j;if(z===4)end()}
draw=()=>{grid(36,6,59,196,(i,x,y)=>{box(x-28,y-28,56,56,walls.includes(i)?purple:ink);pic(i===k?'🐰':i===z?'📦':i===4?'⭐':'',x,y,49)});dirs(go);button(200,384,110,34,'Undo',()=>{if(a.length)[k,z]=a.pop()})}
}else{goal=30;stats=()=>points+' / 30 cleared'
function triples(){let set=new Set();for(let i=0;i<36;i++)for(let d of [1,6])if((d===6||i%6<4)&&a[i]===a[i+d]&&a[i]===a[i+2*d])for(let j=0;j<3;j++)set.add(i+d*j);return set}
function clear(score){let m=triples();while(m.size){if(score)add(m.size);for(let col=0;col<6;col++){let arr=list(6).map(i=>col+6*i).filter(i=>!m.has(i)).map(i=>a[i]);while(arr.length<6)arr.unshift(pick(fruit));arr.forEach((v,i)=>a[col+i*6]=v)}m=triples()}}
function shuffle(){a=list(36).map(()=>pick(fruit));clear(false);s=-1}shuffle()
draw=()=>{grid(36,6,62,75,(i,x,y)=>button(x,y,58,56,a[i],()=>{if(s<0||!neighbors(s,6).includes(i)){s=i;return}[a[s],a[i]]=[a[i],a[s]];s=-1;clear(true)},s===i?gold:'#ffffff20'));button(200,453,154,50,'Shuffle',shuffle)}
}}
function memory(id){
let a=[],b=[],s=[],k=0,u=0,v=-1,until=0,t=0,n=0,round=0,seq=[],options=[],delay=0
goal=5
if(id===20){goal=8;lives=0;a=mix(animals).slice(0,8);a=mix(a.concat(a));let done=new Set()
tick=()=>{if(t&&time>t){t=0;if(a[b[0]]===a[b[1]]){b.forEach(i=>done.add(i));add()}else beep(200);b=[]}}
draw=()=>grid(16,4,94,109,(i,x,y)=>button(x,y,86,85,b.includes(i)||done.has(i)?a[i]:'?',()=>{if(t||b.includes(i)||done.has(i))return;b.push(i);if(b.length===2)t=time+.65},done.has(i)?mint:b.includes(i)?gold:purple))
return}
if(id===29){goal=10;a=mix(animals);let past=[]
function next(){k=past.length&&R()<.48?pick(past):a.pop()}next()
function answer(yes){if(past.includes(k)===yes)add();else fail();past.push(k);next()}
draw=()=>{text('Seen before?',200,80,31);pic(k,200,221,180);button(105,399,163,72,'New',()=>answer(false),mint);button(295,399,163,72,'Seen',()=>answer(true))}
return}
const toys=Array.from('🪀🥁🎁🧸🚗🎹🏀🍬'),food=Array.from('🍕🍟🍩🍿🍔🍪🍰🍞🥨🍫🍎🍇'),bot=Array.from('🤖👾🐸🐷🐱🐼🐯🐶')
function next(){
round=points;v=-1;b=[];n=3+points;u=0;t=time;until=time+2.5+.24*points
if(id===21||id===27){
if(id===21){while(seq.length<n)seq.push(rand(4));a=seq.slice()}
else{a=[rand(16)];while(a.length<n){let q=neighbors(a.at(-1),4).filter(j=>!a.includes(j));if(!q.length)a=[rand(16)];else a.push(pick(q))}}
until=time+.55+a.length*.69
}
if(id===22||id===23)a=mix(list(16)).slice(0,n)
if(id===24){k=rand(3);s=[0,1,2];options=list(3+points).map(()=>rand(2));until=t+1.45+options.length*.61}
if(id===25){a=mix(toys).slice(0,n);options=mix(a)}
if(id===26){a=mix(food).slice(0,n+2);k=pick(a);options=mix(a);s=mix(a.filter(i=>i!==k))}
if(id===28){a=mix(bot).slice(0,n);k=rand(3);options=list(3).map(i=>{let q=a.slice();if(i!==k){let j=(i+points)%n;q[j]=pick(bot.filter(v=>!a.includes(v)))}return q})}
}next()
function result(ok){if(time<until||state!=='run')return;ok?add():fail();if(state==='run')next()}
function choose(i){if(time<until)return;if(id===23){if(b.includes(i))return;if(!a.includes(i))return result(false)}
else if(a[b.length]!==i)return result(false)
beep(300+i*80);b.push(i);if(b.length===n)result(true)}
tick=()=>{if(id===21||id===27){let i=floor((time-t-.35)/.69);if(i>=0&&i<n&&v!==i){beep(300+80*a[i],.29);v=i}}
if(id===24)while(u<options.length&&time>=t+1.45+.61*(u+1)){let j=options[u++];[s[j],s[j+1]]=[s[j+1],s[j]]}}
draw=()=>{let show=time<until
text(show?'Watch closely…':'Your turn!',200,39,27,gold)
if([21,22,23,27].includes(id)){
let keys=id===21,sz=keys?169:88
grid(keys?4:16,keys?2:4,sz,keys?180:130,(i,x,y)=>{
let on=show&&(id===22||id===23?a.includes(i):a[v]===i&&v>=0&&time-t-.35-.69*v<.48)
let label=on?(id===22?a.indexOf(i)+1:id===23?'⭐':id===27?'🐾':'♪'):b.includes(i)&&!keys?'✓':keys?i+1:''
button(x,y,sz-9,sz-10,label,()=>choose(i),on?white:b.includes(i)&&!keys?mint:keys?colors[i]:purple)
if(on&&id===22)text(label,x,y,32,ink)
if(on&&keys)text('♪',x,y,46,ink)
});text(b.length+' / '+n,200,463,21)
}else if(id===24){let f=clamp((time-t-1.45-.61*u)/.61,0,1),j=options[u]
s.forEach((hat,i)=>{let d=i===j?1:i===j+1?-1:0,x=80+i*120+d*f*120,y=252-d*sin(f*PI)*79;pic('🎩',x,y,114);if(hat===k&&time<t+1.4)pic('🐰',x,y-75,65);hit(x,y,114,120,()=>result(hat===k))})}
else if(id===25||id===26){let q=show?a:id===25?b:s
grid(q.length,id===25?n:5,id===25?Math.min(85,365/n):72,119,(i,x,y)=>pic(q[i],x,y,id===25?Math.min(77,345/n):62))
if(!show){text(id===25?'Build the train':'Which snack is missing?',200,254,22);grid(options.length,5,75,334,(i,x,y)=>button(x,y,69,70,options[i],()=>{if(id===26)return result(options[i]===k);if(options[i]!==a[b.length])return result(false);b.push(options[i]);if(b.length===n)result(true)}))}}
else{let rows=show?[a]:options;rows.forEach((q,i)=>{let y=show?230:135+126*i;button(200,y,370,105,'',()=>result(i===k));grid(n,n,Math.min(85,350/n),y,(j,x)=>pic(q[j],x,y,Math.min(74,340/n)))})}}
}
function shooters(id){
let a=[],shots=[],x=200,t=0,b=0,k=0,n=0,angle=0,p=0
function bullet(x,y,u,v){shots.push({x,y,u,v});beep(700,.1,180)}
function fly(d){for(let q of shots){q.x+=q.u*d;q.y+=q.v*d}shots=shots.filter(q=>!q.dead&&q.y> -25&&q.y<525&&q.x>-25&&q.x<425)}
if(id===30){goal=18;move=h=>x=clamp(h,28,372);key=e=>move(x+(e==='ArrowLeft'?-36:36))
tick=d=>{if(time>t){a.push({x:30+rand(340),y:-20});t=time+.76}if(time>b){bullet(x,420,0,-525);b=time+.27}fly(d)
for(let o of a){o.y+=d*(57+points*1.6);let q=shots.find(r=>!r.dead&&hypot(r.x-o.x,r.y-o.y)<32);if(q){q.dead=o.dead=true;add()}else if(o.y>=445){o.dead=true;fail()}}a=a.filter(o=>!o.dead)}
draw=()=>{for(let q of shots)box(q.x-3,q.y,6,18,mint);for(let o of a)pic('👾',o.x,o.y,55);c.save();c.translate(x,451);c.rotate(-PI/4);pic('🚀',0,0,66);c.restore()}
}else if(id===32||id===42){let hoop=id===42;goal=hoop?5:6;limit=42;lives=0;tap=()=>{if(!shots.length)bullet(200,435,0,-550)}
tick=d=>{x=200+141*sin(time*(1.53+points*.075));fly(d);for(let q of shots)if(q.y<=102){if(abs(q.x-x)<(hoop?43:50))add();else flash=.18;q.dead=true}}
draw=()=>{if(hoop){tile(x,81,125,66,white);for(let i=-3;i<=3;i++)line(x+i*14,101,x+i*9,160,3,white);line(x-55,101,x+55,101,9,'#ff7331')}else pic('🎯',x,99,114)
for(let i=0;i<11;i++)dot(200,190+i*21,2,'#fff6')
if(!shots.length||!hoop)pic(hoop?'🏀':'🏹',200,436,74)
shots.forEach(o=>hoop?pic('🏀',o.x,o.y,52):text('↑',o.x,o.y,53,gold))}
}else if(id===34){
lives=0;goal=0;let q=0,used=0
a=list(48).map(i=>i<24?(floor(i/2)+floor(i/8))%4:-1)
let xy=i=>[32+i%8*48,43+floor(i/8)*48]
stats=()=>18-used+' shots left'
function fire(px,py){if(shots.length||py>380)return;let candidates=list(48).filter(i=>a[i]<0&&(i<8||neighbors(i,8).some(j=>a[j]>=0))),dist=i=>hypot(xy(i)[0]-px,xy(i)[1]-py)
if(!candidates.length)return end(false)
let i=candidates.sort((u,v)=>dist(u)-dist(v))[0];shots=[{i,t:time}];beep(330,.26,960)}
tap=fire;tick=()=>{if(!shots.length||time-shots[0].t<.25)return;let {i}=shots.pop();a[i]=q;used++;let set=new Set([i]);for(let v of set)for(let j of neighbors(v,8))if(j<48&&a[j]===q)set.add(j)
if(set.size>=3){set.forEach(j=>a[j]=-1);add(set.size)}
let remain=a.filter(v=>v>=0);if(!remain.length)return end();if(used>=18||remain.length===48)return end(false);q=pick(remain)}
draw=()=>{a.forEach((v,i)=>{let [x,y]=xy(i);if(v>=0){dot(x,y,22,colors[v]);dot(x-6,y-7,6,'#fffa')}else if(i<8||neighbors(i,8).some(j=>a[j]>=0))dot(x,y,5,'#fff4')})
text('Tap a dot to place your shot',200,360,20);let o=shots[0],r=o?(time-o.t)*4:0,[x,y]=xy(o?.i||0);dot(200+(x-200)*r,442+(y-442)*r,24,colors[q])}
}else if(id===36){goal=8;a=list(8)
tap=()=>{if(!shots.length)bullet(200,250,480*cos(angle),480*sin(angle))}
tick=d=>{angle+=d*1.8;fly(d);for(let o of shots){for(let i of a)if(hypot(o.x-200-155*cos(i*PI/4),o.y-250-155*sin(i*PI/4))<33){a.splice(a.indexOf(i),1);o.dead=true;add();break}if(hypot(o.x-200,o.y-250)>190&&!o.dead){fail();o.dead=true}}}
draw=()=>{line(200,250,200+154*cos(angle),250+154*sin(angle),5,'#fffb');for(let i of a)pic('👾',200+155*cos(i*PI/4),250+155*sin(i*PI/4),57);pic('🛸',200,250,75);shots.forEach(o=>dot(o.x,o.y,9,gold))}
}else if(id===35){
goal=15;tick=d=>{if(time>t){let x=rand(340)+30;a.push({x,y:0});t=time+1.12}
for(let o of a){o.x+=(200-o.x)*d*.33;o.y+=d*(78+points*2);if(o.y>408){o.dead=true;fail()}}
for(let q of shots){let o=q.o,r=hypot(q.x-o.x,q.y-o.y);if(o.dead){q.dead=true;continue}if(r<d*630+12){o.dead=q.dead=true;add()}else{q.x+=(o.x-q.x)*d*630/r;q.y+=(o.y-q.y)*d*630/r}}a=a.filter(o=>!o.dead);shots=shots.filter(o=>!o.dead)}
draw=()=>{pic('🌎',200,459,111);shots.forEach(o=>dot(o.x,o.y,10,mint));a.forEach(o=>{pic('☄',o.x,o.y,65);hit(o.x,o.y,90,90,()=>{shots.push({x:200,y:430,o});beep(740,.2,200)})})}
}else{
let balloon=id===31,pirate=id===33,duck=id===37,snow=id===38,rush=id===39
goal=balloon?20:duck?15:rush?12:10;limit=rush?0:35;n=6
function spawn(){let y=75+rand(328),bad=(pirate||balloon)&&R()<.22
if(!rush||!a.length)a.push({x:pirate||duck?-25:40+rand(320),y:balloon?523:y,bad,t:time,icon:balloon?bad?'💣':'🎈':pirate?bad?'⛵':'🏴':snow?'⛄':rush?'🎯':'🦆'})}
tick=d=>{if(time>=t){spawn();t=time+(rush?.12:balloon?.52:duck?.67:1.02)}
a.forEach(o=>{if(balloon)o.y-=d*126;if(pirate||duck)o.x+=d*(duck?151:107);if(o.x>448||o.y< -45||snow&&time-o.t>2)o.dead=true;if(rush&&time-o.t>1.65){o.dead=true;fail()}})
a=a.filter(o=>!o.dead);shots=shots.filter(o=>time-o.t<.24)}
draw=()=>{if(pirate||duck)for(let i=0;i<6;i++)box(0,50+i*70,400,33,'#3699ff45')
a.forEach(o=>{let r=rush?Math.max(30,125-(time-o.t)*57):balloon?79:81;pic(o.icon,o.x,o.y,r);hit(o.x,o.y,r,r,()=>{if(duck&&!n||o.dead)return;n--;o.dead=true;shots.push({x:o.x,y:o.y,t:time});o.bad?fail():add();beep(830,.09,160)})})
if(duck)button(200,462,194,56,'Reload • '+n,()=>n=6,n?purple:gold)
shots.forEach(o=>{let r=(time-o.t)/.24;if(pirate||snow)dot(200+(o.x-200)*r,480+(o.y-480)*r-67*sin(r*PI),13,snow?white:ink);else pic('💥',o.x,o.y,63)})}
}}
function sports(id){
if(id===42)return shooters(id)
if(id===45)return arcade(id)
let x=200,y=419,t=0,v=0,u=0,a=[],n=0,b=0,k=0,s=0
function steer(w=39){move=p=>x=clamp(p,w,400-w);key=e=>move(x+(e==='ArrowLeft'?-45:45))}
if(id===40||id===46){let car=id===40;goal=car?15:10;steer()
tick=d=>{if(time>t){a.push({x:car?70+rand(3)*130:91+rand(219),y:-20});t=time+1.09}
for(let o of a){o.y+=d*(180+points*6);if(o.y>=413){o.dead=true;let miss=car?abs(x-o.x)<51:abs(x-o.x)>79;if(miss)fail();else add()}}a=a.filter(o=>!o.dead)}
draw=()=>{
let g=c.createLinearGradient(0,0,0,160);g.addColorStop(0,car?'#635cef':'#287bdf');g.addColorStop(1,car?'#ffc677':'#ebfcff')
box(0,0,400,500,g,0);dot(286,72,40,'#fffbb0')
function poly(col,...v){c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fillStyle=col;c.fill()}
for(let i=0;i<6;i++){let q=i*95-32,h=i%2?42:67;poly(car?'#9d59b7':'#88abc2',q-91,143,q,h,q+86,143);poly(car?'#e58ca0':white,q-24,h+27,q,h,q+24,h+27,q+4,h+19,q-6,h+29)}
box(0,140,400,360,car?'#41c896':'#b8dbff',0)
poly(car?'#45456b':'#f3fcff',166,140,234,140,444,500,-44,500)
for(let i=0;i<12;i++){let f=((i+time*2.6)%12)/12,h=140+360*f*f,r=34+210*f*f;for(let d of [-1,1]){if(car)line(200+d*r/3,h,200+d*(r/3+f*4),h+f*24,1+4*f,white)
if(i%2===0)pic(car?'🌴':'🌲',200+d*(r+18+f*32),h-32*f,18+79*f)}}
for(let o of a.slice().reverse()){let r=clamp((o.y+20)/433,0,1),h=140+273*r*r,s=.16+.84*r*r,q=200+(o.x-200)*s
if(car)pic('🚧',q,h,68*s);else{line(q-80*s,h,q+80*s,h,4*s,blue);for(let d of [-80,80])pic('🚩',q+d*s,h-14*s,50*s)}}
if(car){
box(x-40,420,80,24,ink,9)
for(let side of [-1,1])box(x+side*30-9,399,18,44,'#211830',5)
box(x-32,374,64,58,'#ed2757',15);box(x-23,379,46,20,'#272b50',7);box(x-40,404,80,28,'#ff4661',7)
for(let side of [-1,1]){box(x+side*26-9,410,18,8,gold,3);line(x+side*25,439,x+side*26,457+4*sin(time*21),6,gold)}
box(x-13,417,26,10,white,3)
}else pic('⛷',x,415,74)}
}else if(id===41){lives=0;goal=5;stats=()=>points+' goals  •  '+(10-n)+' shots'
tap=(px,py)=>{if(!t){u=clamp(px,43,357);v=clamp(py,74,210);t=time||.001}}
tick=()=>{b=200+125*sin(time*2.9);if(t&&time-t>.48){t=0;n++;if(abs(u-b)>65)add();else flash=.2;if(n===10)end(points>=5)}}
draw=()=>{box(0,0,400,500,'#1c986e',0);box(18,42,364,202,white);box(26,50,348,194,'#23606b');for(let i=0;i<12;i++)line(33+i*30,50,33+i*30,237,2,'#fff4');for(let i=0;i<7;i++)line(26,53+i*30,374,53+i*30,2,'#fff4');pic('🧤',b,158,108);let r=t?Math.max(0,time-t)/.48:0;pic('⚽',200+(u-200)*r,414+(v-414)*r,69-r*28)}
}else if(id===43){lives=0;goal=3;stats=()=>points+' holes  •  '+(12-n)+' strokes'
b=85;k=90;tap=(px,py)=>{if(!u&&!v){u=(px-x)*2.4;v=(py-y)*2.4;n++}}
tick=d=>{if(!u&&!v)return;for(let i=0;i<5;i++){x+=u*d/5;y+=v*d/5;u*=Math.exp(-1.89*d/5);v*=Math.exp(-1.89*d/5);if(x<22||x>378){u*=-1;x=clamp(x,22,378)}if(y<22||y>478){v*=-1;y=clamp(y,22,478)}
if(hypot(x-b,y-k)<24){add();b=points===1?318:157;k=80+points*32;u=v=0;x=200;y=420;break}}
if(hypot(u,v)<13){u=v=0;if(n>=12)end(points>=3)}}
draw=()=>{box(8,8,384,484,'#27a479');dot(b,k,22,ink);pic('🚩',b+12,k-25,59);dot(x,y,13,white)}
}else if(id===44){lives=0;goal=10;stats=()=>points+' pins  •  '+(3-n)+' rolls'
for(let i=0;i<4;i++)for(let j=0;j<=i;j++)a.push({x:200+(j-i/2)*67,y:200-i*42})
move=p=>{if(!t)x=clamp(p,40,360)};key=e=>move(x+(e==='ArrowLeft'?-30:30));tap=()=>{if(!t)t=1}
tick=d=>{if(!t)return;y-=d*528;for(let o of a)if(!o.dead&&hypot(x-o.x,y-o.y)<62){o.dead=true;add()}if(y<5){y=419;t=0;if(++n===3)end(points===10)}}
draw=()=>{for(let i=0;i<8;i++)box(50*i,0,49,500,i%2?'#ca783a':'#dc8c49',0);for(let o of a)if(!o.dead){tile(o.x,o.y,21,37,white);line(o.x-8,o.y-3,o.x+8,o.y-3,6,pink)}line(x,390,x,55,2,'#fff8');dot(x,y,42,ink);for(let i=0;i<3;i++)dot(x+sin(i*2.1)*11,y+cos(i*2.1)*11,5,purple)}
}else if(id===47){goal=24;lives=0;limit=14
function go(i){if(i===b){b=1-b;add()}}
key=e=>go(e==='ArrowLeft'?0:1)
draw=()=>{for(let i=0;i<2;i++){box(12,96+i*129,376,108,'#a4455f');line(348,96+i*129,348,203+i*129,6,white);pic(i?'🤖':'🏃',42+310*(i?Math.min(time/14,1):points/24),148+i*129,66);button(104+i*192,427,173,82,i?'RIGHT':'LEFT',()=>go(i),b===i?gold:purple)}text('Race the robot!',200,48,29)}
}else if(id===48){goal=10;y=0;tap=()=>{if(!y)v=485}
tick=d=>{y=Math.max(0,y+(v-=990*d)*d);if(time>=t){a.push(437);t=time+1.45+R()*.52}a=a.map(j=>j-d*(218+points*8));if(a.length&&a[0]<109){a.shift();if(y<47)fail();else add()}}
draw=()=>{box(0,395,400,105,'#8b6aac');pic('🛹',100,377-y,82);pic('🐰',99,321-y,78);a.forEach(j=>pic('🚧',j,367,59))}
}else{goal=8;steer();y=0;b=60+rand(280)
tick=d=>{y+=d*(182+points*14);if(y>416){if(abs(x-b)<66)add();else fail();y=0;b=53+rand(294)}}
draw=()=>{box(0,0,400,500,'#228564',0);line(12,454,388,454,6,white);for(let i=0;i<6;i++)box(0,80*i,400,40,'#ffffff0d',0);pic('⚽',b,y,54);pic('🧤',x,425,106)}}
}
