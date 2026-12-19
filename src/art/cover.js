import { HillRenderer } from '../world/renderer.js';
import { HillWorld } from '../world/hill-world.js';
import { paperLandscape, pencilReady } from './pencil.js';
import { drawFilm } from '../bubbles/film.js';

export function mountCover(canvas){
 if(!canvas?.getContext)return;
 function paint(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(2,globalThis.devicePixelRatio||1);
  canvas.width=w*dpr;canvas.height=h*dpr;
  const ctx=canvas.getContext('2d');
  ctx.scale(dpr,dpr);
  paperLandscape(ctx,w,h,true);
  const m=new HillWorld(),r=new HillRenderer({ctx,width:w,height:h});
  m.yaw=m.heading=0;r.update(m);r.f=Math.min(w*.87,h*.47);
  r.cy+=h*.87-r.project({x:0,y:0,z:0}).y;
  ctx.save();ctx.translate(-.07*w,0);
  r.art.character.call(r,m);
  for(const item of r.queue.sort((a,b)=>b.d-a.d))item.draw();
  ctx.restore();
  for(const [x,y,k] of [[.58,.654,.044],[.68,.578,.076],[.824,.512,.037],[.21,.486,.053],[.365,.19,.082]]){
   ctx.save();ctx.translate(w*x,h*y);drawFilm(ctx,Math.min(w,h)*k,null);ctx.restore();
  }
 }
 paint();pencilReady(paint);
 if(typeof ResizeObserver==='function')new ResizeObserver(paint).observe(canvas);
 else window.addEventListener('resize',paint);
}
