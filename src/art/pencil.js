// Baked transparent pencil grain. Never apply to the bubble or photo compositing pass.
const pencilSheet=typeof Image==='function'?new Image():null;
if(pencilSheet)pencilSheet.src='assets/pencil/grain.png';
const graphite='#764e60',pencilTau=2*Math.PI;
const printCache=new Map(),paperPatterns=new WeakMap();
export function hatch(ctx,x,y,w,h,alpha=.65){
 if(!pencilSheet?.naturalWidth||!ctx.createPattern)return;
 let fill=paperPatterns.get(ctx);
 if(!fill){
  fill=ctx.createPattern(pencilSheet,'repeat');
  if(!fill)return;
  fill.setTransform(new DOMMatrix().scale(.56));
  paperPatterns.set(ctx,fill);
 }
 ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);ctx.restore();
}
export function pencilSeed(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
export function washPath(c,fill,x,y,w,h,density=.72){
 c.fillStyle=fill;c.fill();c.save();c.clip();hatch(c,x,y,w,h,density);c.restore();
}
export function pigment(c,x,y,rx,ry,fill,edge=false,uneven=false){
 c.beginPath();
 if(uneven){
  for(let j=0;j<80;j++){
   const a=j*pencilTau/80,t=1+.028*Math.sin(3*a)+.019*Math.cos(5*a)+.009*Math.sin(11*a);
   c.lineTo(x+rx*t*Math.cos(a),y+ry*t*Math.sin(a));
  }
  c.closePath();
 }else c.ellipse(x,y,rx,ry,0,0,pencilTau);
 washPath(c,fill,x-rx*1.1,y-ry*1.1,rx*2.2,ry*2.2,uneven?.67:.42);
 if(edge){c.strokeStyle=graphite;c.lineWidth=Math.max(.85,rx*.027);c.stroke();}
}
const sunsetHill=Object.freeze({
 id:"sunset",orbWidth:2.3,orbHeight:2.25,
 treeLight:'#ffefcb',
 treeShade:'#879979',
 twig:'#fff1cda3',
 sky:['#bfd7e6','#e8d2dc','#ffd5b5','#ffecc8'],
 halo:'#fff9cf',
 fade:'#fff6da00',
 orb:'#fff1be',
 cloud:'#fff2da',
 layers:['#c8b9d1','#edb6ae','#d2dab8','#b8c6a3'],
 grove:'#aab99e',
 grass:'#75856773',
 post:'#ac8268',
 board:'#dcba98',
 stones:'#e8e3c8',
 flowers:['#fff1cb','#f5b6b3','#d9c6ef'],
 treeLeft:'#abc198',
 treeRight:'#97b59a',
 rock:'#c7b8ba',
 pebble:'#dfc9b6',
 bush:'#e7b4a3'
});
const nightHill=Object.freeze({
 id:"night",orbWidth:1.9,orbHeight:1.86,
 treeLight:'#c9d0e2',
 treeShade:'#566f80',
 twig:'#e6e8f5a0',
 sky:['#56649b','#8580b8','#b99ac6','#e3b8c6'],
 halo:'#fff4cfb0',
 fade:'#fff4cf00',
 orb:'#fff3cd',
 cloud:'#a9a4d0',
 layers:['#827cb0','#a583ab','#8199a8','#728e98'],
 grove:'#66808c',
 grass:'#5b758073',
 post:'#80687e',
 board:'#b99bab',
 stones:'#b9bcd2',
 flowers:['#fff3d2','#e9b3cb','#cfc4f3'],
 treeLeft:'#7f9dab',
 treeRight:'#718fa3',
 rock:'#8f8aad',
 pebble:'#a79bb8',
 bush:'#a48bb6'
});
export function hillTones(id){return id==='night'?nightHill:sunsetHill;}

function pencilStamp(kind,ink,tones){
 const key=tones.id+kind+ink;
 if(printCache.has(key))return printCache.get(key);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
 const c=canvas.getContext('2d');c.scale(2,2);c.translate(48,48);
 const oval=(x,y,a,b,color,edge=false)=>pigment(c,x,y,a,b,color,edge,true);
 const line=(x,y,u,v,color,weight)=>{c.strokeStyle=color;c.lineWidth=weight;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();};
 if(kind==='tree'){
  line(0,44,-2,-8,'#916855',5);line(1,37,-1,-8,'#d8a786',1.6);
  const shade=c.createLinearGradient(-15,-34,20,16);
  shade.addColorStop(0,tones.treeLight);shade.addColorStop(.32,ink);shade.addColorStop(1,tones.treeShade);
  oval(-5,-11,30,31,shade);oval(15,-3,20,21,shade);
  line(0,27,-3,-10,'#825766bd',1.45);line(-1,14,11,1,'#825766ac',1.2);line(-2,6,-14,-4,'#825766ac',1.2);
  for(let i=0;i<7;i++){const y=-22+Math.sin(i*4)*5;line(-21+i*5,y,-17+i*5,y-6,tones.twig,2.4);}
 }else if(kind==='rock'){
  oval(0,6,42,30,ink,true);
  for(let i=0;i<6;i++)line(-28+i*6,-4-i,-22+i*6,-12-i,'#fff6dd82',2);
  line(13,20,20,15,'#81676d65',1.8);
 }else if(kind==='cloud'){
  oval(-22,4,21,14,ink);oval(-2,-5,21,21,ink);oval(20,1,23,16,ink);oval(0,9,32,11,ink);
 }else if(kind==='flower'){
  line(0,41,2,-5,'#819272',5);oval(-10,20,12,6,'#99aa7e');
  for(let i=0;i<5;i++)oval(Math.sin(i*1.257)*17,-11+Math.cos(i*1.257)*16,11,12,ink);
  oval(1,-10,8,8,'#edb065');
 }else oval(0,0,41,41,ink);
 if(pencilSheet?.naturalWidth)printCache.set(key,canvas);
 return canvas;
}
export function stamp(c,kind,x,y,w,h,color,tones=sunsetHill){
 if(typeof document==='undefined'||!document.createElement||!pencilSheet)return;
 c.drawImage(pencilStamp(kind,color,tones),x-w/2,y-h/2,w,h);
}
export function pencilReady(fn){if(pencilSheet&&!pencilSheet.complete)pencilSheet.addEventListener('load',fn,{once:true});}
export function paperLandscape(c,w,h,title=false,tones=sunsetHill){
 const rnd=pencilSeed(119),base=title?.58:.45,view=title?w:w/3;
 // Only repeat the part of a stamp that crosses the wrap meridian.
 const wrapStamp=(x,extent,draw)=>{
  draw(x);
  if(!title&&x<extent)draw(x+w);
  if(!title&&x+extent>w)draw(x-w);
 };
 const grad=c.createLinearGradient(0,0,0,h*.82);
 tones.sky.forEach((v,i)=>grad.addColorStop(i/3,v));
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 const sx=view*(title?.71:.25),sy=h*(title?.25:.31),r=Math.min(view,h)*.067;
 wrapStamp(sx,r*4.7,x=>{
  const glow=c.createRadialGradient(x,sy,0,x,sy,r*4.7);
  glow.addColorStop(0,tones.halo);glow.addColorStop(1,tones.fade);
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  stamp(c,'sun',x,sy,r*tones.orbWidth,r*tones.orbHeight,tones.orb,tones);
 });
 if(tones===nightHill){
  const star=pencilSeed(77);
  c.save();c.fillStyle='#fff6d6';
  for(let i=0;i<150;i++){
   const x=star()*w,y=star()*h*.43,q=.55+star()*star()*1.7;
   c.globalAlpha=.55+star()*.4;
   wrapStamp(x,q*2.1,u=>{
    c.beginPath();
    if(q>1.3){
     for(let k=0;k<8;k++){
      const a=k*Math.PI/4,d=k%2?q*.7:q*2.1;
      c.lineTo(u+Math.sin(a)*d,y+Math.cos(a)*d);
     }
    }else c.arc(u,y,q,0,pencilTau);
    c.fill();
   });
  }
  c.restore();
 }
 hatch(c,0,0,w,h,.135);
 const size=Math.min(view,1.2*h);
 const clouds=title?[[.14,.216,1],[.88,.15,.79],[.42,.09,.59],[.8,.342,.69]]:
  [[.991,.23,1],[.14,.12,.59],[.26,.34,.69],[.31,.15,.89],[.43,.24,1.1],[.52,.08,.89],[.59,.29,.81],[.714,.19,1],[.84,.32,.92],[.91,.13,.72]];
 for(const [u,v,s] of clouds)wrapStamp(w*u,size*.13*s,x=>stamp(c,'cloud',x,h*v,size*.26*s,size*.15*s,tones.cloud,tones));
 const top=(x,l)=>h*(base+l*.059+Math.sin(x/w*pencilTau*(title?1:3)+1.5*l+.6)*.043+Math.cos(x/w*pencilTau*(title?2:5)+l)*.017);
 for(let l=0;l<4;l++){
  const ink=tones.layers[l];
  c.beginPath();c.moveTo(-3,h);
  for(let x=-3;x<w+4;x+=1.5)c.lineTo(x,top(x,l)+rnd()*1.4);
  c.lineTo(w+3,h);c.closePath();
  washPath(c,ink,0,0,w,h,.66);c.strokeStyle='#71485675';c.lineWidth=.75;c.stroke();
  c.strokeStyle=ink+'bd';c.lineWidth=.9;c.beginPath();
  for(let i=0;i<w;i++){const x=rnd()*w,y=top(x,l)+rnd()*4;c.moveTo(x,y);c.lineTo(x+rnd()*5,y-rnd()*6);}
  c.stroke();
  if(l===1)for(const t of title?[.06,.105,.79,.84,.93]:[.002,.027,.07,.25,.27,.31,.43,.46,.53,.65,.73,.83,.86,.95])
   wrapStamp(w*t,9,x=>stamp(c,'tree',x,top(w*t,l)-9,18,25,tones.grove,tones));
  if(l===2&&title)for(const [t,s,k] of [[.125,1.15,'#a2ba9e'],[.9,1.45,'#a7bc99'],[.783,.72,'#dfa6a4']]){
   const ht=s*size*.23;stamp(c,'tree',w*t,top(w*t,l)-ht*.38,ht*.84,ht,k);
  }
 }
 for(let i=0;i<(title?87:52);i++){
  const x=w*rnd(),y=h*(.73+rnd()*.27),s=5+rnd()*9;
  c.strokeStyle=tones.grass;c.beginPath();c.moveTo(x,y);c.lineTo(x+s*.3,y-s*.5);c.stroke();
  if(title&&i%3===0)stamp(c,'flower',x,y,s,s,i%2?'#fff1d5':'#efb6b3');
 }
}
// Reuse a seamless landscape while rotating the camera.
export function panoramaOffset(yaw){return (((yaw+.25)/pencilTau)%1+1)%1;}
export function hillPaper(renderer,m){
 const c=renderer.ctx,w=renderer.w,h=renderer.h,tones=hillTones(m.landscape);
 if(!c.createLinearGradient)return;
 if(!pencilSheet||typeof document==='undefined'){paperLandscape(c,w*3,h,false,tones);return;}
 const pw=3*Math.min(800,Math.ceil(w*1.5)),ph=Math.min(960,Math.ceil(h*1.5));
 let bg=renderer.paper;
 if(!bg||renderer.paperTones!==tones||bg.width!==pw+pw/3||bg.height!==ph||renderer.hasGrain!==!!pencilSheet.naturalWidth){
  renderer.paperTones=tones;
  renderer.hasGrain=!!pencilSheet.naturalWidth;
  bg=renderer.paper=document.createElement('canvas');bg.width=pw+pw/3;bg.height=ph;
  const p=bg.getContext('2d');
  p.save();p.beginPath();p.rect(0,0,pw,ph);p.clip();
  p.scale(pw/(3*w),ph/h);paperLandscape(p,w*3,h,false,tones);p.restore();
  // Duplicate just the first viewport as a gutter, never draw a second sun in view.
  p.drawImage(bg,0,0,pw/3,ph,pw,0,pw/3,ph);
 }
 const span=pw/3,shift=panoramaOffset(m.yaw)*pw;
 c.drawImage(bg,shift,0,span,ph,0,0,w,h);
}

