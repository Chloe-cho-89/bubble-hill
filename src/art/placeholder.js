import { nearby,TILE_SIZE } from '../world/math.js';
import { drawFriend } from './friends.js';
import { hatch, hillPaper, stamp, hillTones } from './pencil.js';
import { HILL_EXIT } from '../config.js';
export function createScenery(){const scene={landmarks:[]};(function(){
  for(let i=0;i<14;i++){const a=i*Math.PI*2/14,r=i%3===1||i===6?9:12.6;this.landmarks.push({x:Math.sin(a)*r,z:Math.cos(a)*r,type:i===6?1:i%3,scale:.8+(i%4)*.18});}
  this.trail=Array.from({length:44},(_,i)=>{
    const t=i/44;
    return {x:(t-.5)*TILE_SIZE,y:.01,z:1.6+2.7*Math.sin(2*Math.PI*t)+.12*(i%2)};
  });
  this.flowers=Array.from({length:90},(_,i)=>{const a=i*2.39996,r=2+Math.sqrt(i/90)*5.7;return{x:Math.sin(a)*r,z:Math.cos(a)*r,size:.03+(i%3)*.012};});
}).call(scene);return scene;}
export function drawBackground(m){hillPaper(this,m);}

// Board and post share one depth and one scenery fade.
function drawWoodenSign(ctx, board, foot, size, facingLeft, tones) {
  ctx.save();
  ctx.translate(board.x, board.y);
  ctx.scale(size, size);
  const baseX = (foot.x - board.x) / size;
  const baseY = (foot.y - board.y) / size;
  ctx.strokeStyle = '#694c48';
  ctx.lineWidth = .13;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(-.19, 0);
  ctx.lineTo(baseX - .21, baseY);
  ctx.lineTo(baseX + .19, baseY + .02);
  ctx.lineTo(.22, 0);
  ctx.closePath();
  ctx.fillStyle = tones.post;
  ctx.fill();
  ctx.stroke();

  ctx.save();
  if (facingLeft) ctx.scale(-1, 1);
  ctx.beginPath();
  ctx.moveTo(-2.88, -.91);
  ctx.quadraticCurveTo(-3.08, -.91, -3.08, -.69);
  ctx.lineTo(-3.05, .68);
  ctx.quadraticCurveTo(-3.05, .9, -2.84, .89);
  ctx.lineTo(2.22, .84);
  ctx.quadraticCurveTo(2.34, .84, 2.43, .75);
  ctx.lineTo(3.16, .08);
  ctx.quadraticCurveTo(3.25, -.01, 3.14, -.12);
  ctx.lineTo(2.38, -.84);
  ctx.quadraticCurveTo(2.30, -.94, 2.15, -.93);
  ctx.closePath();
  ctx.fillStyle = tones.board;
  ctx.fill();
  ctx.save();ctx.clip();ctx.scale(1/size,1/size);
  hatch(ctx,-4*size,-size,8*size,2*size);
  ctx.restore();
  ctx.stroke();

  ctx.strokeStyle = '#aa826a';
  ctx.lineWidth = .065;
  ctx.beginPath();
  ctx.moveTo(-2.67, -.66);
  ctx.quadraticCurveTo(-1.86, -.74, -.96, -.66);
  ctx.moveTo(.62, .65);
  ctx.quadraticCurveTo(1.40, .57, 2.10, .62);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = tones.id==='night'?'#302036':'#48333a';
  ctx.font = '.94px HillText,sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('언덕 밖으로', facingLeft ? .30 : -.30, 0, 5.02);
  ctx.restore();
}

export function drawScenery(m){
  const tones=hillTones(m.landscape);
  const sign=nearby(HILL_EXIT,m);
  const board = this.project({...sign, y:1.05});
  const foot = this.project({...sign, y:0});
  if (board && foot) {
    const size = Math.max(12, Math.min(26, board.scale * .36));
    const facingLeft = (sign.x-m.x) * this.right.x + (sign.z-m.z) * this.right.z < 0;
    this.queueProp(sign, 3.25 * size / board.scale, m, () => {
      this.queue.push({d:board.d, draw:() => drawWoodenSign(this.ctx, board, foot, size, facingLeft, tones)});
    });
  }
  for(const stone of this.trail)this.blob(nearby(stone,m),.13,.04,tones.stones);
  const plant=(o,kind,height,aspect,color)=>{
    const p=this.project({...o,y:0});
    if(!p)return;
    const h=p.scale*height,w=h*aspect;

    if(p.x+w/2<0||p.x-w/2>this.w||p.y-h>this.h)return;
    this.queue.push({d:p.d,propOpacity:o.fade,draw:()=>stamp(this.ctx,kind,p.x,p.y-h*.42,w,h,color,tones)});
  };
  for(const f of this.flowers)plant(nearby(f,m),'flower',f.size*4.8,.89,tones.flowers[Math.round(f.x*f.x)%3]);
  for(const original of this.landmarks){
   const o=nearby(original,m);
   this.queueProp(o,Math.max(1.5,o.scale),m,()=>{
    if(o.type===0)plant(o,'tree',3.15*o.scale,.8,original.x<0?tones.treeLeft:tones.treeRight);
    else if(o.type===1){
      plant(o,'rock',.81*o.scale,1.65,tones.rock);
      plant({...o,x:o.x+.58,z:o.z+.24},'rock',.46,1.58,tones.pebble);
    }else plant(o,'tree',1.86*o.scale,1.04,tones.bush);
  });
  }
  if(m.target){this.blob({x:m.target.x,y:.015,z:m.target.z},.22,.06,'#fff8e4a0');}

}
export function drawCharacter(m){drawFriend.call(this,m);}
export const placeholderArt={createScenery,background:drawBackground,scenery:drawScenery,character:drawCharacter};



