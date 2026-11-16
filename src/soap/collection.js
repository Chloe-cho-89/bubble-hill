import { SOAP_COLORS } from '../data/soap-colors.js';
import { SOAP_CONFIG } from '../config.js';

export const SOAP_COLLECTION_KEY='bubble-hill.kept-soaps.v1';
export function copySoap(recipe) {
 const {color,drops}=recipe??{};
 if(!drops||typeof drops!=='object'||Array.isArray(drops)||Object.keys(drops).length!==SOAP_COLORS.length)return null;
 const counts=SOAP_COLORS.map(c=>drops[c.id]);
 if(!counts.every(n=>Number.isSafeInteger(n)&&n>=0))return null;
 const total=counts.reduce((a,b)=>a+b,0);
 if(total>SOAP_CONFIG.maxDrops||(total===0?color!==null:typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)))return null;
 return {color,drops:Object.fromEntries(SOAP_COLORS.map(c=>[c.id,drops[c.id]]))};
}
export function soapDescription(recipe) {
 return recipe.color===null?'맑은 물':SOAP_COLORS.filter(c=>recipe.drops[c.id]>0).map(c=>c.name+' '+recipe.drops[c.id]+'방울').join(' · ');
}
function sameSoap(a,b){return a.color===b.color&&SOAP_COLORS.every(c=>a.drops[c.id]===b.drops[c.id]);}
export class SoapCollection {
 constructor(storage,current) {
  this.storage=storage;this.current=copySoap(current);this.kept=[];this.selected='current';
  try{const data=JSON.parse(storage?.getItem(SOAP_COLLECTION_KEY));
   if(data?.version===1&&Array.isArray(data.soaps)&&data.soaps.length<=2)this.kept=data.soaps.map(copySoap).filter(Boolean);
  }catch{}
 }
 get active(){return this.selected==='current'?this.current:this.kept[this.selected]??this.current;}
 select(key){if(key!=='current'&&(!Number.isInteger(key)||!this.kept[key]))return false;this.selected=key;return true;}
 commit(next){
  try{if(!this.storage)return false;this.storage.setItem(SOAP_COLLECTION_KEY,JSON.stringify({version:1,soaps:next}));}
  catch{return false;}
  this.kept=next;return true;
 }
 keep(replaceIndex) {
  const recipe=copySoap(this.active);if(!recipe)return 'invalid';
  if(this.kept.some(item=>sameSoap(item,recipe)))return 'exists';
  const next=this.kept.map(copySoap);
  if(next.length<2)next.push(recipe);
  else if(Number.isInteger(replaceIndex)&&replaceIndex>=0&&replaceIndex<2)next[replaceIndex]=recipe;
  else return 'full';
  return this.commit(next)?'saved':'failed';
 }
 remove(index){
  if(!Number.isInteger(index)||!this.kept[index])return false;
  if(!this.commit(this.kept.filter((_,i)=>i!==index)))return false;
  if(this.selected===index)this.selected='current';
  else if(typeof this.selected==='number'&&this.selected>index)this.selected--;
  return true;
 }
}
