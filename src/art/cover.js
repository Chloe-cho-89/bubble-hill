import { HillRenderer } from '../world/renderer.js';
import { HillWorld } from '../world/hill-world.js';
import { paperLandscape, pencilReady } from './pencil.js';
import { drawFilm } from '../bubbles/film.js';

import { advanceChallang,newChallang } from './friends.js';

// HTML owns layout and accessible names. Cache the measured lines until text or layout changes.
export function paintCoverText(c,lines,width){
 c.save();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#503347';
 for(const {text,font,spacing,y} of lines){
  c.font=font;c.letterSpacing=spacing;
  c.fillText(text,width/2,y,Math.max(1,width-24));
 }
 c.restore();
}
function coverLines(canvas,copy){
 const top=canvas.getBoundingClientRect().top;
 const lines=[];
 for(const node of copy.children){
  if(node.hidden||!node.textContent)continue;
  const style=getComputedStyle(node),box=node.getBoundingClientRect();
  if(!box.height)continue;
  const font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
  lines.push({text:node.textContent,font,spacing:style.letterSpacing==='normal'?'0px':style.letterSpacing,y:box.top-top+box.height/2});
 }
 return lines;
}

export function mountCover(canvas){
 if(!canvas?.getContext)return;
 const paper=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const m=new HillWorld(),r=new HillRenderer({ctx,width:1,height:1});
 m.heading=m.yaw=0;
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const copy=canvas.parentElement.querySelector('.title-copy');
 let last,frame,w,h,lines=[],ready=false;
 function measure(){
  if(!ready||!canvas.clientWidth)return;
  lines=coverLines(canvas,copy);
 }
 new MutationObserver(measure).observe(copy,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});
 (document.fonts?.ready??Promise.resolve()).then(()=>{ready=true;measure();});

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
  measure();last=undefined;m.challang=newChallang();paint(0);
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
   if(ready){
    paintCoverText(ctx,lines,w);
    if(!copy.classList.contains('canvas-copy'))copy.classList.add('canvas-copy');
   }
  }
  frame=requestAnimationFrame(paint);
 }
 refresh();pencilReady(refresh);
 if(typeof ResizeObserver==='function'){
  new ResizeObserver(refresh).observe(canvas);
  new ResizeObserver(measure).observe(copy);
 }
 else window.addEventListener('resize',refresh);
}
