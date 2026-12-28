import { sketch } from '../art/icons.js';
import { GIFTS,giftGuide } from '../gifts.js';

import { SOAP_COLORS } from '../data/soap-colors.js';

const progressTints={sky:'#8fd0f0',peach:'#f8b093',lavender:'#cdb2f0',lemon:'#f6d671',mint:'#90dab7'};
const tintByInk=new Map(SOAP_COLORS.map(({color,id})=>[color,progressTints[id]]));

export function tintProgress(dots,palette){
 // A Set keeps the first pour of each colour, even for repeated drops.
 const tones=[...new Set(palette)].map(ink=>tintByInk.get(ink)).filter(Boolean);
 if(!tones.length)tones.push('#f7b1bf');
 dots.forEach((dot,i)=>dot.style.setProperty('--collected',tones[i%tones.length]));
}

export function mountGifts(elements,book,world,blower,input,ads){
 const button=elements['gift-open'],dialog=elements['gift-room'];
 if(!button||!book)return;
 const abort=new AbortController();
 const listen=(el,fn)=>el.addEventListener('click',fn,{signal:abort.signal});
 const list=dialog.querySelector('div'),status=dialog.querySelector('p'),hint=elements['gift-hint'];
 const ad=elements['gift-ad'];
 let inspected=null,revision=0,timer;
 function schedule(){
  clearTimeout(timer);
  const now=book.now();
  const remaining=Object.values(book.data.until).map(end=>end-now).filter(ms=>ms>0);
  if(!remaining.length)return;
  // Align with the next displayed minute, including the instant the lease ends.
  timer=setTimeout(refresh,Math.min(...remaining.map(ms=>ms%60000||60000)));
 }
 function refresh(){
  if(abort.signal.aborted)return;
  schedule();
  if(!book.data.pending)book.welcomeDue=false;
  const available=book.data.pending-Number(!!book.welcomeDue);
  button.hidden=available<=0;
  button.textContent='선물이 도착했어요'+(available>1?' · '+available+'개':'');
  if(inspected)hint.textContent=giftGuide(book.rules);
  else hint.textContent=[world.appearance.shapeId,world.appearance.materialId].filter(id=>book.has(id)).map(id=>GIFTS[id]+' '+book.left(id)).join(' · ');
 }
 function equip(id){
  if(['heart','star','cat'].includes(id)){
   world.appearance.shapeId=id;

  }
  else {world.appearance.materialId=id;}
  inspected=null;revision++;ad.hidden=true;refresh();
 }
 function choose(){
  if(dialog.open)return;
  input.clear();list.replaceChildren();
  status.textContent='하나를 골라 '+book.rules.hours+'시간 써 보세요.';
  let available=0;
  for(const [id,name] of Object.entries(GIFTS)){
   const item=document.createElement('button');
   item.disabled=book.has(id);item.textContent=name+(item.disabled?' · '+book.left(id):'');
   const icon=document.createElement('span');
   icon.innerHTML=sketch(id);item.append(icon);
   if(!item.disabled)available++;
   item.onclick=()=>book.run(()=>{
    if(abort.signal.aborted||!dialog.open)return;
    if(!book.grant(id)){status.textContent='선물을 저장하지 못했어요. 다시 시도해 주세요.';return;}
    equip(id);dialog.close();elements.canvas.focus();
   });
   list.append(item);
  }
  if(!available)status.textContent='모두 쓰고 있어요. 선물은 간직해 둘게요.';
  dialog.showModal();
 }
 listen(button,choose);listen(dialog.querySelector('[data-close]'),()=>dialog.close());
 const meter=elements['gift-progress'];
 const dots=[];
 if(meter){
  meter.title=giftGuide(book.rules);
  for(let i=0;i<book.rules.meterGoal;i++){
   const dot=document.createElement('i');meter.append(dot);dots.push(dot);
  }
 }
 let day,amount=-1,lastPalette=null;
 function syncProgress(){
  if(!meter)return;
  const single=blower.mode==='single';
  if(meter.hidden===single)meter.hidden=!single;
  if(!single)return;
  const d=book.daily();
  // Bottle selection replaces world.palette. Recolour without replaying the fill animation.
  if(lastPalette!==world.palette||amount<0){
   tintProgress(dots,world.palette);
   lastPalette=world.palette;
  }
  if(day===d.day&&amount===d.progress)return;
  day=d.day;amount=d.progress;
  meter.setAttribute('aria-label','오늘 모은 방울 '+amount+' / '+book.rules.meterGoal+' · '+meter.title);
  dots.forEach((dot,i)=>dot.classList.toggle('filled',i<amount));
 }
 blower.canCollect=()=>{book.reload();return book.daily().meter<book.rules.meterLimit;};
 blower.onMeter=(cm,fresh,dream)=>{
  const attempt=blower.assist?.attempts;
  return book.run(()=>{
   const counted=book.earn(cm);
   if(abort.signal.aborted)return;
   syncProgress();refresh();
   if(dream||blower.assist?.attempts!==attempt)return;
   if(!counted){
    if(blower.noticeText==='1m 돌파! 지금 놓으면 모여요')blower.announce('1m 돌파!');
    return;
   }
   const d=book.daily(),score=d.progress+'/'+book.rules.meterGoal;
   blower.announce?.(d.meter?'선물이 도착했어요!':
    (fresh?'새 기록! · 모은 방울 ':'방울 하나 모았어요 · ')+score);
  });
 };
 function reconcile(){
  book.reload();
  if(book.daily().meter&&blower.noticeText==='1m 돌파! 지금 놓으면 모여요')blower.noticeText='1m 돌파!';
  syncProgress();refresh();
 }
 globalThis.window?.addEventListener?.('storage',event=>{
  if(!event.key||event.key===book.rules.key)reconcile();
 },{signal:abort.signal});
 listen(ad,async()=>{const id=inspected;ad.hidden=true;if(await ads.show(id))equip(id);else refresh();});
 ad.hidden=true;
 refresh();
 for(const event of ['pageshow','focus'])globalThis.window?.addEventListener?.(event,reconcile,{signal:abort.signal});
 globalThis.document?.addEventListener?.('visibilitychange',reconcile,{signal:abort.signal});
 return {
  select(id){
   const token=++revision;ad.hidden=true;inspected=null;
   if(id==='play')world.appearance.materialId='basic';
   else if(book.has(id))world.appearance.materialId=id;
   else if(Object.hasOwn(GIFTS,id)){
    inspected=id;
    if(ads?.provider)ads.prepare(id).then(ok=>{if(token===revision)ad.hidden=!ok;});
   }
   refresh();
  },
  refresh,syncProgress,choose,
  dispose(){meter?.replaceChildren();ad.hidden=true;clearTimeout(timer);revision++;abort.abort();blower.canCollect=blower.onMeter=null;if(dialog.open)dialog.close();list.replaceChildren();book.endWalk();}
 };
}
