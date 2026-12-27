import { drawFilm } from '../bubbles/film.js';
import { startLoop } from '../core/loop.js';
import { GIFTS,giftGuide } from '../gifts.js';

export function setupSoundCard(dialog,audio){
 const switches=dialog.querySelectorAll('[data-setting]');
 const tracks=dialog.querySelectorAll('[data-track]');
 for(const slider of dialog.querySelectorAll('[data-level]')){
  const key=slider.dataset.level;
  const update=()=>{
   const percent=slider.value+'%';
   slider.nextElementSibling.textContent=percent;
   slider.setAttribute('aria-valuetext',percent);
  };
  slider.value=String(audio.settings[key]);update();
  slider.oninput=()=>{audio.configure({[key]:Number(slider.value)});update();};
 }
 function sync(){
  for(const el of switches){
   const on=audio.settings[el.dataset.setting];
   el.setAttribute('aria-checked',String(on));
   el.querySelector('span').textContent=on?'켜짐':'꺼짐';
  }
  for(const el of tracks)el.setAttribute('aria-pressed',String(el.dataset.track===audio.settings.track));
 }
 for(const el of switches)el.onclick=()=>{
  const key=el.dataset.setting;
  audio.configure({[key]:!audio.settings[key]});sync();
 };
 for(const el of tracks)el.onclick=()=>{audio.configure({track:el.dataset.track});sync();};
 for(const el of dialog.querySelectorAll('[data-dismiss]'))el.onclick=()=>dialog.close();
 sync();
}

export function paintEffect(canvas,id,color,time,shape='circle',feel='morph'){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);c.save();
 c.translate(w/2,h*(.5+.022*Math.sin(time*.9)));
 drawFilm(c,h*.42,color,'soft',id,time,shape,true,feel,time%5.8);
 c.restore();
}

export function mountEffectCard(elements,world,book,gifts,input,ads){
 const room=elements['effect-room'],open=elements['film-view'];
 if(!room||!open)return;
 const preview=room.querySelector('.effect-preview'),status=room.querySelector('p');
 const options=room.querySelectorAll('[data-material]'),apply=room.querySelector('[data-apply]');
 const ad=room.querySelector('[data-effect-ad]');
 const allowed=id=>id==='basic'||book?.has(id);
 const name=id=>id==='basic'?'내 비눗물':GIFTS[id];
 let chosen,stop,time=0,revision=0;
 function draw(){
  const color=world.palette?.length?world.palette:world.appearance.baseColor;
  const shape=world.appearance.shapeId,feel=world.shapePreference?.value;
  paintEffect(preview,chosen,color,time,shape,feel);
  for(const el of options)paintEffect(el.querySelector('canvas'),el.dataset.material,color,time,shape,feel);
 }
 function choose(id){
  chosen=id;const token=++revision;
  for(const el of options){
   const key=el.dataset.material;
   el.setAttribute('aria-pressed',String(key===id));
   el.querySelector('i').hidden=!!allowed(key);
   el.setAttribute('aria-label',name(key)+(allowed(key)?'':' 미리보기'));
  }
  const usable=allowed(id);
  status.textContent=!usable?name(id)+' 미리보기 · '+giftGuide():
    id==='basic'?'지금 병에 담긴 색 그대로 불어요.':name(id)+' · '+book.left(id);
  apply.textContent=name(usable?id:world.appearance.materialId)+' · 산책 계속';
  ad.hidden=true;
  if(!usable&&ads?.provider)ads.prepare(id).then(ok=>{if(room.open&&token===revision)ad.hidden=!ok;});
  draw();
 }
 for(const el of options)el.onclick=()=>choose(el.dataset.material);
 ad.onclick=async()=>{
  const id=chosen;ad.hidden=true;
  if(await ads.show(id)&&room.open&&chosen===id)choose(id);
 };
 apply.onclick=()=>{
  if(allowed(chosen))gifts?.select(chosen==='basic'?'play':chosen);
  room.close();
 };
 room.querySelector('[data-dismiss]').onclick=()=>room.close();
 function end(){revision++;stop?.();stop=null;}
 room.onclose=()=>{if(!room.open)end();};
 open.onclick=()=>{
  if(room.open)return;
  input.clear();end();room.showModal();choose(world.appearance.materialId);
  stop=startLoop(dt=>{time+=dt;},draw);
 };
 return {dispose(){end();open.onclick=null;room.onclose=null;if(room.open)room.close();
  for(const el of options)el.onclick=null;
  ad.onclick=apply.onclick=room.querySelector('[data-dismiss]').onclick=null;
 }};
}
