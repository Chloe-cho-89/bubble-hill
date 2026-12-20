import { felt } from '../art/pencil.js';
import { SCENERY_FADE } from '../config.js';
import { OrbitCamera } from './camera.js';
import { placeholderArt } from '../art/placeholder.js';
export class HillRenderer extends OrbitCamera {
 constructor(view,art=placeholderArt){super(view.width,view.height);this.view=view;this.ctx=view.ctx;this.art=art;Object.assign(this,art.createScenery());this.queue=[];}
 // The art adapter queues all primitives of a prop together so they share one fade.
 queueProp(prop, radius, world, enqueue){
  const dx = this.cam.x - world.x, dz = this.cam.z - world.z;
  const along = Math.max(0, Math.min(1, ((prop.x-world.x)*dx + (prop.z-world.z)*dz)/(dx*dx+dz*dz)));
  const distance = Math.hypot(prop.x-world.x-along*dx, prop.z-world.z-along*dz);
  const target = distance <= radius + SCENERY_FADE.pathMargin ? SCENERY_FADE.opacity : 1;
  this.propFade ??= new WeakMap();
  const previous = this.propFade.get(prop);
  const step = previous ? Math.max(0,world.time-previous.time)*(1-SCENERY_FADE.opacity)/SCENERY_FADE.seconds : 1;
  const opacity = previous ? previous.opacity + Math.max(-step,Math.min(step,target-previous.opacity)) : target;
  this.propFade.set(prop,{opacity,time:world.time});
  const start = this.queue.length;
  enqueue();
  for(let i=start;i<this.queue.length;i++) this.queue[i].propOpacity = opacity;
 } blob(p,rx,ry,color,wool=false){const v=this.project(p);if(!v)return;this.queue.push({d:v.d,draw:()=>{const ctx=this.ctx;if(wool)return felt(ctx,v.x,v.y,rx*v.scale,ry*v.scale,color);ctx.beginPath();ctx.ellipse(v.x,v.y,Math.max(.2,rx*v.scale),Math.max(.2,ry*v.scale),0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}});}
 shadow(point,rx,ry,ink){
  const p=this.project(point);if(!p)return;
  this.queue.push({d:p.d,draw:()=>{
   const c=this.ctx;
   c.save();c.translate(p.x,p.y);c.scale(rx*p.scale,ry*p.scale);
   const shade=c.createRadialGradient(0,0,0,0,0,1);
   shade.addColorStop(0,ink+'63');shade.addColorStop(.47,ink+'46');shade.addColorStop(1,ink+'00');
   c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
  }});
 }
 arm(a,b,color){
  const p=this.project(a),q=this.project(b);if(!p||!q)return;
  const radius=.115*q.scale;
  this.queue.push({d:Math.min(p.d,q.d)-.025,draw:()=>felt(this.ctx,(p.x+q.x)/2,(p.y+q.y)/2,
   radius,Math.hypot(p.x-q.x,p.y-q.y)/2+radius*.88,color,Math.atan2(p.x-q.x,q.y-p.y))});
 }
 line(points,color,width=0.025,closed=false){const ps=points.map(p=>this.project(p));if(ps.some(p=>!p))return;this.queue.push({d:ps.reduce((s,p)=>s+p.d,0)/ps.length,draw:()=>{const c=this.ctx;c.beginPath();ps.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));if(closed)c.closePath();c.strokeStyle=color;c.lineWidth=Math.max(.8,ps[0].scale*width);c.lineCap='round';c.lineJoin='round';c.stroke();}});}

 draw(m,overlay=()=>{}){this.update(m,this.view.width,this.view.height);this.art.background.call(this,m);this.queue=[];this.art.scenery.call(this,m);this.art.character.call(this,m);overlay(this,m);this.queue.sort((a,b)=>b.d-a.d);for(const item of this.queue){if(item.propOpacity === undefined || item.propOpacity === 1){item.draw();continue;}this.ctx.save();this.ctx.globalAlpha *= item.propOpacity;item.draw();this.ctx.restore();}}
}

