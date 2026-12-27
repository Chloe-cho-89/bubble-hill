import { drawFilm,filmBand } from './film.js';
import { CONFIG } from '../config.js';
import { getShape } from '../data/shapes.js';
export function bubbleVisibility(camera,b,p,m){
  const smooth=(a,z,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(z-a)));return t*t*(3-2*t);};
  const near=smooth(CONFIG.nearFadeStart,CONFIG.nearFadeEnd,p.d);
  const birth=Math.min(1,CONFIG.newbornAlpha+b.age*CONFIG.fadeInRate);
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
  const large=smooth(CONFIG.oversizeFadeStart,CONFIG.oversizeFadeEnd,radius/Math.min(camera.w,camera.h));
  // Size and overlap are separate ceilings on attenuation, not two multipliers.
  if(b.single)return near*Math.max(.7,Math.min(1-.2*large,overlapAlpha));
  return near*overlapAlpha*Math.min(birth,1-.35*large);
 }

function dreamLight(c,r,time,reduced){
 c.save();
 const alpha=c.globalAlpha;
 for(let i=0;i<12;i++){
  const a=i*2.4,d=r*(.32+.055*i);
  const pulse=reduced?.35:.5+.5*Math.sin(time*1.9+i*1.7);
  const s=Math.min(10,Math.max(2,r*.046))*(.55+.45*pulse);
  c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d);
  c.globalAlpha=alpha*(.23+.59*pulse);c.fillStyle=i%2?'#fff7c7':'#fff';
  c.beginPath();c.moveTo(0,-s);
  for(let j=0;j<4;j++){c.quadraticCurveTo(0,0,s,0);c.rotate(Math.PI/2);}
  c.fill();c.restore();
 }
 c.restore();
}
export function queueHoopBubbles(renderer,system,world){
 const c=renderer.ctx;
 renderer.reduceShapeMotion??=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 for(const b of system.items){const p=renderer.project(b);if(!p)continue;const shape=getShape(b===system.attached?"circle":b.shapeId);
 const visibility=bubbleVisibility(renderer,b,p,world);
 const character=renderer.project({x:world.x,y:1.23,z:world.z});
 const growing=b===system.attached;
 const wave=growing && !(b.shapeId!=='circle'&&renderer.reduceShapeMotion?.matches) ? 1+.65*b.wobble*Math.sin(system.time*4.2) : 1;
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
 else{if(growing)c.globalAlpha=Math.min(1,visibility*2.8);drawFilm(c,r,b.palette?.length?b.palette:b.baseColor,world.strength,b.materialId,system.time,shape.id,!growing,b.feel??"morph",b.age);
 if(b.dream)dreamLight(c,r,b.age,renderer.reduceShapeMotion?.matches);}c.restore();}});
 }
}

