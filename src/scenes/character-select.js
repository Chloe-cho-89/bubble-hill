import { advanceChallang,newChallang } from '../art/friends.js';
import { CHARACTERS } from '../data/characters.js';
import { selectCharacter,applyCharacter } from '../core/state.js';
import { HillWorld } from '../world/hill-world.js';
import { HillRenderer } from '../world/renderer.js';
import { CONFIG } from '../config.js';
function friendPortrait(canvas,character){
 const width=180,height=170,dpr=Math.min(globalThis.devicePixelRatio||1,CONFIG.maxDpr);
 canvas.width=width*dpr;canvas.height=height*dpr;
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const m=new HillWorld();applyCharacter(m,{characterId:character.id});
 m.yaw=m.heading=0;m.challang=newChallang();
 const r=new HillRenderer({ctx,width,height});r.update(m);r.f*=3.18;r.cy=height*.31;
 return (dt,reduced)=>{
  advanceChallang(m.challang,dt,m,false,reduced);
  ctx.clearRect(0,0,width,height);r.queue=[];
  r.art.character.call(r,m);r.queue.sort((a,b)=>b.d-a.d).forEach(item=>item.draw());
 };
}
export function drawCharacterPreview(canvas,character){friendPortrait(canvas,character)(0,false);}
export function mountCharacterSelect(elements,state,onEnter){
 const listeners=[];let entered=false;
 const listen=(el,type,fn)=>{el.addEventListener(type,fn);listeners.push(()=>el.removeEventListener(type,fn))};
 const render=()=>{for(const input of elements.choices)input.checked=input.value===state.characterId;const c=CHARACTERS.find(c=>c.id===state.characterId);elements.status.textContent='구슬에 내 색이 빛나요';};
 for(const input of elements.choices)listen(input,'change',()=>{if(input.checked&&selectCharacter(state,input.value))render()});
 const paints=CHARACTERS.map((ch,i)=>friendPortrait(elements.previews[i],ch));
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let frame,last;
 function paint(now){
  if(last===undefined||now-last>=32){
   const dt=last===undefined?0:(now-last)/1000;last=now;
   for(const draw of paints)draw(dt,media?.matches);
  }
  frame=globalThis.requestAnimationFrame?.(paint);
 }
 paint(0);listeners.push(()=>globalThis.cancelAnimationFrame?.(frame));
 listen(elements.locked,'click',()=>{elements.status.textContent='새로운 친구는 아직 준비 중이에요. 기본 친구 둘과 무료로 산책할 수 있어요.';});
 listen(elements.enter,'click',()=>{if(entered)return;entered=true;state.stage='soap-making';onEnter();});render();
 return {dispose(){listeners.forEach(fn=>fn());}};
}
