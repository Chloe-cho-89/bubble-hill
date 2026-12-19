import {getCharacter} from '../data/characters.js';
import {getShape,shapePath} from '../data/shapes.js';

// Keep the face on a turning sphere. The near cheek lingers in profile.
export function drawFriend(m){
 const ch=getCharacter(m.characterId),peach=ch.id==='peach';
 const sin=Math.sin(m.heading),cos=Math.cos(m.heading);
 const at=(x,y,z=0)=>({x:m.x+x*cos+z*sin,y,z:m.z-x*sin+z*cos});
 const walking=m.moving?Math.sin(m.walk):0;
 const rise=.048*Math.abs(walking)+Math.sin(m.time*1.7)*.012;
 const lift=m.lift,y=1.245+rise+.022*lift,R=peach?.539:.558;
 const yaw=m.heading-m.yaw,front=Math.cos(yaw),viewSin=Math.sin(yaw);
 const ring=m.ring();
 this.blob(at(0,.012),.44,.094,'#6543623d');
 for(const d of [-1,1]){
  const stride=walking*d;
  this.blob(at(.147*d,.125+Math.max(0,stride)*.095,.14*stride),.139,.116,ch.limbs,true);
 }
 this.blob(at(0,.475+rise),peach?.312:.295,.346,ch.body,true);
 // Sandwich the contact shadow between the head and torso at all yaw angles.
 this.blob(at(0,.657+rise),.253,.079,'#6f495d3b');
 this.blob(at(0,y),R,R,ch.head,true);
 // The two silhouettes use a soft cloud curl and a peach leaf.
 if(peach){
  this.blob(at(.116,y+R+.032),.148,.068,'#a6bb92',true);
  this.blob(at(-.055,y+R+.038),.085,.078,'#f3b7ac',true);
 }else{
  this.blob(at(-.093,y+R-.008),.095,.058,'#fff2d6',true);
  this.blob(at(.025,y+R+.008),.075,.073,'#fff2d6',true);
 }
 const surface=(a,dy,depth=.016)=>{
  const r=Math.sqrt(Math.max(.001,R*R-dy*dy))+depth;
  return at(Math.sin(a)*r,y+dy,Math.cos(a)*r);
 };
 for(const d of [-1,1]){
  const az=d*.35,show=Math.max(0,Math.min(1,Math.cos(yaw+az)*5));
  if(show){
   const eye=surface(az,-.044);
   this.blob(eye,.036*show,.046*show,'#553449');
   this.blob({...eye,x:eye.x+.006,y:eye.y+.016,z:eye.z+.006},.010*show,.010*show,'#fff9eb');
  }
  const cheek=Math.max(0,Math.min(1,Math.cos(yaw+d*.55)*3.6));
  if(cheek)this.blob(surface(d*.55,-.152),(.089+.016*lift)*cheek,.051*cheek,ch.cheeks+'ca');
 }
 if(front>.06){
  if(lift<.25)this.blob(surface(0,-.116),.026,.014,"#9c5f66");
  const fade=Math.min(1,front*3);
  if(peach)this.blob(surface(0,.19),.067*fade,.039,ch.mark);
  else for(const d of [-1,1])this.blob(surface(d*.18,.235),.021*fade,.021,'#fffbee');
  const orb=m.appearance.baseColor;
  this.blob(at(0,.48+rise,.324),.105,.105,orb?orb+'77':peach?'#f0ada1':'#9dcfe2');
  this.blob(at(0,.486+rise,.362),.073,.073,orb??'#ffffff44');
  this.blob(at(-.027,.52+rise,.396),.022,.021,'#fffef5');
 }
 const cord=at(0,.59+rise,.32);
 this.line([at(-.19,.76+rise,.23),cord,at(.19,.76+rise,.23)],'#956777',.017);
 for(const d of [-1,1]){
  const hand=at(d*(.30-lift*.13),.391+rise+lift*.738-.044*walking*d,.065+lift*.53-.105*walking*d);
  this.arm?.(at(d*.248,.64+rise,.048),hand,ch.limbs);
 }
 // Keep the real emission point at the center of the pendant in every view.
 if(!this.project)return;
 const p=this.project(ring),neck=this.project(cord);
 if(!p||!neck)return;
 const radius=getShape(m.appearance.shapeId).hoopRadius*p.scale,ctx=this.ctx;
 this.queue.push({d:p.d-.04,draw:()=>{
  ctx.save();ctx.lineCap='round';ctx.strokeStyle='#8b6376';ctx.lineWidth=Math.max(.9,.015*p.scale);
  ctx.beginPath();ctx.moveTo(neck.x,neck.y);ctx.lineTo(p.x,p.y+radius*.89);ctx.stroke();
  ctx.translate(p.x,p.y);ctx.beginPath();
  if(m.appearance.shapeId==='circle')ctx.arc(0,0,radius,0,2*Math.PI);
  else shapePath(ctx,m.appearance.shapeId,radius);
  ctx.strokeStyle='#754d64';ctx.lineWidth=Math.max(1.9,radius*.2);ctx.stroke();
  ctx.strokeStyle='#ffe2a6';ctx.lineWidth=Math.max(.74,radius*.078);ctx.stroke();
  ctx.restore();
 }});
}
