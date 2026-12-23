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

// Visual clock only. Never consume a draw from the blower's random stream.
export function newChallang(random){
 if(!random){
  let seed=(Date.now()+(++challangSerial*2654435761))>>>0;
  random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 }
 return {random,time:0,blinkAt:2.5+random()*2.5,shut:0,repeat:false,side:1,
  idle:0,next:2,wave:0,phase:0,speed:0,tilt:0,velocity:0,reduced:false};
}
let challangSerial=0;
export function advanceChallang(s,dt,m,blocked=false,reduced=false){
 dt=Math.min(.05,dt);
 s.reduced=reduced;
 s.time+=dt;
 const age=s.time-s.blinkAt;
 s.shut=age>=0&&age<.26?Math.sin(age*Math.PI/.26)**2:0;
 if(age>=.26){
  s.repeat=!s.repeat&&s.random()<.17;
  s.blinkAt+=s.repeat?.39:2.5+2.5*s.random();
 }
 const yaw=m.heading-m.yaw;
 const speed=m.moving?Math.sin(yaw):0;
 const turn=s.lastYaw===undefined?0:Math.sin(yaw-s.lastYaw);
 // A horizontal acceleration raises the opposite edge. Damped in real seconds.
 const impulse=(speed-s.speed)*1.35+turn*.68+(Number(m.moving)-Number(!!s.walking))*.22;
 s.speed=speed;s.lastYaw=yaw;s.walking=m.moving;
 s.velocity+=impulse-(9*s.velocity+67*s.tilt)*dt;
 s.velocity=Math.max(-2.2,Math.min(2.2,s.velocity));
 s.tilt=Math.max(-.14,Math.min(.14,s.tilt+s.velocity*dt));
 if(reduced){s.velocity=s.tilt=0;}
 if(blocked||reduced||m.moving||m.blowing||m.lift>.025){
  s.idle=0;s.next=2;s.phase=0;
  s.wave=blocked||reduced?0:Math.max(0,s.wave-dt*7);
  return;
 }
 s.idle+=dt;
 if(s.idle>=s.next){
  s.side*=-1;
  s.waveSide=Math.abs(Math.sin(yaw))>.15?-Math.sign(Math.sin(yaw)):s.side;
  s.phase=.001;s.next=s.idle+7+s.random()*4;
 }
 if(s.phase){
  s.phase+=dt;
  s.wave=Math.max(0,Math.min(1,s.phase/.32,(2-s.phase)/.34));
  if(s.phase>=2)s.phase=0;
 }else s.wave=Math.max(0,s.wave-dt*7);
}
export function challangColors(m){
 return m.palette?.length?m.palette:m.appearance.baseColor?[m.appearance.baseColor]:
  m.palette?['#e0f3f6']:[m.characterId==='peach'?'#fbc9b3':'#bfe0f2'];
}
export function facePoint(a,y){
 const z=Math.cos(a);
 if(z<.08)return null;
 const scale=Math.max(.26,z)**.6;
 const edge=Math.sqrt(104**2-(Math.abs(y)+8)**2)-11*scale-2;
 return {x:Math.sign(Math.sin(a))*Math.min(edge,99*Math.abs(Math.sin(a))),y,scale};
}
export function surfaceY(x,t,tilt,phase=0){
 return 39+x*tilt+Math.sin(x*.036+t*1.45+phase)*(1.2+Math.abs(tilt)*19)
  +.65*Math.cos(x*.059-t+phase);
}
const bubbleSkins=new Map();
function dropOval(c,x,y,rx,ry,ink,angle=0){
 c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=ink;c.fill();
}
function skinLayer(c,ink){
 const edge=c.createLinearGradient(-94,-56,93,52);
 ['#c5bef2','#ebbcd7','#ffc69e','#f6df97','#b9e3cd'].forEach((v,i)=>edge.addColorStop(i/4,v));
 const body=c.createRadialGradient(0,0,0,0,0,104);
 body.addColorStop(0,ink+'c3');body.addColorStop(.72,ink+'b9');body.addColorStop(1,ink+'ed');
 // Mask only the cached rim. A continuous falloff avoids concentric strokes.
 if(c.canvas?.ownerDocument?.createElement){
  c.save();
  dropOval(c,0,0,104,104,edge);
  c.globalCompositeOperation='destination-in';
  const mask=c.createRadialGradient(0,0,79,0,0,104);
  mask.addColorStop(0,'#ffffff00');mask.addColorStop(.55,'#ffffff38');mask.addColorStop(1,'#ffffffaa');
  c.fillStyle=mask;c.fillRect(-108,-108,216,216);
  c.globalCompositeOperation='destination-over';
  dropOval(c,0,0,104,104,body);c.restore();
 }else dropOval(c,0,0,104,104,body);
 c.strokeStyle=edge;c.lineWidth=3.5;c.stroke();
 dropOval(c,-52,-62,17,7.5,'#fffffff0',-.75);
 dropOval(c,-31,-82,4,3.4,'#ffffffde');
}
function membrane(c,ink){
 if(!c.canvas?.ownerDocument?.createElement)return skinLayer(c,ink);
 let tile=bubbleSkins.get(ink);
 if(!tile){
  tile=c.canvas.ownerDocument.createElement('canvas');tile.width=tile.height=648;
  const g=tile.getContext('2d');g.setTransform(3,0,0,3,324,324);skinLayer(g,ink);
  bubbleSkins.set(ink,tile);
 }
 c.drawImage(tile,-108,-108,216,216);
}
// The most recently mixed recipe has two transparent, independently drifting folds.
// Repaint the same backing sheet when switching bottles, even on a long walk.
let marbleSheet,marbleKey;
function waterFolds(c,inks,t,tilt){
 const doc=c.canvas?.ownerDocument;
 if(!doc?.createElement)return;
 const key=inks.join(',');
 if(key!==marbleKey){
  marbleSheet??=doc.createElement('canvas');
  marbleSheet.width=520;marbleSheet.height=400;
  const g=marbleSheet.getContext('2d');g.scale(2,2);
  const band=g.createLinearGradient(36,0,224,0);
  inks.forEach((v,i)=>band.addColorStop(i/(inks.length-1),v));
  g.fillStyle=band;g.fillRect(0,0,260,100);
  for(let j=0;j<2;j++)for(let i=0;i<inks.length;i++){
   const x=130-78+156*i/(inks.length-1)+Math.sin(i*2+j*3)*14;
   const y=55+Math.cos(i*2+j*3)*21,r=34+52/inks.length;
   const fold=g.createRadialGradient(x,y,2,x,y,r);
   fold.addColorStop(0,inks[i]);fold.addColorStop(.44,inks[i]+'ed');fold.addColorStop(1,inks[i]+'00');
   g.save();g.translate(0,j*100);g.fillStyle=fold;g.fillRect(0,0,260,100);g.restore();
  }
  marbleKey=key;
 }
 for(let j=0;j<2;j++){
  const x=Math.sin(t*.48+j*3)*14-tilt*47;
  c.drawImage(marbleSheet,0,j*200,520,200,x-130,10+Math.sin(t*.62+j*3)*5,260,100);
 }
}
function chalWater(c,inks,t,tilt){
 c.save();c.beginPath();c.arc(0,0,102.4,0,Math.PI*2);c.clip();
 function surface(far){
  c.beginPath();c.moveTo(-108,108);
  for(let x=-108;x<=108;x+=6)c.lineTo(x,surfaceY(x,t,tilt,far?1.7:0)-(far?5:0));
  c.lineTo(108,108);c.closePath();
 }
 surface(true);c.fillStyle='#fffc';c.fill();c.fillStyle=inks[0]+'70';c.fill();
 surface(false);c.fillStyle=inks[0];c.fill();c.strokeStyle='#fffef5';c.lineWidth=3;c.stroke();c.clip();
 if(inks.length>1)waterFolds(c,inks,t,tilt);
 for(let i=0;i<6;i++){
  const f=(t*.12+i*.37)%1,r=2.4+i%3*1.5;
  dropOval(c,-68+i*27+Math.sin(t+i*2)*5,104-f*65,r,r,'rgba(255,255,255,'+.64*Math.sin(f*Math.PI)+')');
 }
 c.restore();
}
function chalFace(c,yaw,shut,lift){
 function feature(a,y,draw){
  const p=facePoint(yaw+a,y);if(!p)return;
  c.save();c.translate(p.x,p.y);c.scale(p.scale,1);draw();c.restore();
 }
 for(const k of [-1,1]){
  feature(k*.53,-5,()=>dropOval(c,0,0,11,6.8,'#f5bdb7'));
  feature(k*.33,-19,()=>{
   if(shut>.8){
    c.strokeStyle='#4d3440';c.lineWidth=2.5;c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(0,5,6,0);c.stroke();
   }else{
    dropOval(c,0,0,6,7.8*(1-shut),'#4d3440');
    if(shut<.3)dropOval(c,1.8,-2.8,2.1,2.4,'white');
   }
  });
 }
 feature(0,-10,()=>{
  if(lift>.45)return dropOval(c,0,0,3.6,4,'#7a5160');
  c.strokeStyle='#7a5160';c.lineWidth=2.2;c.beginPath();c.moveTo(-5.6,0);
  c.quadraticCurveTo(-2.8,5,0,0);c.quadraticCurveTo(2.8,5,5.6,0);c.stroke();
 });
}
// Hand depth changes continuously. The back portion is clipped out of the body,
// even though the membrane itself is transparent.
export function handPose(k,yaw,walk,lift,s,blocked=false){
 const side=Math.sin(yaw),front=Math.cos(yaw),f=k*front;
 const up=!blocked&&k===(s.waveSide??s.side)?s.wave:0;
 const q=.45+up*(1.95+.3*Math.sin(s.phase*7.5));
 const x=103*f+(18*Math.sin(q)-8)*f+walk*k*side*13;
 const y=4+18*Math.cos(q)+walk*k*5;
 const depth=-k*side;
 const inner=depth>=-1e-8?1:Math.max(0,1+depth/.15);
 const reach=lift*Math.max(0,1-3*s.wave)*Math.min(1,Math.max(0,(front+.25)*5))*inner;
 return {x,y,inner,reach,angle:-q*f};
}
export function positionHand(hand,k,yaw,rx,ry,radius){
 const f=k*Math.cos(yaw),side=Math.sin(yaw);
 // In profile the projected ring comes up level with the eyes. Keep the grip below the mouth.
 const grip=Math.max(17,ry+radius*1.24);
 return {...hand,x:hand.x+(rx+(f*.88-side*.42)*radius-hand.x)*hand.reach,
  y:hand.y+(grip-hand.y)*hand.reach,angle:hand.angle*(1-hand.reach)};
}

