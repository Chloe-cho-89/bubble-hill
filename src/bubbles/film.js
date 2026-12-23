import { shapePath } from '../data/shapes.js';
import { SOAP_COLORS } from '../data/soap-colors.js';
const neutralRim=SOAP_COLORS.map(c=>c.color);
const dustColors={
 star:['#fff4ad','#efae42'],heart:['#ff93a9','#e96988'],cat:['#cf92ab','#a57789'],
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
  if(id==='cat'){
   dot(0,.36,.57);for(let j=0;j<4;j++)dot((j-1.5)*.49,Math.abs(j-1.5)*.34-.91,.22);
  }else if(id==='star'||id==='heart'){
   shapePath(c,id,1);c.fill();
  }else if(id==='glitter'){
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
export function drawFilm(c,r,color,strength='soft',material='basic',time=0,shapeId='circle',band=true){
 if(!(r>0))return;
 const effects=[shapeId,material].filter(id=>dustColors[id]);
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
