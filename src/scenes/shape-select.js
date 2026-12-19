import { soapPalette } from '../data/soap-colors.js';
import { sketch } from '../art/icons.js';
import { SHAPES,getShape,shapePath } from '../data/shapes.js';
import { drawFilm } from '../bubbles/film.js';
import { startLoop } from '../core/loop.js';

export function mountShapeSelect(root,state,onEnter){
 const canvas=root.querySelector('canvas'), c=canvas.getContext('2d');
 const choices=root.querySelector('#shape-choices'),status=root.querySelector('[role=status]');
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
  selected=getShape(id);
  const token=++revision;
  if(ad){
   ad.hidden=true;
   if(!allowed(id))state.giftAds.prepare(id).then(ok=>{if(!closed&&token===revision)ad.hidden=!ok;});
  }
  if(allowed(id))state.shapeId=selected.id;
  enter.textContent=getShape(state.shapeId).name+(state.gifts?.inWalk?' 틀로 산책 계속':' 틀 걸고 언덕으로');
  for(const button of choices.children)button.setAttribute('aria-pressed',String(button.dataset.id===selected.id));
  draw();
  status.textContent=allowed(id)?selected.name+' 틀을 착용했어요. '+(state.gifts?.left(id)??''):selected.name+' 틀 미리보기 · 1m 방울을 날리면 하루 쓸 수 있어요';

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
  const joint=selected.id==='heart'?-10:selected.id==='cat'?-39:-60;
  c.strokeStyle='#ae9080';c.lineWidth=3;c.beginPath();c.moveTo(-56,-125);c.lineTo(0,joint);c.lineTo(56,-125);c.stroke();
  c.beginPath();c.arc(0,joint-5,6,0,2*Math.PI);c.fillStyle='#ffe4b9';c.fill();c.stroke();
  shapePath(c,selected.id,60);c.lineJoin='round';c.lineWidth=8;c.strokeStyle='#99778a';c.stroke();c.lineWidth=3;c.strokeStyle='#fbe3ba';c.stroke();c.restore();
  c.save();c.translate(398,106+5*Math.sin(elapsed*2));
  drawFilm(c,60,inks.length?inks:state.soapColor,'soft','basic',elapsed,selected.id);c.restore();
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
  ad?.remove();choices.replaceChildren();
 }
 return {dispose};
}
