import { hatch } from '../art/pencil.js';
// One ellipse for the glaze, the water and the input transform.
export function soapDish(w,h){
 const rx=w*.45,ry=Math.min(rx*.79,h*.405);
 return {x:w/2,y:h*.505,rx,ry};
}
function drawStirGuide(c,a,b,progress){
 const angle=Math.PI*(2*progress-1),x=a*.43,y=b*.43;
 c.save();
 c.globalAlpha=Math.min(1,(1-progress)*6);
 c.beginPath();c.ellipse(0,0,x,y,0,0,2*Math.PI);
 c.strokeStyle='#89635ca8';c.lineWidth=1.6;c.setLineDash?.([3,5]);c.stroke();c.setLineDash?.([]);
 c.translate(x*Math.cos(angle),y*Math.sin(angle));c.rotate(-.26);
 c.beginPath();c.arc(0,0,7,0,2*Math.PI);c.strokeStyle='#fffdf5';c.lineWidth=2;c.stroke();
 c.beginPath();c.moveTo(-3,14);c.lineTo(-3,0);
 c.bezierCurveTo(-3,-5,3,-5,3,0);c.lineTo(3,8);
 for(let i=0;i<3;i++){
  const u=3+i*5,v=8+i*2;
  c.bezierCurveTo(u+1,v-3,u+5,v-2,u+5,v+2);
 }
 c.bezierCurveTo(18,28,14,30,8,30);
 c.bezierCurveTo(2,30,-3,26,-11,16);
 c.bezierCurveTo(-14,11,-9,9,-3,14);
 c.closePath();c.fillStyle='#fff6de';c.fill();c.strokeStyle='#82595a';c.lineWidth=1.7;c.stroke();c.restore();
}
export function drawSoap(c,m,w,h,guide=null){
 const {x,y,rx,ry}=soapDish(w,h),tau=2*Math.PI;
 const oval=(cx,cy,a,b,fill,edge,l=1)=>{
  c.beginPath();c.ellipse(cx,cy,a,b,0,0,tau);
  if(fill){c.fillStyle=fill;c.fill();}
  if(edge){c.lineWidth=l;c.strokeStyle=edge;c.stroke();}
 };
 const line=(ax,ay,bx,by,color,size)=>{
  c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.lineWidth=size;c.strokeStyle=color;c.stroke();
 };
 const wash=(a,b,...colors)=>{
  const g=c.createLinearGradient(0,a,0,b);
  if(!g)return colors[0];
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
 };
 c.clearRect(0,0,w,h);c.save();c.lineCap='round';c.translate(x,y);
 const depth=Math.min(12,ry*.13);
 oval(1,depth+4,rx,ry,'#ac795a21');
 oval(0,depth,rx,ry, wash(0,ry,'#fff7db','#eed1ae','#d8aa90'),'#b5827066');
 oval(0,0,rx,ry,wash(-ry,ry,'#fffdf0','#fff1d8','#fff9ed'),'#c6978066',1.3);
 c.save();c.clip();hatch(c,-rx,-ry,rx*2,ry*2,.46);c.restore();
 oval(0,-1,rx-5,ry-4,null,'#e9ba9766',1.3);
 const a=rx*.895,b=ry*.86;
 oval(0,0,a,b,wash(-b,b,'#ccb3a4','#fae5c9','#fff7df'),'#dfbf9f');
 c.save();c.clip();
 const pouring=m.phase==='bottle',colors=pouring?[...m.colors,m.chosen.color]:m.colors;
 const amount=colors.length-(pouring?1-Math.max(0,(m.pour-.78)/.22):0);
 const swirl=m.swirl??0,marble=m.marble??swirl;
 c.save();c.scale(a,b);
 oval(0,0,1,1,'#cde5e584');
 if(amount>0){
  // Adjacent spiral sectors meet at the same curve, even after five full turns.
  const bend=1.9+3.4*m.blend;
  const strand=(start,i)=>{
   const r=i/48,t=start+bend*(1-r)+.18*Math.sin(8*r+marble*.12);
   c.lineTo(r*Math.cos(t),r*Math.sin(t));
  };
  c.fillStyle=colors[0];c.fillRect(-1,-1,2,2);
  for(let i=1;i<amount;i++){
   const t=marble*.185+i*tau/amount,end=marble*.185+Math.min(i+1,amount)*tau/amount;
   c.beginPath();
   for(let k=0;k<=48;k++)strand(t,k);
   c.arc(0,0,1,t+.18*Math.sin(8+marble*.12),end+.18*Math.sin(8+marble*.12));
   for(let k=48;k>=0;k--)strand(end,k);
   c.fillStyle=colors[i];c.fill();
   c.beginPath();for(let k=0;k<=48;k++)strand(t,k);
   c.strokeStyle='#fffdf789';c.lineWidth=.014;c.stroke();
  }
 }
 c.restore();
 oval(0,0,a,b,wash(-b,b,'#97718235','#fff8e316','#fffcee60'));
 for(const [angle,len,r] of [[3.65,.78,.87],[4.55,.2,.87],[.42,.88,.93],[2.7,.32,.92]]){
  c.beginPath();c.ellipse(0,0,a*r,b*r,0,angle,angle+len);c.lineWidth=2.6;c.strokeStyle='#fffef1cc';c.stroke();
 }
 for(let i=0;i<13;i++){
  const t=i*2.4,r=.73+.17*Math.sin(i*4),size=1.8+i%4;
  oval(a*r*Math.cos(t),b*r*Math.sin(t),size,size*.84,'#ffffff30','#fffdf1b0');
 }
 if(m.ripple>0){
  c.save();c.globalAlpha=m.ripple;
  for(let i=0;i<4;i++){
   const r=.23+.17*i+.05*(1-m.ripple),t=swirl-i*.66;
   c.beginPath();c.ellipse(0,0,a*r,b*r,0,t,t+2.7);c.strokeStyle='#fffdf0cf';c.lineWidth=2;c.stroke();
  }
  c.restore();
 }
 c.restore();
 if(pouring){
  const t=Math.min(1,Math.max(0,(m.pour-.18)/.6)),tilt=1.94*Math.min(1,m.pour*6);
  const bx=-a*.7,by=-b*.8;
  c.save();c.translate(bx,by);c.rotate(tilt);c.fillStyle='#fffbef';c.strokeStyle='#98766b';c.lineWidth=1.5;
  c.beginPath();c.moveTo(-6,-21);c.lineTo(-6,-13);c.bezierCurveTo(-8,-8,-21,-7,-20,7);
  c.bezierCurveTo(-19,24,18,24,20,7);c.bezierCurveTo(21,-7,8,-8,6,-13);c.lineTo(6,-21);c.closePath();c.fill();c.stroke();c.clip();
  c.rotate(-tilt);c.fillStyle=m.chosen.color;c.fillRect(-32,1+m.pour*3,64,30);c.restore();
  if(t<1)oval((bx+21*Math.sin(tilt))*(1-t),(by-21*Math.cos(tilt))*(1-t*t),4,6,m.chosen.color);
 }else{
  const t=m.wandAngle??-.38,px=a*.61*Math.cos(t),py=b*.61*Math.sin(t);
  const dx=Math.min(32,rx*.26),dy=Math.min(60,ry*.61,py+y-6);
  line(px-7,py+13,px,py,'#99725e77',7);
  oval(px,py,12,4,null,'#fffdf2cc',1.5);
  line(px,py,px+dx,py-dy,'#96644f',10);
  line(px,py,px+dx,py-dy,'#db9d72',8);
  line(px-1,py-3,px+dx-2,py-dy,'#ffe0aa',2);
  oval(px+dx,py-dy,4,3,'#f8d6a4');
  if(guide!==null)drawStirGuide(c,a,b,guide);
 }
 c.restore();
}
