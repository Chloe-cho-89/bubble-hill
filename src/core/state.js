import { CHARACTERS,getCharacter } from '../data/characters.js';
import { playableShape } from '../data/shapes.js';
import { CONFIG } from '../config.js';
import { recipeOrder,soapPalette } from '../data/soap-colors.js';
import { HILL_EXIT } from '../config.js';
export function saveVisit(storage,state){
 const visit={version:1,characterId:state.characterId,shapeId:playableShape(state.shapeId).id,soap:{color:state.soapColor,drops:{...state.recipe},...(state.order?{order:state.order}:{})}};
 try{storage.setItem(HILL_EXIT.key,JSON.stringify(visit));return true;}catch{return false;}
}
export function readVisit(storage){
 try{const visit=JSON.parse(storage.getItem(HILL_EXIT.key));if(visit?.version!==1)return null;
 const {color,drops}=visit.soap??{};
 const ids=recipeOrder(drops,visit.soap?.order);
 if(!ids)return null;
 const total=ids.length;
 return (total===0?color===null:typeof color==='string'&&color.length===7&&/^#[0-9a-f]{6}$/i.test(color))?visit:null;}catch{return null;}
}
export function createGameState(){return {stage:'character-select',soapColor:null,characterId:CHARACTERS[0].id,baseColor:null,materialId:CONFIG.materialId,shapeId:CONFIG.shapeId};}
export function selectCharacter(state,id){const character=CHARACTERS.find(c=>c.id===id&&c.free);if(!character)return false;state.characterId=character.id;state.baseColor=null;state.soapColor=null;return true;}
export function applyCharacter(world,state){const character=getCharacter(state.characterId);world.landscape=state.landscape==='night'?'night':'sunset';world.characterId=character.id;world.appearance={baseColor:typeof state.soapColor==='string'&&/^#[0-9a-f]{6}$/i.test(state.soapColor)?state.soapColor:null,materialId:CONFIG.materialId,shapeId:playableShape(state.shapeId).id};if(state.recipe)world.palette=soapPalette(state.recipe,state.order);return character;}

// A preference is remembered even if the walk has not been completed.
const landscapeKey='bubble-hill.landscape.v1';
export function readLandscape(storage){
 try{return storage?.getItem(landscapeKey)==='night'?'night':'sunset';}
 catch{return 'sunset';}
}
export function chooseLandscape(state,storage,id){
 state.landscape=id==='night'?'night':'sunset';
 try{storage?.setItem(landscapeKey,state.landscape);}catch{}
}
