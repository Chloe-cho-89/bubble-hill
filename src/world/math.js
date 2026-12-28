export const TAU=Math.PI*2;
export const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
export function limitPoint(x,z,r=10){const d=Math.hypot(x,z);return d>r?{x:x*r/d,z:z*r/d}:{x,z};}

export const TILE_SIZE=26;
function nearestOffset(x){
 return x-TILE_SIZE*Math.round(x/TILE_SIZE);
}
// Fade to zero before either axis can switch to another copy.
export function nearby(origin,world){
 const dx=nearestOffset(origin.x-world.x),dz=nearestOffset(origin.z-world.z);
 const t=Math.min(1,Math.max(0,(TILE_SIZE/2-Math.max(Math.abs(dx),Math.abs(dz)))/1.65));
 return {...origin,x:world.x+dx,z:world.z+dz,fade:t*t*(3-2*t),origin};
}
