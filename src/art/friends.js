import {getCharacter} from '../data/characters.js';
import {getShape,shapePath} from '../data/shapes.js';

// Same spun-gold and soap silk for the pendant and both fitting screens.
export function pendant(c,id,r,inks){
 const colors=inks?.length?inks:['#ffdca3','#f5c687','#fff1ba'];
 const grad=c.createLinearGradient?.(-r,-r,r,r);
 const shades=['#edbf82',...colors,'#efb995'];
 shades.forEach((ink,i)=>grad?.addColorStop(i/(shades.length-1),ink));
 c.save();c.globalAlpha*=.92;c.lineJoin='round';
 shapePath(c,id,r);
 c.strokeStyle=grad??'#f4cc92';c.lineWidth=Math.max(1.55,r*.115);c.stroke();
 c.strokeStyle='#fff9ddaa';c.lineWidth=Math.max(.42,r*.033);c.stroke();
 c.restore();
}

// Keep the face on a turning sphere. The near cheek lingers in profile.
export function drawFriend(m){
 const ch=getCharacter(m.characterId),peach=ch.id==='peach';
 const sin=Math.sin(m.heading),cos=Math.cos(m.heading);
 const at=(x,y,z=0)=>({x:m.x+x*cos+z*sin,y,z:m.z-x*sin+z*cos});
 const walking=m.moving?Math.sin(m.walk):0;
 const rise=.048*Math.abs(walking)+Math.sin(m.time*1.7)*.012;
 const lift=m.lift,y=1.245+rise+.022*lift,R=peach?.539:.558;
 const yaw=m.heading-m.yaw,front=Math.cos(yaw),inks=m.palette?.length?m.palette:(m.appearance.baseColor?[m.appearance.baseColor]:null);
 const ring=m.ring();
 this.shadow?.(at(0,.012),.54,.13,'#654362');
 for(const d of [-1,1]){
  const stride=walking*d;
  this.blob(at(.147*d,.125+Math.max(0,stride)*.095,.14*stride),.139,.116,ch.limbs,true);
 }
 this.blob(at(0,.475+rise),peach?.312:.295,.346,ch.body,true);
 // Sandwich the contact shadow between the head and torso at all yaw angles.
 this.shadow?.(at(0,.657+rise),.295,.115,'#975e64');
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
  this.blob(at(0,.48+rise,.324),.105,.105,orb?orb+'ac':peach?'#ffc6b5':'#b8e0ee');
  this.blob(at(0,.486+rise,.362),.073,.073,orb??'#ffffff44');
  this.blob(at(-.027,.52+rise,.396),.022,.021,'#fffef5');
 }
 const cord=at(0,.59+rise,.32);
 const yarn=Array.from({length:13},(_,i)=>{
  const t=(i-6)/6;
  return at(.19*t,.59+rise+.17*t*t,.32-.09*t*t);
 });
 this.line(yarn,'#e5b783cf',.019);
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
  ctx.save();ctx.lineCap='round';ctx.strokeStyle='#efc590c9';ctx.lineWidth=Math.max(.8,.014*p.scale);
  ctx.beginPath();ctx.moveTo(neck.x,neck.y);ctx.lineTo(p.x,p.y+radius*.89);ctx.stroke();
  ctx.translate(p.x,p.y);
  pendant(ctx,m.appearance.shapeId,radius,inks);
  ctx.restore();
 }});
}
