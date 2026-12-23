export const CHARACTERS=Object.freeze([
 Object.freeze({id:'cloud',name:'하늘 구슬 친구',free:true,body:'#fbeed6'}),
 Object.freeze({id:'peach',name:'복숭아 구슬 친구',free:true,body:'#eee4fa'})
]);
export function getCharacter(id){return CHARACTERS.find(c=>c.id===id)||CHARACTERS[0];}

