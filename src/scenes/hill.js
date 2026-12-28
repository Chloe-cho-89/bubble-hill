import { walkClock } from '../gifts.js';
import { nearby } from '../world/math.js';
import { advanceChallang,newChallang } from '../art/friends.js';
import { colorInvitation } from '../core/first-walk.js';
import { mountGifts } from './gifts.js';
import { mountShapeSelect } from './shape-select.js';
import { applyCharacter } from '../core/state.js';
import { HillBlower, syncRecordDisplay } from '../bubbles/single.js';
import { photoSaveHint } from '../pwa.js';
import { HILL_EXIT,SINGLE } from '../config.js';
import { queueHoopBubbles } from '../bubbles/hoop-renderer.js';
import { createViewport } from '../core/viewport.js';
import { startLoop } from '../core/loop.js';
import { HillWorld } from '../world/hill-world.js';
import { HillRenderer } from '../world/renderer.js';
import { bindMovement } from '../input/movement.js';
import { mountEffectCard } from './walk-cards.js';
import { mountSoapCollection } from './soap-collection.js';

export function syncModeDescription(element,mode) {
 if(element)element.textContent=mode==='single'?'꾹 불고, 터지기 전에 놓아요':'방울로 하늘을 마음껏 채워 봐요';
}
// A photo always starts with a fresh world-only frame.
export function paintHillNotice(view,notice,portrait,time,reduced,invite){
 if(portrait||!notice||notice.hidden||!notice.textContent)return;
 const {ctx:c,width,height}=view;
 c.save();c.font='700 16px HillText,sans-serif';c.textAlign='center';c.textBaseline='middle';
 const fresh=notice.classList.contains('new-record');
 c.fillStyle='#503347';c.shadowColor='#fff8e8';
 c.shadowBlur=fresh&&!reduced?5+3*Math.sin(time*7.85):4;
 const y=invite&&!invite.hidden?invite.offsetTop+invite.offsetHeight+14:Math.min(145,Math.max(136,height*.32));
 c.strokeStyle='#fff8e8cb';c.lineWidth=3;c.lineJoin='round';
 c.strokeText(notice.textContent,width/2,y,width-24);
 c.fillText(notice.textContent,width/2,y,width-24);c.restore();
}

