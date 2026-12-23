import { HillRenderer } from '../world/renderer.js';
import { HillWorld } from '../world/hill-world.js';
import { paperLandscape, pencilReady } from './pencil.js';
import { drawFilm } from '../bubbles/film.js';

import { advanceChallang,newChallang } from './friends.js';

export function mountCover(canvas){
 if(!canvas?.getContext)return;
 const paper=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const m=new HillWorld(),r=new HillRenderer({ctx,width:1,height:1});
 m.heading=m.yaw=0;
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let last,frame,w,h;
 function refresh(){
  if(frame)cancelAnimationFrame(frame);
  w=canvas.clientWidth;h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(2,globalThis.devicePixelRatio||1);
  canvas.width=paper.width=w*dpr;canvas.height=paper.height=h*dpr;
  const bg=paper.getContext('2d');bg.scale(dpr,dpr);
  paperLandscape(bg,w,h,true);
  for(const [x,y,k] of [[.58,.654,.044],[.68,.578,.076],[.824,.512,.037],[.21,.486,.053],[.365,.19,.082]]){
   bg.save();bg.translate(w*x,h*y);drawFilm(bg,Math.min(w,h)*k,null);bg.restore();
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  r.update(m,w,h);r.f=Math.min(w*.87,h*.47);
  r.cy+=h*.87-r.project({x:0,y:0,z:0}).y;
  last=undefined;m.challang=newChallang();paint(0);
 }
 function paint(now){
  if(!canvas.clientWidth)return;
  if(last===undefined||now-last>=32){
   advanceChallang(m.challang,last===undefined?0:(now-last)/1000,m,false,media?.matches);
   last=now;ctx.drawImage(paper,0,0,w,h);
   ctx.save();ctx.translate(-.07*w,0);
   r.queue=[];r.art.character.call(r,m);
   for(const item of r.queue.sort((a,b)=>b.d-a.d))item.draw();
   ctx.restore();
  }
  frame=requestAnimationFrame(paint);
 }
 refresh();pencilReady(refresh);
 if(typeof ResizeObserver==='function')new ResizeObserver(refresh).observe(canvas);
 else window.addEventListener('resize',refresh);
}