export function drawFriend(m){
 const ch=getCharacter(m.characterId),s=m.challang??=newChallang();
 const blocked=m.portrait,inks=challangColors(m),yaw=m.heading-m.yaw;
 const front=Math.cos(yaw),side=Math.sin(yaw),walk=m.moving?Math.sin(m.walk):0;
 const center=this.project({x:m.x,y:.9+Math.abs(walk)*.024,z:m.z});
 const ring=this.project(m.ring());
 if(!center||!ring)return;
 const unit=.78*center.scale/104,c=this.ctx;
 this.shadow?.({x:m.x,y:.01,z:m.z},.72,.13,'#654362');
 this.queue.push({d:center.d,draw:()=>{
  c.save();c.translate(center.x,center.y);c.scale(unit,unit);c.lineCap='round';
  const limb=(x,y,w,h,a=0)=>{
   dropOval(c,x,y,w,h,ch.body,a);c.strokeStyle='#ab74894d';c.lineWidth=1.7;c.stroke();
  };
  for(const k of [-1,1])limb(k*(34*front+side*(10+walk*11)),108-Math.max(0,k*walk)*7,19,12);
  const rx=(ring.x-center.x)/unit,ry=(ring.y-center.y)/unit;
  const radius=getShape(m.appearance.shapeId).hoopRadius*ring.scale/unit;
  const hands=[-1,1].map(k=>positionHand(handPose(k,yaw,walk,m.lift,s,blocked),k,yaw,rx,ry,radius));
  const drawHand=h=>limb(h.x,h.y,11,18,h.angle);
  for(const hand of hands){
   if(hand.inner===1||Math.hypot(hand.x,hand.y)<84)continue;
   c.save();c.beginPath();c.rect(-180,-180,360,360);
   c.moveTo(104,0);c.arc(0,0,104,0,Math.PI*2);c.clip('evenodd');
   drawHand(hand);c.restore();
  }
  membrane(c,ch.body);
  const t=s.reduced?0:s.time;
  chalWater(c,inks,t,s.tilt);
  chalFace(c,yaw,blocked?0:s.shut,m.lift);
  if(front>-.1){
   c.save();c.globalAlpha*=Math.min(1,(front+.1)*8);
   c.strokeStyle='#e3b578';c.lineWidth=2.45;c.beginPath();
   for(let i=-7;i<=7;i++){
    const a=i*.06+yaw;if(Math.cos(a)<.05)continue;
    c.lineTo(100*Math.sin(a),12+16*Math.cos(i*Math.PI/14));
   }
   c.stroke();
   if(front>.05){
    const near=Math.max(-radius,Math.min(radius,28-ry));
    c.beginPath();c.moveTo(100*side,28);c.lineTo(rx,ry+near);c.stroke();
   }
   c.save();c.translate(rx,ry);c.scale(Math.max(.44,front),1);
   shapePath(c,m.appearance.shapeId,radius);
   c.strokeStyle='#efb867';c.lineWidth=3.45;c.lineJoin='round';c.stroke();
   c.restore();
   const bx=rx-14*s.tilt,by=ry+radius+5;
   dropOval(c,bx,by,10.5,10.5,m.appearance.baseColor??inks[0]);c.strokeStyle='#7a90a877';c.lineWidth=1.4;c.stroke();
   dropOval(c,bx-3,by-4,2.8,2.3,'white');c.restore();
  }
  for(const hand of hands){
   if(!hand.inner)continue;
   if(hand.inner<1){
    c.save();c.beginPath();c.arc(0,0,104,0,Math.PI*2);c.clip();c.globalAlpha*=hand.inner;
   }
   drawHand(hand);
   if(hand.inner<1)c.restore();
  }
  const x=18+Math.sin(t*1.3)*5-s.tilt*30,y=-130+Math.sin(t*1.9)*3;
  dropOval(c,x,y,11,11,'#ffffff55');c.strokeStyle='#c9bdf2';c.lineWidth=1.8;c.stroke();
  dropOval(c,x-4,y-4,2.6,1.6,'white',-.6);
  c.restore();
 }});
}
