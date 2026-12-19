import { SOAP_CONFIG } from '../config.js';
export const SOAP_COLORS=Object.freeze([
 {id:'sky',name:'하늘',color:'#bfe0f2'},
 {id:'peach',name:'복숭아',color:'#fbc9b3'},
 {id:'lavender',name:'라벤더',color:'#d9c8f0'},
 {id:'lemon',name:'레몬',color:'#f8e7a2'},
 {id:'mint',name:'민트',color:'#c6ead9'}
].map(c=>Object.freeze(c)));

// Old bottles contain only counts, so use their original colour order.
export function recipeOrder(drops,order){
 if(!drops||typeof drops!=='object'||Array.isArray(drops))return null;
 const keys=Object.keys(drops);
 const palette=keys.length===3?SOAP_COLORS.filter(c=>['sky','peach','mint'].includes(c.id)):SOAP_COLORS;
 if(keys.length!==palette.length||!palette.every(c=>keys.includes(c.id)&&Number.isSafeInteger(drops[c.id])&&drops[c.id]>=0))return null;
 if(palette.reduce((n,c)=>n+drops[c.id],0)>SOAP_CONFIG.maxDrops)return null;
 if(order!==undefined){
  if(!Array.isArray(order)||order.length!==palette.reduce((n,c)=>n+drops[c.id],0))return null;
  if(!palette.every(c=>order.filter(id=>id===c.id).length===drops[c.id]))return null;
  return [...order];
 }
 return palette.flatMap(c=>Array(drops[c.id]).fill(c.id));
}
export function soapPalette(drops,order){
 return (recipeOrder(drops,order)??[]).map(id=>SOAP_COLORS.find(c=>c.id===id).color);
}
