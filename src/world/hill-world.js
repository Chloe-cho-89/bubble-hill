import { CONFIG } from '../config.js';
import { wrap,limitPoint,TILE_SIZE } from './math.js';
export class HillWorld {
 constructor(){this.x=0;this.z=0;this.yaw=-.25;this.heading=1.20;this.walk=0;this.time=0;this.moving=false;this.target=null;this.lift=0;this.appearance={baseColor:CONFIG.baseColor,materialId:CONFIG.materialId,shapeId:CONFIG.shapeId};}
 rotate(delta){this.yaw=wrap(this.yaw+delta);}
 setTarget(x,z){if(Number.isFinite(x)&&Number.isFinite(z)){
  const delta=limitPoint(x-this.x,z-this.z,10);
  this.target={x:this.x+delta.x,z:this.z+delta.z};
 }}
 ring(){return {x:this.x+Math.sin(this.heading)*(.73+this.lift*.21),y:.78+this.lift*.425,z:this.z+Math.cos(this.heading)*(.73+this.lift*.21)};}
 clearInput(){this.target=null;this.moving=false;}
 update(dt,move={x:0,y:0}){
  if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.05);this.time+=dt;
  let dx=move.x*Math.cos(this.yaw)+move.y*Math.sin(this.yaw),dz=-move.x*Math.sin(this.yaw)+move.y*Math.cos(this.yaw);
  let distanceLimit=Infinity;
  if(Math.hypot(dx,dz)>.05)this.target=null;
  else if(this.target){dx=this.target.x-this.x;dz=this.target.z-this.z;distanceLimit=Math.hypot(dx,dz);}
  const length=Math.hypot(dx,dz);this.moving=false;
  if(length<1e-8){if(this.target)this.target=null;return;}
  const speed=Number.isFinite(distanceLimit)?1.35:Math.min(1,length)*1.35;
  const step=Math.min(speed*dt,distanceLimit);
  this.x+=dx/length*step;this.z+=dz/length*step;
  this.walk+=step*6;this.moving=step>1e-8;
  // Shift the whole scene by whole tiles, never just the walker.
  if(Math.max(Math.abs(this.x),Math.abs(this.z))>=TILE_SIZE){
   const x=TILE_SIZE*Math.round(this.x/TILE_SIZE),z=TILE_SIZE*Math.round(this.z/TILE_SIZE);
   this.x-=x;this.z-=z;
   if(this.target){this.target.x-=x;this.target.z-=z;}
   this.onRebase?.(x,z);
  }
  this.heading=wrap(this.heading+wrap(Math.atan2(dx,dz)-this.heading)*(1-Math.exp(-12*dt)));
  if(this.target&&distanceLimit<=step+1e-8)this.target=null;
 }
}
