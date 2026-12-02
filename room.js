'use strict';
const $ = id => document.getElementById(id);
const suits=['♠','♥','♣','♦'];
const ranks=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const top=pile=>pile.at(-1);
const red=card=>card.s%2===1;
const sum=values=>values.reduce((a,b)=>a+b,0);
const range=count=>Array.from({length:count},(_,i)=>i);
function shuffle(cards){
  for(let i=cards.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}
function deck(copies=1){
  return shuffle(range(copies).flatMap(()=>suits.flatMap((_,s)=>range(13).map(i=>({r:i+1,s})))));
}
function node(tag,contents='',className=''){
  const element=document.createElement(tag);
  element.textContent=contents;element.className=className;
  return element;
}
function button(label,action,disabled=false){
  const element=node('button',label);
  element.type='button';element.disabled=disabled;element.onclick=action;
  return element;
}
function cardView(card,action,{face=true,selected=false,locked=false,label=''}={}){
  const visible=card && face;
  const title=visible?ranks[card.r]+suits[card.s]:card?'◆':label||'·';
  const classes=['card',!card?'empty':!face?'back':red(card)?'red':'',selected?'selected':'',locked?'locked':''];
  const element=node(action?'button':'span',title,classes.join(' '));
  if(action){element.type='button';element.onclick=action;}
  element.setAttribute('aria-label',visible?ranks[card.r]+' of '+['spades','hearts','clubs','diamonds'][card.s]:card?'Face-down card':label||'Empty pile');
  if(action && selected)element.setAttribute('aria-pressed','true');
  return element;
}
function cardsView(cards,action){
  const group=node('div','','cards');
  cards.forEach((card,i)=>group.append(cardView(card,action?()=>action(i):null)));
  return group;
}
function section(label,content){
  const group=node('div','','group');
  group.append(node('h3',label),content);
  return group;
}
function frame(target,message,actions=[]){
  const felt=node('div','','felt'),status=node('p',message,'status');
  status.setAttribute('role','status');felt.append(status);
  if(actions.length){const controls=node('div','','controls');controls.append(...actions);felt.append(controls);}
  target.replaceChildren(felt);return felt;
}
const games=[
  ['holdem','Texas Hold’em','Table','A♠','No-limit play chips. Use the best five of your two hole cards and five community cards. The table handles rotating blinds, minimum raises, all-ins, and split and side pots.'],
  ['blackjack','Blackjack','Table','21','Single-deck, dealer stands on all 17s. A natural pays 3:2. Equal totals push. Double on the first two cards, or split equal-value cards once. Split aces get one card each. This table has no insurance or surrender.'],
  ['baccarat','Baccarat','Table','B♦','Punto banco with an eight-deck shoe. Pick Player, Banker, or Tie with play chips. Tens and faces count as zero, aces as one. Only the last digit counts, and the standard third-card table determines draws. Banker pays 0.95:1, Player 1:1, and Tie 8:1.'],
  ['hearts','Hearts','Classics','Q♠','Four players. Pass three cards left, right, across, then hold. Lead the 2♣, follow suit, and keep point cards off the first trick unless forced. Hearts cannot lead until broken unless your hand contains only hearts. Hearts score 1 each and Q♠ scores 13. Taking all 26 gives everyone else 26. Lowest total wins once someone reaches 100.'],
  ['spades','Spades','Classics','♠↑','Partnership Spades with your partner across the table. Bid tricks, follow suit, and trump with spades when void. Spades cannot lead until broken unless you hold only spades. Failed nil tricks count as bags, and they do not help make the partner’s bid. Making a bid earns 10 per bid trick plus one per bag. Ten bags cost 100. Nil is worth ±100. Target 500.'],
  ['eights','Crazy Eights','Classics','8♦','Two players start with seven cards. Match the current suit or rank, or play an eight and name a suit. Draw until you can play or the stock runs out. First out wins. If the stock is empty and both players are blocked, the lower hand value wins.'],
  ['fish','Go Fish','Classics','4♦','Two players start with seven cards. Ask for any rank you hold. A successful request, or drawing the rank you requested, earns another turn. Collect four of a rank to make a book. The most books wins.'],
  ['war','War','Classics','A↔','Flip one card each. Aces are high. On a tie, each player puts one card down and turns another face up. With one card left, use it face up for the war. Collect all 52 to win.'],
  ['maid','Old Maid','Classics','Q♥','One queen is removed. Discard matching ranks as pairs, then take turns drawing a random hidden card from the other hand. Finish without the unpaired queen to win.'],
  ['memory','Concentration','Classics','◇◇','Turn over two cards. Matching cards stay up and score one pair. A match earns another turn. The most pairs wins against the computer. Cards match by rank.'],
  ['klondike','Klondike · Draw 1','Solitaire','A↑','Build ace-to-king foundations by suit. Build down in alternating colors on the tableau. Kings fill empty columns. Draw one at a time and recycle the waste.'],
  ['klondike3','Klondike · Draw 3','Solitaire','Ⅲ♣','Build ace-to-king foundations by suit. Build down in alternating colors. Kings fill empty columns. Draw three at a time and play only the top waste card. Redeals are unlimited.'],
  ['freecell','FreeCell','Solitaire','▦♣','All cards are face up. Move one card at a time and build down in alternating colors. Any card can fill an empty column. Four free cells each hold one card. Build foundations by suit from ace to king.'],
  ['eightoff','Eight Off','Solitaire','8♣','Build down by suit. Only kings fill empty columns. Eight cells hold one card each, with four occupied at the deal. Build four suit foundations from ace to king.'],
  ['baker','Baker’s Game','Solitaire','K♣','Four cells hold one card each. Build down by suit, and use any card in an empty column. Build four ace-to-king suit foundations.'],
  ['seahaven','Seahaven Towers','Solitaire','♜','Ten columns. Build down by suit, with only kings in empty columns. Two of four cells start occupied. Move one card at a time and build four suit foundations.'],
  ['spider1','Spider · 1 Suit','Solitaire','1♠','Build down by rank. Move ordered suited runs. A complete king-to-ace run clears automatically. A stock deal puts one card on every column and requires all columns occupied. Clear eight runs.'],
  ['spider2','Spider · 2 Suits','Solitaire','2♠','Use two suits. Build down regardless of suit, but only move ordered same-suit runs. Deal one per column when all are occupied. Clear eight same-suit king-to-ace runs.'],
  ['spider4','Spider · 4 Suits','Solitaire','4♠','Use four suits. Build down regardless of suit, but only move ordered same-suit runs. Deal one per column when all are occupied. Clear eight same-suit king-to-ace runs.'],
  ['spiderette','Spiderette','Solitaire','♠↓','One deck and seven columns. Build down by rank, move only ordered same-suit runs, and clear king-to-ace runs. Fill all empty columns before dealing stock. Each deal adds a card to each column, with three cards on the final deal.'],
  ['yukon','Yukon','Solitaire','Y♥','Move any face-up card and everything below it. Place it on the next higher card of the opposite color. Kings fill empty columns. Build four suit foundations from ace to king.'],
  ['russian','Russian Solitaire','Solitaire','R♠','Move any face-up card with everything below it. Place it on the next higher card of the same suit. Kings fill empty columns. Build four ace-to-king suit foundations.'],
  ['scorpion','Scorpion','Solitaire','K↓','Move any face-up card and the cards below it onto the next higher card of its suit. Kings fill empty columns. Deal the last three stock cards to the first three columns. Clear four suited king-to-ace sequences.'],
  ['forty','Forty Thieves','Solitaire','40','Two decks. Move one card at a time, building down by suit. Any card fills an empty column. Turn the stock once, and build all eight suit foundations.'],
  ['golf','Golf Solitaire','Solitaire','±1','Move an exposed card one rank above or below the waste. Aces are low, and nothing plays onto a king. Draw from stock when stuck. Clear all seven columns.'],
  ['tri','TriPeaks','Solitaire','△△△','Clear all three peaks. A card is exposed once both cards covering it are gone. Play one rank higher or lower than the waste. King and ace are consecutive. Draw from stock when stuck.'],
  ['pyramid','Pyramid','Solitaire','13','Remove two exposed cards totaling 13, or a king by itself. Aces are one. The top waste card can partner with an exposed pyramid card. One pass through the stock. Clear the pyramid.'],
  ['aces','Aces Up','Solitaire','A×4','Compare the four column tops. Discard a lower card if a higher card of the same suit is exposed. Aces are high. Move an exposed card into an empty column. Deal four more when ready. Leave only the four aces.'],
  ['accordion','Accordion','Solitaire','≋','Move a pile onto its immediate left neighbor or the pile three positions left when rank or suit matches. The whole pile moves and gaps close. Reduce the layout to one pile.'],
  ['monte','Monte Carlo','Solitaire','5×5','Remove equal ranks that touch horizontally, vertically, or diagonally. Compact the grid and refill from stock when needed. Clear all 52 cards.']
];
const gameMap=new Map(games.map(entry=>[entry[0],entry]));
let filter='All', launched=null, cleanup=null;
const colors=[['#513735','#f1c2b1'],['#253d54','#c1d8f3'],['#524223','#f1d699'],['#284838','#b9e3c4'],['#453653','#dbcaef']];
function tiles(){
  const query=$('search').value.trim().toLowerCase();
  const list=games.filter(([,name,kind])=>(filter==='All'||kind===filter)&&name.toLowerCase().includes(query));
  $('count').textContent=list.length+' '+(list.length===1?'game':'games');
  $('tiles').replaceChildren(...list.map(([id,name,kind,icon])=>{
    const link=node('a','','tile'), badge=node('span',icon,'icon');
    const [bg,ink]=colors[games.indexOf(gameMap.get(id))%colors.length];
    link.style.setProperty('--tile-bg',bg);link.style.setProperty('--tile-ink',ink);
    link.href='#'+id;badge.setAttribute('aria-hidden','true');
    link.append(badge,node('strong',name),node('small',kind));return link;
  }));
}
function filters(){
  $('filters').replaceChildren(...['All','Table','Classics','Solitaire'].map(kind=>{
    const item=button(kind,()=>{filter=kind;filters();tiles();});
    item.setAttribute('aria-pressed',String(kind===filter));return item;
  }));
}
function navigate(reset=false){
  const id=location.hash.slice(1), entry=gameMap.get(id);
  if(!reset && launched===entry)return;
  cleanup?.();cleanup=null;launched=entry;
  $('lobby').hidden=!!entry;$('game').hidden=!entry;
  const target=$('surface');target.replaceChildren();
  if(!entry){document.title='Card Room | OMFUNNY';return;}
  document.title=entry[1]+' | OMFUNNY';
  $('gameTitle').textContent=entry[1];$('ruleText').textContent=entry[4];$('rules').open=false;
  if(id==='holdem'){
    const iframe=node('iframe');iframe.title='Texas Hold’em table';iframe.src='texas-holdem.html';target.append(iframe);
  }else if(entry[2]==='Solitaire')cleanup=solitaire(id,target);
  else cleanup=tableGame(id,target);
}
let audio=null, master=null, ambientTimer=null, chordIndex=0;
const chords=[[48,55,59,64,67],[45,52,55,60,64],[41,48,52,55,60],[43,50,53,57,62]];
function musicPhrase(){
  if(!audio || !master)return;
  const now=audio.currentTime;
  const notes=chords[chordIndex++%chords.length];
  notes.forEach((midi,i)=>{
    const osc=audio.createOscillator(),gain=audio.createGain(),start=now+i*.26;
    osc.type=i<2?'sine':'triangle';osc.frequency.value=440*2**((midi-69)/12);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(.024/(i/4+1),start+1.1);
    gain.gain.exponentialRampToValueAtTime(.0001,start+6.8);
    osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(start+7);
  });
}
$('music').onclick=async()=>{
  const control=$('music');
  if(master){
    clearInterval(ambientTimer);const old=master;master=null;
    old.gain.setTargetAtTime(.0001,audio.currentTime,.12);
    setTimeout(()=>old.disconnect(),900);
    control.textContent='♫ Music off';control.setAttribute('aria-pressed','false');return;
  }
  control.disabled=true;
  try {
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    await audio.resume();
    master=audio.createGain();master.gain.value=.58;master.connect(audio.destination);
    musicPhrase();ambientTimer=setInterval(musicPhrase,5600);
    control.textContent='♫ Music on';control.setAttribute('aria-pressed','true');
  }catch{control.textContent='Music unavailable';}
  finally{control.disabled=false;}
};
$('search').oninput=tiles;
$('newDeal').onclick=()=>navigate(true);
window.addEventListener('hashchange',()=>navigate());
window.addEventListener('DOMContentLoaded',()=>{filters();tiles();navigate(true);});
