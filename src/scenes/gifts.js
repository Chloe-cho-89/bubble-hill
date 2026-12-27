import { sketch } from '../art/icons.js';
import { GIFTS,giftGuide } from '../gifts.js';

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
  button.hidden=!book.data.pending;
  button.textContent='선물이 도착했어요'+(book.data.pending>1?' · '+book.data.pending+'개':'');
  if(book.failed)hint.textContent='선물을 저장하지 못했어요. 기기 저장 공간을 확인해 주세요.';
  else if(inspected)hint.textContent=giftGuide(book.rules);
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
   item.onclick=()=>{
    if(!book.grant(id)){status.textContent='선물을 저장하지 못했어요. 다시 시도해 주세요.';return;}
    equip(id);dialog.close();elements.canvas.focus();
   };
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
 let day,amount=-1;
 function syncProgress(){
  if(!meter)return;
  const single=blower.mode==='single';
  if(meter.hidden===single)meter.hidden=!single;
  if(!single)return;
  const d=book.daily();
  if(day===d.day&&amount===d.progress)return;
  day=d.day;amount=d.progress;
  meter.setAttribute('aria-label','오늘 모은 방울 '+amount+' / '+book.rules.meterGoal+' · '+meter.title);
  dots.forEach((dot,i)=>dot.classList.toggle('filled',i<amount));
 }
 blower.onMeter=cm=>{book.earn(cm);syncProgress();refresh();};
 listen(ad,async()=>{const id=inspected;ad.hidden=true;if(await ads.show(id))equip(id);else refresh();});
 ad.hidden=true;
 refresh();
 for(const event of ['pageshow','focus'])globalThis.window?.addEventListener?.(event,refresh,{signal:abort.signal});
 globalThis.document?.addEventListener?.('visibilitychange',refresh,{signal:abort.signal});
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
  refresh,syncProgress,
  dispose(){meter?.replaceChildren();ad.hidden=true;clearTimeout(timer);revision++;abort.abort();blower.onMeter=null;if(dialog.open)dialog.close();list.replaceChildren();book.endWalk();}
 };
}