export function snapshotCanvas(source){
 if(!source.ownerDocument?.createElement)return source;
 const edge=Math.min(source.width,source.height);
 const pad=edge*.026,foot=edge*.102;
 const width=source.width+2*pad,height=source.height+pad+foot;
 const scale=Math.min(1,960/Math.max(width,height));
 const frame=source.ownerDocument.createElement('canvas');
 frame.width=Math.round(width*scale);frame.height=Math.round(height*scale);
 const c=frame.getContext('2d');
 c.scale(frame.width/width,frame.height/height);
 c.fillStyle='#fff8ea';c.fillRect(0,0,width,height);
 c.drawImage(source,pad,pad,source.width,source.height);
 const font=edge*.041,y=height-foot/2,x=width-pad;
 c.font=font+'px HillText,sans-serif';c.textAlign='right';c.textBaseline='middle';
 c.fillStyle='#503347';
 const title='언덕 위의 비눗방울';
 c.fillText(title,x,y);
 const center=x-c.measureText(title).width-font*.9;
 c.beginPath();c.arc(center,y,font*.56,0,2*Math.PI);
 c.fillStyle='#cce4f4';c.fill();c.strokeStyle='#cca8c2';c.lineWidth=font*.055;c.stroke();
 c.beginPath();c.arc(center-font*.19,y-font*.2,font*.16,0,2*Math.PI);
 c.fillStyle='white';c.fill();
 return frame;
}
export function mountHill(elements,art,selection=null,onExit=()=>{},audio=null,answer=null){
 const viewport=createViewport(elements.canvas),world=new HillWorld(),renderer=new HillRenderer(viewport,art);
 const book=selection?.gifts;
 book?.startWalk();
 if(selection)applyCharacter(world,selection);
 world.shapePreference=selection?.shapePreference;
 if(book?.has(selection.shapeId))world.appearance.shapeId=selection.shapeId;
 renderer.update(world,viewport.width,viewport.height);
 let storage=null;
 try{storage=window.localStorage;}catch{}
 const bubbles=new HillBlower(world,Math.random,storage);
 if(answer)bubbles.mode='stream';
 bubbles.onBreath = () => audio?.effect('breath');
 bubbles.onPop = () => audio?.effect('pop');
 if(elements.risk)elements.risk.value=SINGLE.defaultRisk;
 const changeRisk=()=>{bubbles.cancel();bubbles.median=SINGLE.presets[elements.risk.value]??SINGLE.presets[SINGLE.defaultRisk];elements.canvas.focus();};
 const syncMode=()=>{
  syncModeDescription(elements['mode-description'],bubbles.mode);
  for(const button of elements.mode?.querySelectorAll?.('[data-mode]')??[])button.setAttribute('aria-pressed',String(button.dataset.mode===bubbles.mode));
  syncRecordDisplay(elements.records,bubbles,elements['bubble-notice']);
 };
 const help=elements['walk-help'];
 let helpTimer;
 if(help){
  const key='bubble-hill.walk-help.v1';
  try{help.hidden=storage?.getItem(key)==='seen';storage?.setItem(key,'seen');}catch{}
  if(!help.hidden)helpTimer=setTimeout(()=>{help.hidden=true;},9000);
 }
 const changeMode=e=>{
  const next=e.target.closest('[data-mode]')?.dataset.mode;
  if(!next||next===bubbles.mode)return;
  bubbles.switchMode();syncMode();elements.canvas.focus();};
 elements.mode?.addEventListener('click',changeMode);
 elements.risk?.addEventListener('change',changeRisk);
 syncMode();
 const input=bindMovement(elements,world,renderer,viewport,bubbles);
 const gifts=mountGifts(elements,book,world,bubbles,input,selection?.giftAds);

 const effects=mountEffectCard(elements,world,book,gifts,input,selection?.giftAds);
 const soapDialog=elements['hill-soaps'];
 const soaps=mountSoapCollection({button:elements['browse-soaps'],dialog:soapDialog,storage,
  current:selection?{color:selection.soapColor,drops:selection.recipe,order:selection.order}:null,world,onOpen:()=>input.clear()});
 const browse=elements['browse-shapes'],dialog=elements['hill-shapes'];
 let fitting=null;
 function closeFitting(){
  fitting?.dispose();fitting=null;dialog.replaceChildren();
  browse.focus();
 }
 function openFitting(){
  if(dialog.open)return;
  input.clear();
  const form=document.getElementById('shape-room').cloneNode(true);
  form.removeAttribute('id');form.hidden=false;
  form.querySelector('h1').textContent='산책 중 틀 보기';
  form.querySelector('#shape-enter').textContent='동그라미 착용 · 산책 계속';
  const dismiss=document.createElement('button');
  dismiss.className='tool-x';dismiss.textContent='×';dismiss.setAttribute('aria-label','틀 보기 닫기');
  dismiss.onclick=()=>dialog.close();
  form.querySelector('#shape-enter').classList.add('walk-primary');
  dialog.append(dismiss,form);
  // Scope the reused fitting controls to this dialog, with unique document IDs.
  const heading=form.querySelector('h1');
  heading.id='hill-shape-title';form.setAttribute('aria-labelledby',heading.id);
  const fittingState={...selection,materialId:world.appearance.materialId,palette:world.palette,soapColor:world.appearance.baseColor,shapeId:world.appearance.shapeId};
  fitting=mountShapeSelect(form,fittingState,()=>{world.appearance.shapeId=fittingState.shapeId;gifts?.refresh();dialog.close();});
  for(const el of form.querySelectorAll('[id]'))if(el!==heading)el.id='hill-'+el.id;
  dialog.showModal();heading.focus();
 }
 browse?.addEventListener('click',openFitting);
 dialog?.addEventListener('close',closeFitting);
 const exitDialog=elements['exit-confirm'];
 let armed=true;
 const abortExit=new AbortController();
 function listenExit(el,event,fn){el?.addEventListener(event,fn,{signal:abortExit.signal});}
 listenExit(elements.records,'click',event=>{event.stopPropagation();bubbles.toggleChip();syncRecordDisplay(elements.records,bubbles,elements['bubble-notice']);});
 listenExit(window,'bubble-hill:before-update',()=>{bubbles.cancel();bubbles.save();});
 const soundDialog = elements['sound-settings'];
 const tell=elements['tell-room'];
 listenExit(elements['hill-send'],'click',()=>{
  if(tell.open)return;
  input.clear();
  const image=tell.querySelector('img');
  image.onload=()=>{image.hidden=false;};
  image.onerror=()=>{image.hidden=true;};
  image.src=image.dataset.src;
  tell.showModal();
 });
 listenExit(elements['tell-close'],'click',()=>tell.close());
 abortExit.signal.addEventListener('abort',()=>{if(tell?.open)tell.close();});
 const photo = elements['photo-room'];
 let photoURL, photoFile;
 if (photo) {
  const button = elements['camera-shot'];
  const image = photo.querySelector('img');
  const save = photo.querySelector('a');
  const share = photo.querySelector('#photo-share');
  const note = photo.querySelector('#photo-note');
  const progress=photo.querySelector('#photo-progress');
  let alarm;
  const done=()=>{clearTimeout(alarm);if(progress)progress.hidden=true;};
  const clearPhoto = () => {
   done();image.onload=image.onerror=null;
   if (photoURL) URL.revokeObjectURL(photoURL);
   photoURL = null; photoFile = null;
   image.removeAttribute('src'); save.removeAttribute('href');
  };
  listenExit(button,'click',()=>{
   if(photo.open)return;
   world.portrait=true;
   drawScene();
   photo.showModal();
   note.textContent='사진을 담고 있어요.';
   save.hidden=true;share.hidden=true;
   // Snapshot the displayed frame before releasing held walking/blowing input.
   const capture = ++photoSequence;
   const fail=()=>{
    if(capture!==photoSequence||!photo.open)return;
    photoSequence++;clearPhoto();share.hidden=save.hidden=true;
    note.textContent='사진을 담지 못했어요. 닫고 다시 시도해 주세요.';
   };
   if(progress)progress.hidden=false;
   alarm=setTimeout(fail,5000);
   image.onload=()=>{if(capture===photoSequence)done();};
   image.onerror=fail;
   try {
    snapshotCanvas(elements.canvas).toBlob(blob=>{
     if(capture !== photoSequence || !photo.open || abortExit.signal.aborted)return;
     if(!blob){fail();return;}
     const help=photoSaveHint(navigator);
     if(help){
      // Use the captured PNG itself, independent of WebView blob download support.
      const reader=new FileReader();
      reader.onload=()=>{
       if(capture!==photoSequence||!photo.open||abortExit.signal.aborted)return;
       image.src=reader.result;note.textContent=help;
      };
      reader.onerror=fail;
      reader.readAsDataURL(blob);
     }else{
      photoURL=URL.createObjectURL(blob);
      image.src=photoURL;save.href=photoURL;save.hidden=false;note.textContent='';
     }
     save.download='언덕-위의-비눗방울-'+Date.now()+'.png';
     if(typeof File==='function' && navigator.share && navigator.canShare){
      photoFile=new File([blob],save.download,{type:'image/png'});
      try{share.hidden=!navigator.canShare({files:[photoFile]});}catch{share.hidden=true;}
     }
    },'image/png');
   } catch {fail();}
   input.clear();
  });
  listenExit(share,'click',async()=>{
   try { await navigator.share({files:[photoFile],title:'언덕 위의 비눗방울'}); }
   catch(error){if(error.name!=='AbortError')note.textContent=photoSaveHint(navigator)||'사진을 저장한 뒤 공유해 주세요.';}
  });
  listenExit(photo.querySelector('#photo-close'),'click',()=>photo.close());
  listenExit(photo,'close',()=>{photoSequence++;clearPhoto();});
  abortExit.signal.addEventListener('abort',()=>{clearPhoto();if(photo.open)photo.close();});
 }
 let photoSequence=0;
 listenExit(elements['open-sound'], 'click', () => {
  input.clear();
  soundDialog.showModal();
 });
 function askExit(){
  if(!exitDialog||exitDialog.open)return;
  input.clear();exitDialog.showModal();elements['exit-no'].focus();
 }
 function stay(){armed=false;exitDialog.close();elements.canvas.focus();}
 listenExit(elements['ask-exit'],'click',askExit);
 listenExit(exitDialog?.querySelector?.('[data-dismiss]'),'click',stay);
 listenExit(elements['exit-no'],'click',stay);
 listenExit(exitDialog,'cancel',e=>{e.preventDefault();stay();});
 listenExit(elements['exit-yes'],'click',()=>{if(exitDialog.open){exitDialog.close();onExit();}});
 const invite=elements['mix-invite'];
 const offer=answer?colorInvitation():null;
 const present=elements['welcome-invite'];
 let mixing=false;
 function dismissWelcome(){
  if(!present||present.hidden)return;
  present.hidden=true;
  book.welcomeDue=false;
  gifts.refresh();
 }
 listenExit(elements['welcome-now'],'click',()=>{dismissWelcome();gifts.choose();});
 listenExit(elements['welcome-later'],'click',()=>{dismissWelcome();elements.canvas.focus();});
 if(offer){
  const respond=mix=>{
   if(invite.hidden)return;
   invite.hidden=true;
   mixing=mix;
   if(book)book.offerAfter=performance.now()+10000;
   answer(mix);
  };
  listenExit(elements['mix-now'],'click',()=>respond(true));
  listenExit(elements['mix-later'],'click',()=>respond(false));
  abortExit.signal.addEventListener('abort',()=>{invite.hidden=true;});
 }
 const zoomButton=elements['view-distance'];
 function labelDistance(){
  if(!zoomButton)return;
  const labels=['가까이','조금 멀리','멀리'];
  zoomButton.dataset.step=renderer.step;
  zoomButton.title=labels[(renderer.step+1)%3]+' 보기';
  zoomButton.setAttribute('aria-label',zoomButton.title+' · 지금 '+labels[renderer.step]);
 }
 labelDistance();
 listenExit(zoomButton,'click',()=>{renderer.cycleDistance(motion?.matches);labelDistance();});
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 world.challang=newChallang();
 const drawScene=()=>{
  renderer.draw(world,(r,m)=>queueHoopBubbles(r,bubbles,m));
  paintHillNotice(viewport,elements['bubble-notice'],world.portrait,bubbles.time,motion?.matches,present&&!present.hidden?present:invite);
 };
 const paused=()=>!!(selection?.giftAds?.busy||elements['gift-room']?.open||elements['effect-room']?.open||dialog?.open||soapDialog?.open||exitDialog?.open||soundDialog?.open||tell?.open||photo?.open);
 const clock=book?walkClock(book,()=>gifts?.refresh()):null;
 const syncClock=()=>clock?.(!document.hidden&&!paused(),true);
 if(clock){
  syncClock();
  listenExit(document,'visibilitychange',syncClock);
  listenExit(window,'pagehide',()=>clock(false,true));
  listenExit(window,'pageshow',syncClock);
  if(globalThis.MutationObserver){
   const observer=new MutationObserver(syncClock);
   for(const modal of document.querySelectorAll('dialog'))observer.observe(modal,{attributes:true,attributeFilter:['open']});
   abortExit.signal.addEventListener('abort',()=>observer.disconnect());
  }
 }
 const stop=startLoop(dt=>{
  world.portrait=paused();
  clock?.(!world.portrait);
  if(world.portrait){
   advanceChallang(world.challang,0,world,true,motion?.matches);
   return;
  }
  renderer.advanceDistance(dt,motion?.matches);input.update(dt);bubbles.update(dt);
  world.blowing=bubbles.active||bubbles.pending>0;
  advanceChallang(world.challang,dt,world,false,motion?.matches);
  const busy=input.busy||world.blowing||world.moving||renderer.elapsed<.6||bubbles.noticeUntil>bubbles.time;
  if(present&&!book?.welcomeDue)present.hidden=true;
  if(offer?.(bubbles.totalEmitted,busy||!!(present&&!present.hidden)))invite.hidden=false;
  if(present&&book?.welcomeDue&&!busy&&invite.hidden&&performance.now()>=(book.offerAfter??0)){
   present.hidden=false;
  }
  const sign=nearby(HILL_EXIT,world);
  const distance=Math.hypot(world.x-sign.x,world.z-sign.z);
  if(distance>HILL_EXIT.rearm)armed=true;
  if(armed&&distance<HILL_EXIT.enter){armed=false;askExit();}
 },()=>{
  syncRecordDisplay(elements.records,bubbles,elements['bubble-notice']);
  gifts?.syncProgress();drawScene();elements.blow?.classList.toggle('pressed',bubbles.active);});
 return {world,bubbles,dispose(){
  clock?.(false,true);
  if(present)present.hidden=true;
  if(book&&!mixing)book.welcomeDue=false;
  clearTimeout(helpTimer);abortExit.abort();gifts?.dispose();soaps.dispose();if(soundDialog?.open)soundDialog.close();if(exitDialog?.open)exitDialog.close();stop();browse?.removeEventListener('click',openFitting);dialog?.removeEventListener('close',closeFitting);fitting?.dispose();if(dialog?.open){dialog.close();dialog.replaceChildren();}effects?.dispose();elements.mode?.removeEventListener('click',changeMode);elements.risk?.removeEventListener('change',changeRisk);input.dispose();viewport.dispose()}};
}

