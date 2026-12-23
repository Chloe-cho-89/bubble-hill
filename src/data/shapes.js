import { CONFIG } from '../config.js';
function contour(count,point){
 return Array.from({length:count},(_,i)=>point(i*2*Math.PI/count,i));
}
function shape(id,name,free,points){
 return Object.freeze({id,name,free,points,hoopRadius:CONFIG.hoopRadius});
}
// Match landmarks by distance along the perimeter, starting at twelve o'clock.
// Smooth both sides of the closed seam so the heart tip never forms a miter.
function roundedOutline(raw,sigma){
 const n=180,length=[0];
 raw.forEach(([x,y],i)=>{
  const [u,v]=raw[(i+1)%raw.length];
  length.push(length[i]+Math.hypot(x-u,y-v));
 });
 let j=0;
 const samples=contour(n,(_,i)=>{
  const d=length.at(-1)*i/n;
  while(length[j+1]<d)j++;
  const a=raw[j],b=raw[(j+1)%raw.length],q=(d-length[j])/(length[j+1]-length[j]||1);
  return [a[0]+q*(b[0]-a[0]),a[1]+q*(b[1]-a[1])];
 });
 const weights=Array.from({length:53},(_,k)=>Math.exp(-.5*((k-26)/sigma)**2));
 const smooth=samples.map((_,i)=>{
  let x=0,y=0;
  weights.forEach((w,k)=>{const p=samples[(i+k-26+n)%n];x+=p[0]*w;y+=p[1]*w;});
  return [x,y];
 });
 const xs=smooth.map(p=>p[0]),ys=smooth.map(p=>p[1]);
 const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
 const scale=Math.max(Math.max(...xs)-cx,Math.max(...ys)-cy);
 return smooth.map(([x,y])=>[(x-cx)/scale,(y-cy)/scale]);
}
export const SHAPES=Object.freeze({
 circle:shape('circle','동그라미',true,contour(48,t=>[Math.cos(t),Math.sin(t)])),
 heart:shape('heart','하트',false,roundedOutline(contour(360,t=>[1.04*Math.sin(t)**3,
  -(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/15.2]),8.5)),
 star:shape('star','별',false,roundedOutline(contour(10,(t,i)=>{
  const r=i%2?.47:1;return [Math.sin(t)*r,-Math.cos(t)*r];
 }),5.6)),
 cat:shape('cat','고양이',false,roundedOutline(contour(360,t=>{
  const d=Math.abs(Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))-.62);
  const r=.84+.5*Math.max(0,1-d/.33);
  return [Math.sin(t)*r*1.1,-Math.cos(t)*r*.93];
 }),3.6))
});
export const SHAPE_FEELS=Object.freeze({puff:'통통 방울',inside:'방울 속 모양',morph:'변신 방울'});
const feelKey='bubble-hill.shape-feel.v1';
export function shapePreference(storage){
 let value='morph';
 try{
  const stored=storage?.getItem(feelKey);
  if(Object.hasOwn(SHAPE_FEELS,stored))value=stored;
 }catch{}
 return {get value(){return value;},set(id){
  if(!Object.hasOwn(SHAPE_FEELS,id))return;
  value=id;
  try{storage?.setItem(feelKey,id);}catch{}
 }};
}
export function getShape(id){return Object.hasOwn(SHAPES,id)?SHAPES[id]:SHAPES.circle;}
export function playableShape(id){const chosen=getShape(id);return chosen.free?chosen:SHAPES.circle;}
export function shapePath(ctx,id,r){
 const shape=getShape(id);
 ctx.beginPath();
 if(shape.id==='circle'){ctx.arc(0,0,r,0,2*Math.PI);return;}
 shape.points.forEach(([x,y],i)=>{if(i)ctx.lineTo(x*r,y*r);else ctx.moveTo(x*r,y*r);});
 ctx.closePath();
}
