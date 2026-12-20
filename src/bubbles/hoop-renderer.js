import { drawFilm,filmBand } from './film.js';
import { CONFIG } from '../config.js';
import { getShape } from '../data/shapes.js';
export function bubbleVisibility(camera,b,p,m){
  const smooth=(a,z,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(z-a)));return t*t*(3-2*t);};
  let alpha=smooth(CONFIG.nearFadeStart,CONFIG.nearFadeEnd,p.d)*Math.min(1,CONFIG.newbornAlpha+b.age*CONFIG.fadeInRate);
  const radius=b.radius*p.scale;
  // Track the first silhouette exit, including the soft edge, rather than elapsed time.
  let silhouette=1,foreground=1;
  for(const [y,r] of [[1.23,.55],[.58,.38]]){
   const q=camera.project({x:m.x,y,z:m.z});if(!q)continue;
   const distance=Math.hypot(p.x-q.x,p.y-q.y);
   const overlap=smooth(radius+r*q.scale,radius+(r+CONFIG.overlapFeather)*q.scale,distance);
   silhouette*=overlap;
   if(p.d<q.d+CONFIG.overlapDepth)foreground*=overlap;
  }
  if(b.hasLeftSilhouette===undefined)b.hasLeftSilhouette=silhouette>=1;
  if(silhouette>=1)b.hasLeftSilhouette=true;
  const protectedBirth=!b.hasLeftSilhouette;
  const overlapAlpha=protectedBirth
   ? (b.radius>=CONFIG.largeOverlapRadius?CONFIG.largeOverlapFloor+(1-CONFIG.largeOverlapFloor)*silhouette:1)
   : foreground;
  alpha*=overlapAlpha;
  if(b.single)return Math.max(.36,overlapAlpha)*smooth(CONFIG.nearFadeStart,CONFIG.nearFadeEnd,p.d)*(.45+.55*(1-smooth(CONFIG.oversizeFadeStart,CONFIG.oversizeFadeEnd,radius/Math.min(camera.w,camera.h))));
  return Math.max(0,alpha*(1-smooth(CONFIG.oversizeFadeStart,CONFIG.oversizeFadeEnd,radius/Math.min(camera.w,camera.h))));
 }

export function queueHoopBubbles(renderer,system,world){
 const c=renderer.ctx;
 for(const b of system.items){const p=renderer.project(b);if(!p)continue;const shape=getShape(b.shapeId);
 const visibility=bubbleVisibility(renderer,b,p,world);
 const character=renderer.project({x:world.x,y:1.23,z:world.z});
 const growing=b===system.attached;
 const wave=growing ? 1+.65*b.wobble*Math.sin(system.time*4.2) : 1;
 // Draw just the membrane outline after the world, with the same shape as its body.
 if(growing){
  renderer.queue.push({d:0,draw(){
   c.save();
   c.translate(p.x,p.y);
   c.scale(wave,1/wave);
   c.globalAlpha=Math.min(1,Math.max(0,(p.d-CONFIG.nearFadeStart)/(CONFIG.nearFadeEnd-CONFIG.nearFadeStart)));
   filmBand(c,b.radius*p.scale,b.palette?.length?b.palette:b.baseColor,system.time,shape.id);
   c.restore();
  }});
 }
 const depth=!growing&&!b.hasLeftSilhouette&&character?Math.min(p.d,character.d-CONFIG.birthLayerOffset):p.d;
 renderer.queue.push({d:depth,draw(){const progress=b.popAge===null?0:b.popAge/CONFIG.popSeconds,r=b.radius*p.scale*(1+progress*.16);c.save();c.globalAlpha=visibility*(1-progress);c.translate(p.x,p.y);if(growing)c.scale(wave,1/wave);
 if(b.popAge!==null){c.strokeStyle='#fff8e8';c.lineWidth=.8;for(let i=0;i<6;i++){const a=b.phase+i*Math.PI/3,d=r*(1+progress*.2);c.beginPath();c.moveTo(Math.cos(a)*d,Math.sin(a)*d);c.lineTo(Math.cos(a)*(d+2),Math.sin(a)*(d+2));c.stroke();}}
 else{if(growing)c.globalAlpha=Math.min(1,visibility*2.8);drawFilm(c,r,b.palette?.length?b.palette:b.baseColor,world.strength,b.materialId,system.time,shape.id,!growing);}c.restore();}});
 }
}

