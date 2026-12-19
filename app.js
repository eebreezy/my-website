const $=id=>document.getElementById(id),list=n=>Array.from({length:n},(_,i)=>i)
function get(k,d){try{return JSON.parse(localStorage['pop'+k])??d}catch{return d}}
function save(k,v){try{localStorage['pop'+k]=JSON.stringify(v)}catch{}}
let favorites=get('stars',[]),muted=get('sound',false),filter='',only=false,current=null,frame,ac
function wake(){try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}}
function beep(f=540,d=.13,to=f){if(!ac||muted)return;let os=ac.createOscillator(),g=ac.createGain();os.connect(g);g.connect(ac.destination);os.frequency.value=f;os.frequency.exponentialRampToValueAtTime(to,ac.currentTime+d);g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);os.start();os.stop(ac.currentTime+d)}
function sound(){for(let key of ['sound','quiet'])$(key).innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z"/><path d="'+(muted?'M16 9L22 15M16 15L22 9':'M16 8Q20 12 16 16M19 4Q26 12 19 20')+'"/></svg>'}
$('quiet').onclick=$('sound').onclick=()=>{wake();muted=!muted;save('sound',muted);sound();beep()};sound()
let featured=[30,0,20,40],desc=['Blast aliens and defend the galaxy!','Hop over berries on a rainbow sky trail!','Flip the cards and find every pair!','Dodge the cones and race to the finish!']
function spotlight(i){
let game=games[featured[i]]
$('headline').textContent=game.name;$('blurb').textContent=desc[i];$('featured').onclick=()=>openGame(game.id)
$('sky').innerHTML=list(38).map(j=>'<i style="top:'+((j*31)%99)+'%;left:'+(36+j*23%64)+'%;font-size:'+(8+j%5*3)+'px">✦</i>').join('')+'<img class=main src="'+art(game.icon)+'">'+[['🪐',46,13,13],['⭐',54,64,6],['👾',88,24,9]].map(([k,x,y,w])=>'<img style="left:'+x+'%;top:'+y+'%;width:'+w+'%;max-height:40%" src="'+art(k)+'">').join('')
$('dots').innerHTML=featured.map((id,j)=>'<button aria-label="Feature '+games[id].name+'" class="'+(j===i?'on':'')+'" onclick="spotlight('+j+')"></button>').join('')
}
spotlight(0)
let order=[0,10,30,20,42,1,40,31,7,14,24,38,2,41,19,32,21,6,17,46],pal=['87f8ee 168dcf','c7a1ff 7944ed','70baff 3554d6','ffb2ce ec4799','ffe277 f47a23','a4f66a 17af89','ffac90 e73f65','7eeaff 5363ec']
function render(){
let query=$('q').value.toLowerCase().trim()
$('hero').hidden=!!query||only||!!filter
$('favs').classList.toggle('on',only)
document.querySelector('nav').innerHTML=['',...genres].map((g,i)=>'<button class="'+(g===filter?'on':'')+'" onclick="choose('+i+')"><img alt="" src="'+art(['🎮','🕹','🧩','🧠','🎯','🏆'][i])+'">'+(g||'All games')+'</button>').join('')
let arr=order.concat(list(50).filter(i=>!order.includes(i))).map(i=>games[i]).filter(g=>(!filter||g.genre===filter)&&(!only||favorites.includes(g.id))&&(g.name+' '+g.genre).toLowerCase().includes(query))
$('heading').innerHTML=(query?'Search results':only?'Favorites':filter||'All games')+' <span>'+arr.length+'</span>'
$('grid').innerHTML=arr.map((g,i)=>{let [a,b]=pal[i%8].split(' '),f=favorites.includes(g.id);return '<div class=card><button class=tile data-game="'+g.id+'" onclick="openGame('+g.id+')"><div class=pic style="--a:#'+a+';--b:#'+b+'"><img alt="" src="'+art(g.icon)+'"></div><b>'+g.name+'</b><em>'+g.genre+'</em></button><button class="love '+(f?'on':'')+'" aria-pressed="'+f+'" aria-label="Favorite '+g.name+'" onclick="fav('+g.id+')">'+(f?'♥':'♡')+'</button></div>'}).join('')||(only?'Tap a heart to save a game here.':'No matches. Try another search.')
}
function fav(i){favorites=favorites.includes(i)?favorites.filter(x=>x!==i):favorites.concat(i);save('stars',favorites);render()}
function choose(i){filter=genres[i-1]||'';only=false;$('q').value='';render()}
$('logo').onclick=()=>choose(0);$('q').oninput=render;$('favs').onclick=()=>{only=!only;filter='';$('q').value='';render()}
render()
function openGame(id){
wake();beep(400,.16,840);current=id
$('player').hidden=false;document.body.style.overflow='hidden';$('title').textContent=games[id].name
document.querySelector('main').inert=document.querySelector('header').inert=true
$('stage').hidden=$('quiet').hidden=$('hold').hidden=id<2
if(id<2){frame=document.createElement('iframe');frame.title=games[id].name;frame.src=(id?'juice':'bunny')+'/index.html'+(muted?'?quiet=1':'');$('player').append(frame);frame.onload=()=>{try{frame.contentWindow.focus()}catch{}}}
else intro()
}
function closeGame(){state='off';current=null;frame?.remove();frame=null;$('player').hidden=true;document.body.style.overflow='';document.querySelector('main').inert=document.querySelector('header').inert=false}
$('back').onclick=closeGame;$('again').onclick=()=>{if(frame)frame.src=frame.src;else start()}
