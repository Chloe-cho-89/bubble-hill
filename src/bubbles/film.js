import { shapePath,getShape } from '../data/shapes.js';
import { SOAP_COLORS } from '../data/soap-colors.js';
const neutralRim=SOAP_COLORS.map(c=>c.color);
// Rounded films use a small shared set of prepainted membranes. Drift and
// sparkles are separate, so the cache never depends on the animation clock.
const filmCircle=Array.from({length:180},(_,i)=>[Math.sin(i*Math.PI/90),-Math.cos(i*Math.PI/90)]);
const filmGlints={circle:[148,164,62,74],heart:[134,158,28,40],star:[136,146,58,66],cat:[131,145,0,0]};
const filmTiles=new Map();
const filmMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export function puffProgress(age,reduced=false){
 const u=Math.max(0,Math.min(1,(age-1.7)/1.3));
 if(u===1)return 1;
 return reduced?u*u*(3-2*u):1-Math.exp(-5*u)*Math.cos(9*u);
}
function filmOutline(id,amount){
 if(!amount)return filmCircle;
 const points=getShape(id).points;
 if(amount===1)return points;
 return points.map(([x,y],i)=>{
  const [a,b]=filmCircle[i];return [a+(x-a)*amount,b+(y-b)*amount];
 });
}
function traceFilm(c,points,r){
 c.beginPath();c.moveTo(points[0][0]*r,points[0][1]*r);
 for(let i=1;i<points.length;i++)c.lineTo(points[i][0]*r,points[i][1]*r);
 c.closePath();
}
function pearlGlint(c,points,r,id,amount){
 const [a,b,d,e]=filmGlints[id].map((v,i)=>Math.round(filmGlints.circle[i]+(v-filmGlints.circle[i])*Math.min(1,amount)));
 c.beginPath();
 for(const sign of [1,-1])for(let i=a;i<=b;i++){
  const j=sign===1?i:a+b-i;
  const w=.8+sign*.045*Math.sin(Math.PI*(i-a)/(b-a));
  c.lineTo(points[j][0]*w*r,points[j][1]*w*r);
 }
 c.closePath();c.fillStyle='#fffffff0';c.fill();
 if(e>d&&id!=='cat'){
  c.beginPath();
  for(let j=d;j<=e;j++)c.lineTo(points[j][0]*r*.8,points[j][1]*r*.8);
  c.strokeStyle='#ffffffa0';c.lineWidth=r*.033;c.stroke();
 }
}
function paintMembrane(c,points,r,inks,id,amount,small){
 c.save();c.lineJoin=c.lineCap='round';traceFilm(c,points,r);
 const light=c.createRadialGradient(-.2*r,-.3*r,.1*r,0,0,1.1*r);
 light.addColorStop(0,'#ffffff0c');light.addColorStop(.72,'#ffffff1c');light.addColorStop(1,'#ffffff48');
 c.fillStyle=light;c.fill();
 const tint=c.createLinearGradient?.(-r,-r,r,r);
 const colors=inks.length===1?[inks[0],'#fbd3c4',inks[0],'#cfe9f0',inks[0]]:inks;
 colors.forEach((ink,i)=>tint?.addColorStop(i/(colors.length-1),ink));
 c.save();c.clip();
 for(const [w,a] of [[.46,.08],[.34,.13],[.23,.18],[.13,.22],[.07,.23]]){
  c.globalAlpha=a;c.strokeStyle=tint??inks[0];c.lineWidth=r*w;c.stroke();
 }
 c.restore();
 c.strokeStyle='#ffffff96';c.lineWidth=r*(small?.15:.085);c.stroke();
 c.strokeStyle=tint??inks[0];c.lineWidth=r*(small?.087:.045);c.stroke();
 pearlGlint(c,points,r,amount===0?'circle':id,amount);c.restore();
}
function stampMembrane(c,id,amount,r,inks){
 const step=Math.round(amount*48),ratio=step/48;
 const doc=c.canvas?.ownerDocument;
 if(!doc?.createElement){
  const points=filmOutline(id,ratio);paintMembrane(c,points,r,inks,id,ratio);return points;
 }
 const small=r<27;
 const size=small?96:r<=88?224:step===0||step===48?640:384;
 const key=[step?id:'circle',step,size,...inks].join('/');
 let tile=filmTiles.get(key);
 if(tile)filmTiles.delete(key);
 else{
  // Bound storage even when switching between many stored soaps.
  if(filmTiles.size>=36){
   const oldest=filmTiles.keys().next().value;
   tile=filmTiles.get(oldest);filmTiles.delete(oldest);
  }else tile={canvas:doc.createElement('canvas')};
  tile.canvas.width=tile.canvas.height=size;
  const g=tile.canvas.getContext('2d');g.translate(size/2,size/2);
  tile.points=filmOutline(id,ratio);
  paintMembrane(g,tile.points,size/2.24,inks,id,ratio,small);
 }
 filmTiles.set(key,tile);
 c.drawImage(tile.canvas,-1.12*r,-1.12*r,2.24*r,2.24*r);
 return tile.points;
}
function shapeDetails(c,id,r,t,opacity){
 if(r<18||opacity<=0)return;
 c.save();c.globalAlpha*=opacity;c.lineCap='round';
 if(id==='cat'){
  c.strokeStyle='#ffffffe6';c.lineWidth=r*.032;c.beginPath();
  for(const sign of [-1,1])for(const j of [0,1]){
   c.moveTo(sign*r*.44,r*(.2+j*.15));
   c.quadraticCurveTo(sign*r*.58,r*(.17+j*.17),sign*r*.7,r*(.17+j*.21));
  }
  c.moveTo(-r*.12,r*.2);c.quadraticCurveTo(-r*.06,r*.29,0,r*.2);
  c.quadraticCurveTo(r*.06,r*.29,r*.12,r*.2);c.stroke();
 }
 const sites=id==='cat'?[[.1,-.3],[-.2,-.08],[.28,.52]]:[[.18,-.28],[-.21,.05],[.02,.36]];
 sites.forEach(([x,y],i)=>{
  const pulse=.5+.5*Math.sin(t*1.6+i*2),s=r*(.034+.042*pulse);
  c.save();c.globalAlpha*=.35+.6*pulse;c.translate(x*r,y*r);
  c.fillStyle='#fff';c.beginPath();c.moveTo(0,-s);
  for(let j=0;j<4;j++){c.quadraticCurveTo(0,0,s,0);c.rotate(Math.PI/2);}
  c.fill();c.restore();
 });c.restore();
}
function shapedFilm(c,r,color,material,time,id,feel,age,reduced){
 const inks=Array.isArray(color)&&color.length?color:typeof color==='string'?[color]:neutralRim;
 const t=reduced?0:time,inside=feel==='inside';
 const amount=inside?0:feel==='puff'?1:puffProgress(age,reduced);
 c.save();
 const q=reduced?0:Math.sin(t*1.5)*(inside?.006:.018);
 c.scale(1+q,1-q);c.rotate(Math.sin(t*.6)*.042);
 const points=stampMembrane(c,id,amount,r,inks);
 if(inside){
  c.save();c.translate(r*.055*Math.sin(t*.7),r*(.03+.055*Math.cos(t*.9)));
  c.rotate(Math.sin(t*.5)*.14);
  const inner=inks.length>1?[...inks.slice(1),inks[0]]:[neutralRim[(neutralRim.indexOf(inks[0])+4)%5]];
  stampMembrane(c,id,1,r*.52,inner);shapeDetails(c,id,r*.52,t,1);c.restore();
 }else shapeDetails(c,id,r,t,Math.min(1,Math.max(0,(amount-.5)*2)));
 if(dustColors[material]&&r>=14){
  c.save();traceFilm(c,points,r);c.clip();c.globalAlpha*=.72;
  motes(c,r,material,t);c.restore();
 }
 c.restore();
}
const dustColors={

 glitter:['#fffced','#fff19c'],slime:['#6dd6b0','#b6f7db'],aurora:['#80e5d6','#e2a7f2','#95c5ff']
};
export function filmBand(c,r,color,time,shapeId){
 const colors=Array.isArray(color)&&color.length?color:typeof color==='string'?[color]:neutralRim;
 const band=c.createConicGradient?.(time*.06-.8,0,0)??c.createLinearGradient?.(-r,0,r,0);
 colors.forEach((ink,i)=>band?.addColorStop(i/colors.length,ink));
 band?.addColorStop(1,colors[0]);
 const width=Math.min(r*.32,Math.max(1.55,Math.min(3.8,r*.05)));
 c.lineJoin='round';
 shapePath(c,shapeId,r);
 c.strokeStyle='#ffffff60';c.lineWidth=width*1.75;c.stroke();
 c.strokeStyle=band??colors[0];c.lineWidth=width;c.stroke();
 // Always keep a positive inner radius for distant bubbles and small samples.
 shapePath(c,shapeId,r-width*.7);
 c.strokeStyle='#ffffff94';c.lineWidth=Math.min(r*.2,Math.max(.65,width*.24));c.stroke();
}
function motes(c,r,id,time){
 const inks=dustColors[id];
 if(!inks)return;
 const n=r<25?5:13;
 for(let i=0;i<n;i++){
  const phase=i*2.4,t=time*.38+phase,d=r*Math.sqrt((i+.4)/n)*.79;
  const x=Math.sin(phase)*d+.05*r*Math.cos(t),y=Math.cos(phase)*d+.075*r*Math.sin(t);
  const pulse=.6+.32*Math.sin(t*2.1),s=Math.max(1,r*(.036+.042*pulse));
  c.save();c.globalAlpha*=.5+.5*pulse;c.translate(x,y);c.scale(s,s);
  c.fillStyle=id==='aurora'?'hsl('+(208+73*Math.sin(t))+' 94% 78%)':inks[i%inks.length];
  const dot=(a,b,k)=>{c.beginPath();c.arc(a,b,k,0,Math.PI*2);c.fill();};
  if(id==='glitter'){
   c.beginPath();
   for(let j=0;j<8;j++){const a=j*Math.PI/4,l=j%2?.29:1.26;c.lineTo(Math.cos(a)*l,Math.sin(a)*l);}
   c.fill();
  }else{
   dot(0,0,.86);
   if(id==='slime'){c.fillStyle='#ffffffdc';dot(-.26,-.33,.24);}
  }
  c.restore();
 }
}
// Shared by flying bubbles, shape samples, and animated effect buttons.
export function drawFilm(c,r,color,strength='soft',material='basic',time=0,shapeId='circle',band=true,feel='puff',age=time,reduced=filmMotion?.matches){
 if(!(r>0))return;
 if(shapeId!=='circle'&&getShape(shapeId).id!=='circle'){
  shapedFilm(c,r,color,material,time,shapeId,feel,age,reduced);return;
 }
 const effects=Object.hasOwn(dustColors,material)?[material]:[];
 c.save();
 if(effects.length){
  c.save();c.shadowColor=dustColors[effects[0]][0];c.shadowBlur=Math.min(24,r*.27);
  shapePath(c,shapeId,r);c.strokeStyle='#fff8e7bb';c.lineWidth=Math.max(1,r*.046);c.stroke();c.restore();
 }
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,'#ffffff04');g.addColorStop(.78,'#ffffff0a');g.addColorStop(.92,'#ffffff36');g.addColorStop(1,'#fffef1af');
 c.save();shapePath(c,shapeId,r);c.fillStyle=g;c.fill();c.clip();
 for(const id of effects)motes(c,r,id,time);
 c.fillStyle='#ffffffde';c.beginPath();c.ellipse(-.42*r,-.53*r,.19*r,.067*r,-.61,0,Math.PI*2);c.fill();
 c.beginPath();c.arc(.49*r,.47*r,r*.041,0,Math.PI*2);c.fill();c.restore();
 if(band)filmBand(c,r,color,time,shapeId);
 c.restore();
}
