import { soapPalette } from '../data/soap-colors.js';
import { bottleMarkup } from '../art/icons.js';
import { SoapCollection, soapDescription } from '../soap/collection.js';

export function mountSoapCollection({button,dialog,storage,current,world,onOpen=()=>{}}) {
 if(!button||!dialog||!current)return {dispose(){}};
 const collection=new SoapCollection(storage,current);
 if(!collection.current)return {dispose(){}};
 const doc=dialog.ownerDocument,abort=new AbortController();
 const list=dialog.querySelector('[data-soap-list]'),note=dialog.querySelector('[data-soap-note]');
 const save=dialog.querySelector('[data-soap-save]'),edit=dialog.querySelector('[data-soap-edit]');
 const cancel=dialog.querySelector('[data-soap-cancel]'),close=dialog.querySelector('[data-soap-close]');
 const dismiss=dialog.querySelector('[data-soap-dismiss]');
 let editing=false,replacing=false;
 const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal});
 function bottleIcon(color){
  const icon=doc.createElement('span');icon.className='round-bottle';icon.innerHTML=bottleMarkup;icon.setAttribute('aria-hidden','true');
  icon.style.setProperty('--pigment',color??'transparent');return icon;
 }
 function syncColor(){
  world.appearance.baseColor=collection.active.color;
  world.palette=soapPalette(collection.active.drops,collection.active.order);
  button.replaceChildren(bottleIcon(collection.active.color));
  button.setAttribute('aria-label','비눗물 바꾸기 · '+soapDescription(collection.active));
 }
 function render(focusKey){
  if(!collection.kept.length)editing=false;
  list.replaceChildren();
  const entries=[['current',collection.current],...collection.kept.map((soap,i)=>[i,soap])];
  for(const [key,soap] of entries){
   const row=doc.createElement('div');row.className='kept-soap';
   const choice=doc.createElement('button');choice.type='button';
   const name=key==='current'?'이번 비눗물':'간직한 비눗물 '+(key+1);
   choice.setAttribute('aria-label',(replacing?'이 병 교체 · ':'')+name+' · '+soapDescription(soap));
   choice.setAttribute('aria-pressed',String(collection.selected===key));
   choice.disabled=replacing&&key==='current';
   choice.append(bottleIcon(soap.color));
   const caption=doc.createElement('span');caption.textContent=name;
   const detail=doc.createElement('small');detail.textContent=soapDescription(soap);choice.append(caption,detail);
   choice.addEventListener('click',()=>{
    if(replacing){const result=collection.keep(key);replacing=false;render();save.focus();notifySave(result);}
    else {collection.select(key);close.textContent='언덕으로 돌아가기';syncColor();render(key);note.textContent='다음 방울부터 이 색으로 불어요.';}
   });
   row.append(choice);
   if(editing&&key!=='current'){
    const remove=doc.createElement('button');remove.type='button';remove.className='remove-soap';remove.textContent='×';
    remove.setAttribute('aria-label',name+' 지우기');
    remove.addEventListener('click',()=>{const ok=collection.remove(key);syncColor();render();(edit.hidden?save:edit).focus();note.textContent=ok?'간직한 병을 지웠어요.':'이 기기에 변경을 저장하지 못했어요.';});row.append(remove);
   }
   list.append(row);
   if(focusKey===key)choice.focus();
  }
  save.hidden=replacing||editing;edit.hidden=replacing||collection.kept.length===0;
  edit.textContent=editing?'지우기 끝':'병 지우기';edit.setAttribute('aria-pressed',String(editing));
  cancel.hidden=!replacing;
 }
 function notifySave(result){note.textContent={saved:'이 색을 간직했어요.',exists:'이미 간직한 색이에요.',failed:'이 기기에 색을 저장하지 못했어요.',invalid:'이 색을 간직하지 못했어요.'}[result]??'';}
 listen(button,'click',()=>{if(dialog.open)return;onOpen();close.textContent='닫기';editing=false;replacing=false;note.textContent='';render();dialog.showModal();button.setAttribute('aria-expanded','true');});
 listen(save,'click',()=>{const result=collection.keep();if(result==='full'){replacing=true;render();note.textContent='바꿀 병을 골라 주세요. 취소하면 그대로 두어요.';cancel.focus();}else{render();notifySave(result);}});
 listen(edit,'click',()=>{editing=!editing;render();note.textContent='';if(edit.hidden)close.focus();});
 listen(cancel,'click',()=>{replacing=false;render();note.textContent='간직한 병을 그대로 두었어요.';save.focus();});
 if(dismiss)listen(dismiss,'click',()=>dialog.close());
 listen(close,'click',()=>dialog.close());
 listen(dialog,'close',()=>{editing=false;replacing=false;button.setAttribute('aria-expanded','false');button.focus();});
 syncColor();
 return {collection,dispose(){abort.abort();if(dialog.open)dialog.close();list.replaceChildren();button.setAttribute('aria-expanded','false');}};
}
