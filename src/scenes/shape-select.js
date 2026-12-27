import { giftGuide } from '../gifts.js';
import { soapPalette } from '../data/soap-colors.js';
import { sketch } from '../art/icons.js';
import { pendant } from '../art/friends.js';
import { SHAPES,getShape,SHAPE_FEELS,shapePreference } from '../data/shapes.js';
import { drawFilm } from '../bubbles/film.js';
import { startLoop } from '../core/loop.js';

export function mountShapeSelect(root,state,onEnter){
 const canvas=root.querySelector('canvas'), c=canvas.getContext('2d');
 const choices=root.querySelector('#shape-choices'),status=root.querySelector('[role=status]');
 const feels=root.querySelector('.shape-feels');
 const preference=state.shapePreference??=shapePreference();
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function syncFeels(){
  if(!feels)return;
  feels.hidden=selected.id==='circle';
  for(const button of feels.children)button.setAttribute('aria-pressed',String(button.dataset.feel===preference.value));
 }
 if(feels)for(const [id,name] of Object.entries(SHAPE_FEELS)){
  const button=document.createElement('button');
  button.type='button';button.dataset.feel=id;button.textContent=name;
  button.onclick=()=>{preference.set(id);elapsed=0;syncFeels();draw();};
  feels.append(button);
 }
 const enter=root.querySelector('#shape-enter');
 const allowed=id=>state.gifts?.has(id)||getShape(id).free;
 const inks=state.palette??soapPalette(state.recipe,state.order);
 let selected=allowed(state.shapeId)?getShape(state.shapeId):SHAPES.circle,elapsed=0,closed=false;

 const ad=state.giftAds?.provider?document.createElement('button'):null;
 let revision=0;
 if(ad){
  ad.hidden=true;ad.textContent='광고 보고 하루 쓰기';status.after(ad);
  ad.onclick=async()=>{
   const id=selected.id;ad.hidden=true;
   if(await state.giftAds.show(id)&&!closed)choose(id);
  };
 }

 function choose(id){
  selected=getShape(id);elapsed=0;syncFeels();
  const token=++revision;
  if(ad){
   ad.hidden=true;
   if(!allowed(id))state.giftAds.prepare(id).then(ok=>{if(!closed&&token===revision)ad.hidden=!ok;});
  }
  if(allowed(id))state.shapeId=selected.id;
  enter.textContent=getShape(state.shapeId).name+(state.gifts?.inWalk?' 틀로 산책 계속':' 틀 걸고 언덕으로');
  for(const button of choices.children)button.setAttribute('aria-pressed',String(button.dataset.id===selected.id));
  draw();
  status.textContent=allowed(id)?selected.name+' 틀을 착용했어요. '+(state.gifts?.left(id)??''):selected.name+' 틀 미리보기 · '+giftGuide();

 }
 function click(e){const button=e.target.closest('button');if(button)choose(button.dataset.id);}
 for(const shape of Object.values(SHAPES)){
  const button=document.createElement('button');
  button.type='button';button.dataset.id=shape.id;
  button.textContent=shape.name;
  if(!allowed(shape.id)){
   button.innerHTML+=sketch('lock');
   button.setAttribute('aria-label',shape.name+' 미리보기');
  }
  choices.append(button);
 }
 function draw(){
  c.clearRect(0,0,600,220);
  c.save();c.translate(202,125);
  const joint=selected.id==='circle'?-60:selected.points[0][1]*60;
  c.strokeStyle='#e7b985df';c.lineWidth=2.8;c.beginPath();c.moveTo(-56,-125);
  const shoulder=(4*joint+125)/3;
  c.bezierCurveTo(-32,shoulder,32,shoulder,56,-125);
  c.stroke();
  pendant(c,selected.id,60);
  c.beginPath();c.arc(0,joint-4,7,0,2*Math.PI);c.fillStyle=state.soapColor??'#ffdbac';c.fill();
  c.beginPath();c.arc(-2,joint-7,2,0,2*Math.PI);c.fillStyle='#fffef1';c.fill();c.restore();
  const round=selected.id==='circle',reduced=motion?.matches&&!round;
  const t=reduced?0:elapsed;
  c.save();c.translate(398,106+5*Math.sin(t*.9));
  drawFilm(c,round?60:78,inks.length?inks:state.soapColor,'soft',state.materialId??'basic',elapsed,selected.id,true,preference.value,elapsed%5.8);
  c.restore();
 }
 function update(dt){elapsed+=dt;}
 function finish(){
  if(closed)return;
  if(!allowed(state.shapeId))state.shapeId='circle';
  dispose();onEnter();
 }
 choices.addEventListener('click',click);enter.addEventListener('click',finish);
 choose(selected.id);
 const stop=startLoop(update,draw);
 function dispose(){
  if(closed)return;
  closed=true;stop();choices.removeEventListener('click',click);enter.removeEventListener('click',finish);
  ad?.remove();choices.replaceChildren();feels?.replaceChildren();
 }
 return {dispose};
}
