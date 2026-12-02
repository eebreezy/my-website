'use strict';
function tableGame(id,target){
  const engines={blackjack,baccarat,hearts:trickTable,spades:trickTable,eights:crazyEights,fish:goFish,war,maid:oldMaid,memory:concentration};
  return engines[id](target,id);
}
function cardArea(felt,label,cards,action){felt.append(section(label,cardsView(cards,action)));}
function blackjack(target){
  let chips=100,shoe,dealer,hands,active,done,status;
  const stake=10;
  function value(cards){
    let total=sum(cards.map(c=>Math.min(10,c.r))),aces=cards.filter(c=>c.r===1).length;
    if(aces && total+10<=21)total+=10;
    return total;
  }
  function deal(){
    if(chips<stake)chips=100;
    shoe=deck();chips-=stake;dealer=[shoe.pop(),shoe.pop()];
    hands=[{cards:[shoe.pop(),shoe.pop()],stake}];active=0;done=false;status='Choose hit, stand, split or double.';
    if(value(dealer)===21 || value(hands[0].cards)===21)settle();
    else render();
  }
  function settle(){
    done=true;
    const dv=value(dealer),natural=dv===21&&dealer.length===2;
    if(!natural&&hands.some(h=>value(h.cards)<=21))while(value(dealer)<17)dealer.push(shoe.pop());
    const finish=value(dealer);
    status=hands.map((h,i)=>{
      const score=value(h.cards),blackjack=hands.length===1&&h.cards.length===2&&score===21;
      let result='Dealer wins';
      if(score>21)result='Bust';
      else if(blackjack&&!natural){chips+=h.stake*2.5;result='Blackjack · 3:2';}
      else if((blackjack&&natural)||(!natural&&score===finish)){chips+=h.stake;result='Push';}
      else if(!natural&&(finish>21||score>finish)){chips+=h.stake*2;result='You win';}
      return (hands.length>1?'Hand '+(i+1)+' · ':'')+result;
    }).join(' / ');
    render();
  }
  function advance(){
    active++;
    if(active===hands.length)settle();
    else if(value(hands[active].cards)>=21)advance();
    else render();
  }
  function hit(){
    hands[active].cards.push(shoe.pop());
    if(value(hands[active].cards)>=21)advance();else render();
  }
  function double(){
    const h=hands[active];
    chips-=h.stake;h.stake*=2;h.cards.push(shoe.pop());advance();
  }
  function split(){
    const h=hands[0],second=h.cards.pop(),splitAces=second.r===1;
    chips-=stake;h.cards.push(shoe.pop());hands.push({cards:[second,shoe.pop()],stake});
    if(splitAces)settle();
    else if(value(h.cards)===21)advance();
    else render();
  }
  function render(){
    const h=hands[active], pair=h?.cards.length===2&&Math.min(h.cards[0].r,10)===Math.min(h.cards[1].r,10);
    const controls=done?[button(chips>=stake?'Deal · 10 chips':'Reset stack',deal)]:[
      button('Hit',hit),button('Stand',advance),
      button('Double',double,h.cards.length!==2||chips<h.stake),
      button('Split',split,!pair||hands.length!==1||chips<stake)];
    const felt=frame(target,status+' · '+chips+' chips',controls);
    const dealerCards=node('div','','cards');
    dealerCards.append(...dealer.map((c,i)=>cardView(c,null,{face:done||i===0})));
    felt.append(section('Dealer'+(done?' · '+value(dealer):''),dealerCards));
    hands.forEach((hand,i)=>cardArea(felt,'Your hand'+(hands.length>1?' '+(i+1):'')+' · '+value(hand.cards)+(i===active&&!done?' · In play':''),hand.cards));
  }
  deal();
}
function baccarat(target){
  let shoe=deck(8),chips=100,player=[],banker=[],result='';
  const amount=10;
  const points=card=>card.r<10?card.r:0;
  const total=hand=>sum(hand.map(points))%10;
  function deal(pick){
    if(chips<amount)chips=100;
    if(shoe.length<6)shoe=deck(8);
    chips-=amount;
    player=[shoe.pop()];banker=[shoe.pop()];player.push(shoe.pop());banker.push(shoe.pop());
    const p=total(player),b=total(banker);
    if(p<8&&b<8){
      if(p<6)player.push(shoe.pop());
      const third=player.length===3?points(player[2]):null;
      const draw=third===null?b<6:b<=2||b===3&&third!==8||b===4&&third>=2&&third<=7||b===5&&third>=4&&third<=7||b===6&&third>=6&&third<=7;
      if(draw)banker.push(shoe.pop());
    }
    const winner=total(player)===total(banker)?'Tie':total(player)>total(banker)?'Player':'Banker';
    if(winner===pick)chips+=amount*(winner==='Tie'?9:winner==='Banker'?1.95:2);
    else if(winner==='Tie')chips+=amount;
    result=(winner==='Tie'?'Tie':winner+' wins')+' · You picked '+pick;
    render();
  }
  function render(){
    const controls=['Player','Banker','Tie'].map(p=>button(p+' · 10',()=>deal(p)));
    const felt=frame(target,(result||'Choose a side')+' · '+Number(chips.toFixed(2))+' chips',controls);
    cardArea(felt,'Player'+(player.length?' · '+total(player):''),player);
    cardArea(felt,'Banker'+(banker.length?' · '+total(banker):''),banker);
  }
  render();
}
function war(target){
  const stock=deck(),piles=[stock.splice(0,26),stock];
  let last=[],message='Flip to start.',finished=false,round=0;
  const high=c=>c.r===1?14:c.r;
  function flip(){
    const award=[];
    let clashes=0;
    while(true){
      if(!piles[0].length||!piles[1].length){
        finished=true;
        if(piles[0].length===piles[1].length)message='Draw. Both players ran out during war.';
        else message=piles[0].length?'You win. Opponent ran out during war.':'Opponent wins. You ran out during war.';
        render();return;
      }
      last=piles.map(p=>p.shift());award.push(...last);
      if(high(last[0])!==high(last[1])){
        const winner=Number(high(last[1])>high(last[0]));
        piles[winner].push(...award);
        round++;finished=!piles[1-winner].length;
        message=(clashes?'War ×'+clashes+' · ':'')+(winner?'Opponent takes ':'You take ')+award.length+' cards'+(finished?(winner?' · Opponent wins.':' · You win.'):'');
        render();return;
      }
      clashes++;
      for(const p of piles)if(p.length>1)award.push(p.shift());
    }
  }
  function render(){
    const felt=frame(target,(round?'Round '+round+' · ':'')+message,[button('Flip cards',flip,finished)]);
    cardArea(felt,'Opponent · '+piles[1].length+' cards',last.length?[last[1]]:[]);
    cardArea(felt,'You · '+piles[0].length+' cards',last.length?[last[0]]:[]);
  }
  render();
}
function crazyEights(target){
  const stock=deck(),hands=[stock.splice(-7),stock.splice(-7)];
  let discard=stock.pop();
  while(discard.r===8){stock.unshift(discard);discard=stock.pop();}
  let suit=discard.s,turn=0,status='Match the rank or suit.',done=false,passed=0,choosing=-1,timer=null;
  const legal=c=>c.r===8||c.r===discard.r||c.s===suit;
  const value=h=>sum(h.map(c=>c.r===8?50:Math.min(c.r,10)));
  function play(i,newSuit){
    const hand=hands[turn],card=hand[i];
    if(!legal(card))return;
    if(card.r===8&&newSuit===undefined){choosing=i;render();return;}
    discard=hand.splice(i,1)[0];suit=newSuit??discard.s;passed=0;choosing=-1;
    status=(turn?'Opponent plays ':'You play ')+ranks[discard.r]+suits[discard.s]+(discard.r===8?' and names '+suits[suit]:'')+'.';
    if(!hand.length){done=true;status=turn?'Opponent wins.':'You win.';}
    else turn=1-turn;
    update();
  }
  function draw(){
    if(hands[turn].some(legal))return;
    if(stock.length){
      hands[turn].push(stock.pop());status=turn?'Opponent draws.':'You draw.';
    }else{
      passed++;
      if(passed===2){
        done=true;const [a,b]=hands.map(value);
        status=(a===b?'Draw.':a<b?'You win.':'Opponent wins.')+' Hand values '+a+' and '+b+'.';
      }else{turn=1-turn;status='Stock empty. Turn passes.';}
    }
    update();
  }
  function update(){
    render();if(turn&&!done)timer=setTimeout(()=>{
      const hand=hands[1],i=hand.findIndex(legal);
      if(i<0){draw();return;}
      const suit=range(4).sort((a,b)=>hand.filter(c=>c.s===b).length-hand.filter(c=>c.s===a).length)[0];
      play(i,hand[i].r===8?suit:undefined);
    },440);
  }
  function render(){
    const controls=choosing>=0?suits.map((mark,i)=>button('Name '+mark,()=>play(choosing,i))):
      [button(stock.length?'Draw · '+stock.length+' left':'Pass',draw,done||!!turn||hands[0].some(legal))];
    const felt=frame(target,status,controls);
    felt.append(section('Opponent',node('div',hands[1].length+' cards')));
    cardArea(felt,'Discard · Active suit '+suits[suit],[discard]);
    cardArea(felt,'Your hand',hands[0],!turn&&!done&&choosing<0?i=>{if(legal(hands[0][i]))play(i);}:null);
  }
  render();return ()=>clearTimeout(timer);
}
function goFish(target){
  const stock=deck(),hands=[stock.splice(-7),stock.splice(-7)],books=[[],[]];
  let turn=0,done=false,status='Choose a rank from your hand.',timer=null,asked=null;
  function collect(i){
    for(let r=1;r<=13;r++)if(hands[i].filter(c=>c.r===r).length===4){
      hands[i]=hands[i].filter(c=>c.r!==r);books[i].push(r);
      status+=' '+(i?'Opponent makes ':'You make ')+'a book of '+ranks[r]+'s.';
    }
  }
  function check(){
    if(!hands[turn].length&&stock.length){hands[turn].push(stock.pop());collect(turn);}
    if(books[0].length+books[1].length===13||(!stock.length&&(!hands[0].length||!hands[1].length))){
      done=true;
      status=books[0].length===books[1].length?'Draw.':books[0].length>books[1].length?'You win.':'Opponent wins.';
    }
  }
  function ask(rank){
    if(!hands[turn].some(c=>c.r===rank))return;
    const requester=turn, other=1-turn;
    const given=hands[other].filter(c=>c.r===rank);
    status=(requester?'Opponent asks ':'You ask ')+'for '+ranks[rank]+'s. ';
    if(given.length){
      hands[requester].push(...given);hands[other]=hands[other].filter(c=>c.r!==rank);
      status+=given.length+' handed over.';
    }else if(stock.length){
      const caught=stock.pop();hands[requester].push(caught);
      status+='Go fish. ';
      if(caught.r!==rank)turn=other;
      else status+='The requested rank was drawn.';
    }else {status+='The pond is empty.';turn=other;}
    if(requester===0)asked=rank;
    collect(requester);check();update();
  }
  function update(){
    render();
    if(turn&&!done)timer=setTimeout(()=>{
      const ranksHeld=[...new Set(hands[1].map(c=>c.r))];
      ask(ranksHeld.includes(asked)?asked:ranksHeld[Math.floor(Math.random()*ranksHeld.length)]);
    },550);
  }
  function render(){
    const options=!turn&&!done?[...new Set(hands[0].map(c=>c.r))].sort((a,b)=>a-b).map(rank=>button('Ask for '+ranks[rank]+'s',()=>ask(rank))):[];
    const felt=frame(target,status+' · Pond '+stock.length,options);
    felt.append(section('Opponent',node('div',hands[1].length+' cards · '+books[1].length+' books')));
    cardArea(felt,'Your hand · '+books[0].length+' books',hands[0].slice().sort((a,b)=>a.r-b.r));
  }
  collect(0);collect(1);check();update();
  return ()=>clearTimeout(timer);
}
function oldMaid(target){
  const stock=deck();
  stock.splice(stock.findIndex(c=>c.r===12&&c.s===0),1);
  const hands=[stock.splice(0,26),stock];
  let turn=0,finished=false,message='Draw a card from the opponent.',timer=null;
  function discardPairs(i){
    const hand=hands[i];
    for(let rank=1;rank<=13;rank++){
      let matching=hand.filter(c=>c.r===rank);
      while(matching.length>=2){
        for(const card of matching.splice(0,2))hand.splice(hand.indexOf(card),1);
      }
    }
  }
  function draw(i){
    const other=1-turn,card=hands[other].splice(i,1)[0];
    hands[turn].push(card);discardPairs(turn);shuffle(hands[turn]);
    message=turn?'Opponent draws a card.':'You drew '+ranks[card.r]+suits[card.s]+'.';
    if(!hands[0].length||!hands[1].length){
      finished=true;message=hands[0].length?'You are left holding the old maid.':'You win. Opponent holds the old maid.';
    }
    turn=other;update();
  }
  function update(){
    render();
    if(turn&&!finished)timer=setTimeout(()=>draw(Math.floor(Math.random()*hands[0].length)),700);
  }
  function render(){
    const felt=frame(target,message);
    const row=node('div','','cards');
    hands[1].forEach((card,i)=>row.append(cardView(card,!turn&&!finished?()=>draw(i):null,{face:finished})));
    felt.append(section('Opponent · '+hands[1].length+' cards',row));
    cardArea(felt,'Your hand',hands[0]);
  }
  discardPairs(0);discardPairs(1);render();
  return ()=>clearTimeout(timer);
}
function concentration(target){
  const grid=deck().map((card,i)=>({card,i,found:false}));
  const memory=new Map(),score=[0,0];
  let turn=0,flipped=[],timer=null,waiting=false;
  const matches=(a,b)=>a.card.r===b.card.r;
  function flip(entry){
    if(waiting||entry.found||flipped.includes(entry))return;
    flipped.push(entry);memory.set(entry.i,entry);
    if(flipped.length===2){
      const [a,b]=flipped;
      waiting=true;render();
      timer=setTimeout(()=>{
        if(matches(a,b)){a.found=b.found=true;score[turn]++;}
        else turn=1-turn;
        flipped=[];waiting=false;update();
      },650);
    }else update();
  }
  function bot(){
    const unseen=grid.filter(entry=>!entry.found&&!flipped.includes(entry));
    const known=[...memory.values()].filter(entry=>unseen.includes(entry));
    const random=()=>unseen[Math.floor(Math.random()*unseen.length)];
    let next;
    if(flipped.length)next=known.find(entry=>matches(entry,flipped[0]));
    else next=known.find(a=>known.some(b=>b!==a&&matches(a,b)));
    if(unseen.length)flip(next||random());
  }
  function update(){render();if(turn&&sum(score)<26)timer=setTimeout(bot,600);}
  function render(){
    const done=sum(score)===26;
    const message=done?(score[0]===score[1]?'Draw.':score[0]>score[1]?'You win.':'Opponent wins.'):(turn?'Opponent’s turn':'Your turn');
    const felt=frame(target,message+' · You '+score[0]+' / Opponent '+score[1]);
    const board=node('div','','grid');board.style.setProperty('--cols',6);
    grid.forEach(entry=>{
      const open=flipped.includes(entry)||entry.found;
      const el=cardView(entry.card,!done&&!turn&&!open&&!waiting?()=>flip(entry):null,{face:open});
      if(entry.found)el.classList.add('dim');board.append(el);
    });
    felt.append(board);
  }
  render();return ()=>clearTimeout(timer);
}
function trickTable(target,mode){
  const hearts=mode==='hearts';
  const names=['You','Morgan','Reyes','Vega'];
  const rank=c=>c.r===1?14:c.r;
  const value=c=>c.s===1?1:c.s===0&&c.r===12?13:0;
  const scores=[0,0,0,0],bags=[0,0];
  let round=0,hands,trick,previous,won,bids,turn,phase,broken,trickNumber,selected,status,timer=null;
  function newRound(){
    const stock=deck();
    hands=range(4).map(()=>stock.splice(-13).sort((a,b)=>a.s-b.s||rank(a)-rank(b)));
    trick=[];previous=[];won=range(4).map(()=>[]);bids=range(4).map(()=>null);
    selected=new Set();broken=false;trickNumber=0;round++;
    if(hearts){
      phase=(round-1)%4===3?'play':'pass';
      status=phase==='pass'?'Select three cards to pass '+['left','right','across'][(round-1)%4]+'.':'Hold round · keep your cards.';
      if(phase==='play')turn=firstHeartLead();
    }else{
      phase='bid';turn=round%4;status='Bid how many tricks you expect to take.';
    }
    update();
  }
  function firstHeartLead(){return hands.findIndex(hand=>hand.some(c=>c.s===2&&c.r===2));}
  function pass(){
    if(selected.size!==3)return;
    const offset=[1,3,2][(round-1)%4];
    const outgoing=hands.map((hand,i)=>i===0?[...selected]:hand.slice().sort((a,b)=>(rank(b)+value(b))-(rank(a)+value(a))).slice(0,3));
    hands=hands.map((hand,i)=>hand.filter(c=>!outgoing[i].includes(c)).concat(outgoing[(i-offset+4)%4]).sort((a,b)=>a.s-b.s||rank(a)-rank(b)));
    selected.clear();turn=firstHeartLead();phase='play';status='The 2♣ opens the first trick.';update();
  }
  function bid(amount){
    bids[turn]=amount;
    if(bids.every(b=>b!==null)){phase='play';turn=round%4;status='Bidding closed. Play the first trick.';}
    else turn=(turn+1)%4;
    update();
  }
  function options(hand){
    if(!trick.length){
      if(hearts && trickNumber===0)return hand.filter(c=>c.s===2&&c.r===2);
      const legal=hand.filter(c=>c.s!==(hearts?1:0));
      return !broken&&legal.length?legal:hand;
    }
    const suited=hand.filter(c=>c.s===trick[0].card.s);
    if(suited.length)return suited;
    if(hearts&&trickNumber===0){
      const safe=hand.filter(c=>!value(c));
      if(safe.length)return safe;
    }
    return hand;
  }
  function better(a,b,led){
    if(a.s===b.s)return rank(a)>rank(b);
    if(!hearts&&(a.s===0||b.s===0))return a.s===0;
    return a.s===led;
  }
  function bestPlay(pile){
    return pile.reduce((best,entry)=>better(entry.card,best.card,pile[0].card.s)?entry:best);
  }
  function play(card){
    if(!card || !options(hands[turn]).includes(card))return;
    const hand=hands[turn];hand.splice(hand.indexOf(card),1);
    trick.push({card,seat:turn});if(card.s===(hearts?1:0))broken=true;
    if(trick.length===4){
      const winner=bestPlay(trick).seat;
      won[winner].push(trick.map(entry=>entry.card));previous=trick;trick=[];
      turn=winner;trickNumber++;status=names[winner]+' wins trick '+trickNumber+'.';
      if(trickNumber===13){scoreRound();render();return;}
      phase='review';render();
      timer=setTimeout(()=>{phase='play';update();},950);return;
    }
    turn=(turn+1)%4;update();
  }
  function scoreRound(){
    let complete=false;
    if(hearts){
      const points=won.map(pile=>sum(pile.flat().map(value)));
      const moon=points.indexOf(26);
      points.forEach((p,i)=>scores[i]+=moon<0?p:i===moon?0:26);
      status=moon<0?'Hand points · '+points.join(' / '):names[moon]+' shoots the moon. Everyone else takes 26.';
      complete=scores.some(s=>s>=100);
      if(complete){
        const low=Math.min(...scores);
        status+=' · '+names.filter((_,i)=>scores[i]===low).join(' and ')+' win.';
      }
    }else{
      const gains=[0,0];
      for(let i=0;i<2;i++){
        const pair=[i,i+2],contract=sum(pair.map(j=>bids[j]));
        const tricks=sum(pair.filter(j=>bids[j]>0).map(j=>won[j].length));
        const nil=sum(pair.filter(j=>bids[j]===0).map(j=>won[j].length===0?100:-100));
        const nilBags=sum(pair.filter(j=>bids[j]===0).map(j=>won[j].length));
        const over=tricks>=contract?tricks-contract:0;
        const newBags=over+nilBags;
        gains[i]=(tricks>=contract?10*contract+over:-10*contract)+nil+nilBags;
        bags[i]+=newBags;
        gains[i]-=100*Math.floor(bags[i]/10);bags[i]%=10;scores[i]+=gains[i];
      }
      status='Hand score · Your team '+gains[0]+' / Opponents '+gains[1]+'.';
      complete=Math.max(scores[0],scores[1])>=500&&scores[0]!==scores[1];
      if(complete)status+=scores[0]>scores[1]?' You and Reyes win.':'Morgan and Vega win.';
    }
    phase=complete?'over':'between';
  }
  function bot(){
    const hand=hands[turn];
    if(phase==='bid'){
      const estimate=sum(hand.map(c=>c.s===0?(rank(c)>=11?.9:.42):rank(c)>=13?.62:0));
      bid(Math.min(13,Math.max(1,Math.round(estimate))));return;
    }
    const available=options(hand).slice().sort((a,b)=>rank(a)-rank(b));
    if(hearts){
      if(trick.length){
        const best=bestPlay(trick).card;
        const unable=available.filter(c=>!better(c,best,trick[0].card.s));
        if(unable.length){
          const discard=unable.sort((a,b)=>value(b)-value(a)||rank(b)-rank(a))[0];
          play(discard);return;
        }
      }
      play(available[0]);return;
    }
    const best=trick.length?bestPlay(trick):null;
    if(best&&best.seat%2!==turn%2){
      const winner=available.find(c=>better(c,best.card,trick[0].card.s));
      if(winner){play(winner);return;}
    }
    play(!best?available.at(-1):available[0]);
  }
  function update(){
    render();
    if(turn!==0&&(phase==='bid'||phase==='play'))timer=setTimeout(bot,485);
  }
  function render(){
    const actions=[];
    if(phase==='pass')actions.push(button('Pass '+selected.size+' / 3',pass,selected.size!==3));
    if(phase==='bid'&&turn===0){
      const input=node('select');
      input.setAttribute('aria-label','Tricks to bid');
      range(14).forEach(n=>{const item=node('option',n===0?'Nil (0)':String(n));item.value=n;input.append(item);});
      input.value=3;actions.push(input,button('Place bid',()=>bid(Number(input.value))));
    }
    if(phase==='between')actions.push(button('Next hand',newRound));
    const who=phase==='play'||phase==='bid'?(turn===0?'Your turn':names[turn]+'’s turn'):'';
    const felt=frame(target,[who,status].filter(Boolean).join(' · '),actions);
    if(!hearts)felt.append(node('p','Your team '+scores[0]+' ('+bags[0]+' bags) · Opponents '+scores[1]+' ('+bags[1]+' bags)'));
    const scoreboard=node('div','','opps');
    names.forEach((name,i)=>scoreboard.append(node('div',name+(hearts?' · '+scores[i]+' pts':' · '+(bids[i]===null?'—':bids[i])+' bid · '+won[i].length+' taken') ,'')));
    felt.append(scoreboard);
    const shown=trick.length?trick:previous;
    const row=node('div','','piles');
    shown.forEach(({card,seat})=>row.append(pileView(names[seat],card)));
    felt.append(section(trick.length?'Current trick':previous.length?'Last trick':'Trick',row));
    const hand=node('div','','cards'),available=phase==='play'&&turn===0?options(hands[0]):[];
    hands[0].forEach(card=>{
      const action=phase==='pass'?()=>{if(selected.has(card))selected.delete(card);else if(selected.size<3)selected.add(card);render();}:available.includes(card)?()=>play(card):null;
      hand.append(cardView(card,action,{selected:selected.has(card),locked:phase==='play'&&turn===0&&!available.includes(card)}));
    });
    felt.append(section('Your hand',hand));
  }
  newRound();
  return ()=>clearTimeout(timer);
}
