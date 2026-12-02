'use strict';
function solitaire(id,target){
  if(['golf','tri','pyramid','aces','accordion','monte'].includes(id)) matchingSolitaire(id,target);
  else buildingSolitaire(id,target);
}
function pileView(label,card,action,options){
  const pile=node('div','','pile');
  pile.append(node('span',label,'pile-label'),cardView(card,action,options));return pile;
}
function buildingSolitaire(id,target){
  const spider=id.startsWith('spider'), scorpion=id==='scorpion', runs=spider||scorpion;
  const klondike=id.startsWith('klondike'), yukon=id==='yukon'||id==='russian';
  const cellsGame=['freecell','eightoff','baker','seahaven'].includes(id);
  const sameSuit=['russian','scorpion','forty','eightoff','baker','seahaven'].includes(id);
  const kingsOnly=klondike||yukon||scorpion||id==='eightoff'||id==='seahaven';
  const forty=id==='forty', spiderette=id==='spiderette';
  const oneAtTime=forty||cellsGame;
  const columns=forty||id==='seahaven'||(spider&&!spiderette)?10:cellsGame?8:7;
  const count=forty||(spider&&!spiderette)?104:52;
  const stock=deck(count/52), waste=[], cols=range(columns).map(()=>[]);
  if(id==='spider1')stock.forEach(c=>c.s=0);
  if(id==='spider2')stock.forEach(c=>c.s=c.s%2);
  const piles=range(forty?8:4).map(()=>[]);
  const cells=cellsGame?range(id==='eightoff'?8:4).map(()=>null):[];
  cols.forEach((col,i)=>{
    const cards=forty?4:id==='seahaven'?5:id==='eightoff'?6:cellsGame?(i<4?7:6):
      scorpion?7:spider&&!spiderette?(i<4?6:5):yukon?(i?i+5:1):i+1;
    const down=forty||cellsGame?0:scorpion?(i<4?3:0):spider&&!spiderette?cards-1:i;
    for(let j=0;j<cards;j++)col.push({card:stock.pop(),face:j>=down});
  });
  const prefill=id==='eightoff'?4:id==='seahaven'?2:0;
  for(let i=0;i<prefill;i++)cells[i]=stock.pop();
  let selected=null, completed=0,status='Select a card, then its destination.';
  const takeFrom=(type,index,depth=0)=>({type,index,depth});
  function sourceCards(source){
    if(source.type==='col')return cols[source.index].slice(source.depth).map(entry=>entry.card);
    if(source.type==='cell')return [cells[source.index]];
    if(source.type==='base')return [top(piles[source.index])];
    return [top(waste)];
  }
  function ordered(cards){
    return cards.every((card,i)=>i===0 || (cards[i-1].r===card.r+1 &&
      (spider||sameSuit?card.s===cards[i-1].s:red(card)!==red(cards[i-1]))));
  }
  function selectable(source){
    const card=sourceCards(source)[0];
    if(!card)return false;
    if(source.type==='base')return klondike;
    if(source.type!=='col')return true;
    const entries=cols[source.index].slice(source.depth);
    return entries[0]?.face && (yukon||scorpion||(oneAtTime?entries.length===1:ordered(entries.map(entry=>entry.card))));
  }
  function canMove(from,to){
    if(from.type===to.type && from.index===to.index)return false;
    const cards=sourceCards(from), card=cards[0];
    if(to.type==='col'){
      const below=top(cols[to.index])?.card;
      if(!below)return !kingsOnly || card.r===13;
      return below.r===card.r+1 && (spider || (sameSuit?below.s===card.s:red(below)!==red(card)));
    }
    if(to.type==='cell')return cards.length===1 && !cells[to.index];
    if(to.type==='base'){
      const stack=piles[to.index];
      return cards.length===1 && card.s===to.index%4 && card.r===stack.length+1;
    }
    return false;
  }
  function reveal(col){const card=top(col);if(card)card.face=true;}
  function scoreRuns(){
    if(!runs)return;
    for(const col of cols){
      while(col.length>=13){
        const last=col.slice(-13);
        if(last[0].card.r!==13 || !last.every(entry=>entry.face) || !ordered(last.map(entry=>entry.card)))break;
        col.splice(-13);completed++;reveal(col);
      }
    }
  }
  function move(from,to){
    const cards=sourceCards(from);
    if(from.type==='col'){cols[from.index].splice(from.depth);reveal(cols[from.index]);}
    else if(from.type==='cell')cells[from.index]=null;
    else if(from.type==='base')piles[from.index].pop();
    else waste.pop();
    if(to.type==='col')cols[to.index].push(...cards.map(card=>({card,face:true})));
    else if(to.type==='cell')cells[to.index]=cards[0];
    else piles[to.index].push(cards[0]);
    scoreRuns();selected=null;status='';render();
  }
  function choose(destination){
    if(selected && canMove(selected,destination)){move(selected,destination);return;}
    const same=selected && selected.type===destination.type&&selected.index===destination.index&&selected.depth===destination.depth;
    selected=!same && selectable(destination)?destination:null;
    status=selected?'Choose a destination.':same?'':'That move is unavailable.';
    render();
  }
  function draw(){
    if(runs){
      if(spider && cols.some(col=>!col.length)){status='Fill every empty column before dealing.';render();return;}
      const deal=Math.min(stock.length,scorpion?3:columns);
      for(let i=0;i<deal;i++)cols[i].push({card:stock.pop(),face:true});
      scoreRuns();
    }else if(stock.length){
      const deal=Math.min(stock.length,id==='klondike3'?3:1);
      for(let i=0;i<deal;i++)waste.push(stock.pop());
    }else if(klondike)stock.push(...waste.splice(0).reverse());
    selected=null;status='';render();
  }
  function autoFoundation(){
    if(!selected)return;
    const base=piles.findIndex((_,i)=>canMove(selected,takeFrom('base',i)));
    if(base>=0)move(selected,takeFrom('base',base));
    else{status='That card cannot go to a foundation yet.';render();}
  }
  function render(){
    const progress=runs?completed*13:sum(piles.map(p=>p.length));
    const won=progress===count;
    const actions=[];
    if(stock.length||(klondike&&waste.length))actions.push(button(stock.length?'Deal stock ('+stock.length+')':'Recycle waste',draw,won));
    if(!runs)actions.push(button('Send selection to foundation',autoFoundation,!selected||won));
    const felt=frame(target,won?'You cleared the deal.':(runs?completed+' runs completed':progress+' / '+count+' on foundations')+(status?' · '+status:''),actions);
    const row=node('div','','piles');
    const isSelected=(type,index,depth=0)=>selected?.type===type&&selected.index===index&&selected.depth===depth;
    if(klondike||forty)row.append(pileView('Waste',top(waste),()=>choose(takeFrom('waste',0)),{selected:isSelected('waste',0)}));
    cells.forEach((card,i)=>row.append(pileView('Cell '+(i+1),card,()=>choose(takeFrom('cell',i)),{selected:isSelected('cell',i)})));
    if(!runs)piles.forEach((pile,i)=>row.append(pileView('Base '+suits[i%4],top(pile),()=>choose(takeFrom('base',i)),{selected:isSelected('base',i),label:suits[i%4]})));
    if(row.childNodes.length)felt.append(row);
    const table=node('div','','tableau');table.style.setProperty('--cols',columns);
    cols.forEach((col,i)=>{
      const column=node('div','','column');
      if(!col.length)column.append(cardView(null,()=>choose(takeFrom('col',i)),{label:'+'}));
      col.forEach((entry,j)=>column.append(cardView(entry.card,entry.face?()=>choose(takeFrom('col',i,j)):null,{face:entry.face,selected:isSelected('col',i,j)})));
      table.append(column);
    });
    felt.append(table);
  }
  render();
}
function matchingSolitaire(id,target){
  const stock=deck(), waste=[], columns=[], rows=[];
  let selected=null,message='',removed=0;
  if(id==='golf')for(let i=0;i<7;i++)columns.push(stock.splice(-5));
  if(id==='tri'){
    for(let i=0;i<3;i++)rows.push(stock.splice(-(3*(i+1))));
    rows.push(stock.splice(-10));
  }
  if(id==='pyramid')for(let i=1;i<=7;i++)rows.push(stock.splice(-i));
  if(id==='aces')for(let i=0;i<4;i++)columns.push([stock.pop()]);
  if(id==='accordion')columns.push(...stock.splice(0).map(card=>[card]));
  if(id==='monte')rows.push(stock.splice(-25));
  if(id==='golf'||id==='tri')waste.push(stock.pop());
  const rankHigh=c=>c.r===1?14:c.r;
  const counts={golf:35,tri:28,pyramid:28,aces:48,accordion:51,monte:52};
  function visible(row,i){
    const below=rows[row+1];
    if(!below)return true;
    const start=id==='tri'&&row<2?Math.floor(i/(row+1))*(row+2)+i%(row+1):i;
    return !below[start] && !below[start+1];
  }
  function nextStock(){
    if(id==='aces')for(let i=0;i<4&&stock.length;i++)columns[i].push(stock.pop());
    else if(id==='monte'){
      rows[0]=rows[0].filter(Boolean);
      while(rows[0].length<25&&stock.length)rows[0].push(stock.pop());
    }else if(stock.length)waste.push(stock.pop());
    selected=null;message='';render();
  }
  function adjacent(card){
    const prior=top(waste);
    if(!prior || (id==='golf'&&prior.r===13))return false;
    const diff=Math.abs(prior.r-card.r);
    return diff===1 || (id==='tri'&&diff===12);
  }
  function pickGolf(i){const card=top(columns[i]);if(!card||!adjacent(card))message='Choose an exposed consecutive rank.';else{waste.push(columns[i].pop());removed++;message='';}render();}
  function pickTri(r,i){const card=rows[r][i];if(!visible(r,i)||!adjacent(card))message='Choose an exposed consecutive rank.';else{waste.push(card);rows[r][i]=null;removed++;message='';}render();}
  function pyramidCard(ref){return ref.kind==='waste'?top(waste):rows[ref.r][ref.i];}
  function removePyramid(ref){
    if(ref.kind==='waste')waste.pop();
    else{rows[ref.r][ref.i]=null;removed++;}
  }
  function pickPyramid(ref){
    const card=pyramidCard(ref);
    if(!card)return;
    if(card.r===13){removePyramid(ref);selected=null;message='';}
    else if(selected&&card===pyramidCard(selected)){selected=null;message='';}
    else if(selected&&pyramidCard(selected).r+card.r===13){removePyramid(selected);removePyramid(ref);selected=null;message='';}
    else{selected=ref;message='Select a second card that makes 13.';}
    render();
  }
  function discardable(i){
    const card=top(columns[i]);
    return !!card && columns.some(col=>top(col)?.s===card.s&&rankHigh(top(col))>rankHigh(card));
  }
  function discardAceColumn(){
    if(selected===null||!discardable(selected))return;
    columns[selected].pop();removed++;selected=null;message='';render();
  }
  function pickAces(i){
    const card=top(columns[i]);
    if(!card&&selected!==null){columns[i].push(columns[selected].pop());selected=null;message='';}
    else if(card){selected=selected===i?null:i;message=selected===null?'':'Move to an empty column or discard if eligible.';}
    render();
  }
  function pickAccordion(i){
    if(selected===null || selected===i){selected=selected===i?null:i;message='Choose a matching pile one or three spaces to the left.';}
    else{
      const source=top(columns[selected]),dest=top(columns[i]),gap=selected-i;
      if((gap===1||gap===3)&&(source.r===dest.r||source.s===dest.s)){
        columns[i].push(...columns[selected]);columns.splice(selected,1);removed++;selected=null;message='';
      }else{selected=i;message='Select a pile one or three positions to its left.';}
    }
    render();
  }
  function pickMonte(i){
    if(!rows[0][i])return;
    if(selected===i)selected=null;
    else if(selected!==null && rows[0][selected].r===rows[0][i].r &&
      Math.abs(selected%5-i%5)<=1 && Math.abs(Math.floor(selected/5)-Math.floor(i/5))<=1){
      rows[0][selected]=rows[0][i]=null;removed+=2;selected=null;
    }else selected=i;
    render();
  }
  function render(){
    const remaining=counts[id]-removed;
    const won=remaining===0 && (id!=='aces'||stock.length===0);
    const actions=[];
    if(['golf','tri','aces','pyramid'].includes(id))actions.push(button('Deal stock ('+stock.length+')',nextStock,!stock.length||won));
    if(id==='aces')actions.push(button('Discard selected card',discardAceColumn,won||selected===null||!discardable(selected)));
    if(id==='monte')actions.push(button('Compact and refill · '+stock.length+' in stock',nextStock,won||!rows[0].some(c=>!c)));
    const felt=frame(target,won?'You cleared the deal.':removed+' removed'+(message?' · '+message:''),actions);
    if(['golf','tri','pyramid'].includes(id)){
      const bar=node('div','','piles');
      const ref={kind:'waste'};
      bar.append(pileView('Waste',top(waste),id==='pyramid'?()=>pickPyramid(ref):null,{selected:selected?.kind==='waste'}));
      felt.append(bar);
    }
    if(id==='golf'||id==='aces'){
      const table=node('div','','tableau');table.style.setProperty('--cols',columns.length);
      columns.forEach((col,i)=>{
        const div=node('div','','column'),action=id==='golf'?()=>pickGolf(i):()=>pickAces(i);
        if(!col.length)div.append(cardView(null,id==='aces'?action:null));
        (id==='aces'?col.slice(-1):col).forEach((card,j,shown)=>div.append(cardView(card,j===shown.length-1?action:null,{selected:id==='aces'&&selected===i})));
        table.append(div);
      });
      felt.append(table);
    }
    if(id==='tri'||id==='pyramid'){
      const table=node('div','','pyramid');
      rows.forEach((row,r)=>{
        const line=node('div','','cards');
        row.forEach((card,i)=>{
          const exposed=visible(r,i),ref={kind:'table',r,i};
          const action=card&&exposed?(id==='tri'?()=>pickTri(r,i):()=>pickPyramid(ref)):null;
          const isSelected=selected?.kind==='table'&&selected.r===r&&selected.i===i;
          const view=cardView(card,action,{face:id==='pyramid'||exposed,locked:!exposed,selected:isSelected});
          if(!card)view.style.visibility='hidden';
          line.append(view);
        });
        table.append(line);
      });
      felt.append(table);
    }
    if(id==='accordion'||id==='monte'){
      const table=node('div','','grid');table.style.setProperty('--cols',id==='monte'?5:7);
      if(id==='monte')range(25).forEach(i=>table.append(cardView(rows[0][i],rows[0][i]?()=>pickMonte(i):null,{selected:selected===i})));
      else columns.forEach((col,i)=>table.append(cardView(top(col),()=>pickAccordion(i),{selected:selected===i})));
      felt.append(table);
    }
  }
  render();
}
