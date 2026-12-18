import { SHAPES,getShape,shapePath } from '../data/shapes.js';
import { drawFilm } from '../bubbles/film.js';
import { startLoop } from '../core/loop.js';

export function mountShapeSelect(root,state,onEnter){
 const canvas=root.querySelector('canvas'), c=canvas.getContext('2d');
 const choices=root.querySelector('#shape-choices'),status=root.querySelector('[role=status]');
 const enter=root.querySelector('#shape-enter');
 const allowed=id=>state.gifts?.has(id)||getShape(id).free;
 let selected=allowed(state.shapeId)?getShape(state.shapeId):SHAPES.circle,elapsed=0,last=0,closed=false;
 const samples=[];
 const ad=state.giftAds?.provider?document.createElement('button'):null;
 let revision=0;
 if(ad){
  ad.hidden=true;ad.textContent='광고 보고 하루 쓰기';status.after(ad);
  ad.onclick=async()=>{
   const id=selected.id;ad.hidden=true;
   if(await state.giftAds.show(id)&&!closed)choose(id);
  };
 }
 function emit(){samples.push({id:selected.id,born:elapsed});last=elapsed;}
 function choose(id){
  selected=getShape(id);
  const token=++revision;
  if(ad){
   ad.hidden=true;
   if(!allowed(id))state.giftAds.prepare(id).then(ok=>{if(!closed&&token===revision)ad.hidden=!ok;});
  }
  if(allowed(id))state.shapeId=selected.id;
  enter.textContent=getShape(state.shapeId).name+' 틀로 '+(state.gifts?.inWalk?'산책 계속':'언덕에 가기');
  for(const button of choices.children)button.setAttribute('aria-pressed',String(button.dataset.id===selected.id));
  status.textContent=allowed(id)?selected.name+' 틀을 착용했어요. '+(state.gifts?.left(id)??''):selected.name+' 틀 미리보기 · 1m 방울을 날리면 하루 쓸 수 있어요';
  emit();
 }
 function click(e){const button=e.target.closest('button');if(button)choose(button.dataset.id);}
 for(const shape of Object.values(SHAPES)){
  const button=document.createElement('button');
  button.type='button';button.dataset.id=shape.id;
  button.textContent=shape.free?shape.name+' · 무료':allowed(shape.id)?shape.name+' · '+state.gifts.left(shape.id):'🔒 '+shape.name;
  choices.append(button);
 }
 function draw(){
  c.clearRect(0,0,600,220);
  c.save();c.translate(104,128);
  c.strokeStyle='#ae9080';c.lineWidth=3;c.beginPath();c.moveTo(-65,-128);c.lineTo(0,-38);c.lineTo(65,-128);c.stroke();
  shapePath(c,selected.id,43);c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#99778a';c.stroke();c.lineWidth=2;c.strokeStyle='#fbe3ba';c.stroke();c.restore();
  for(const s of samples){
   const age=elapsed-s.born;
   c.save();c.translate(104+age*115,128-17*age-6*Math.sin(age*2));
   c.globalAlpha=Math.min(1,Math.max(0,4-age));
   drawFilm(c,25+Math.min(age,1)*5,state.soapColor,'soft','basic',elapsed,s.id);
   c.restore();
  }
 }
 function update(dt){
  elapsed+=dt;
  while(samples.length && elapsed-samples[0].born>=4)samples.shift();
  if(elapsed-last>=1.25)emit();
 }
 function finish(){
  if(closed)return;
  if(!allowed(state.shapeId))state.shapeId='circle';
  dispose();onEnter();
 }
 choices.addEventListener('click',click);enter.addEventListener('click',finish);
 choose(selected.id);draw();
 const stop=startLoop(update,draw);
 function dispose(){
  if(closed)return;
  closed=true;stop();choices.removeEventListener('click',click);enter.removeEventListener('click',finish);
  ad?.remove();choices.replaceChildren();
 }
 return {dispose};
}
