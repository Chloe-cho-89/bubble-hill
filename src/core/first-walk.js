import { SOAP_COLORS } from '../data/soap-colors.js';

const firstWalkKey='bubble-hill.first-walk.v1';
const previousWalkKeys=[
 'last-visit','kept-soaps','single','gifts','landscape','audio',
 'shape-feel','walk-help','stir-guide','stir-hint'
].map(name=>'bubble-hill.'+name+'.v1');

// Run before HillAudio or the welcome gift can create a returning user's records.
export function firstWalkStatus(storage){
 const read=key=>{try{return storage?.getItem(key);}catch{return null;}};
 const write=value=>{try{storage?.setItem(firstWalkKey,value);}catch{}};
 const saved=read(firstWalkKey);
 let pending=saved==='0'||(saved==null&&!previousWalkKeys.some(key=>read(key)!=null));
 if(pending&&saved==null)write('0');
 return {
  get pending(){return pending;},
  finish(){
   if(!pending)return;
   pending=false;write('1');
  }
 };
}

export function beginFirstWalk(state){
 Object.assign(state,{landscape:'sunset',characterId:'cloud',shapeId:'circle',
  soapColor:null,baseColor:null,order:[],recipe:Object.fromEntries(SOAP_COLORS.map(c=>[c.id,0]))});
}

// Check the clock in the existing hill loop. No independent timer survives the scene.
export function colorInvitation(now=()=>performance.now()){
 let due=null,shown=false;
 return (emitted,busy)=>{
  if(shown||!emitted)return false;
  const time=now();
  if(due===null)due=time+20000;
  if(time<due||busy)return false;
  shown=true;
  return true;
 };
}
