// Only the build-time public address is sent, never the current location or photo.
export function sendGameLink(nav,url){
 return (async()=>{
  if(typeof nav.share==='function'){
   try{
    await nav.share({text:'언덕에서 비눗방울 불고 가요',url});
    return 'shared';
   }catch(error){if(error?.name==='AbortError')return 'cancelled';}
  }
  try{await nav.clipboard.writeText(url);return 'copied';}
  catch{return 'manual';}
 })();
}

export function mountGameLinks(doc,nav){
 const url=doc.querySelector('meta[property="og:url"]').content;
 const dialog=doc.getElementById('manual-link'),field=doc.getElementById('game-url');
 field.value=url;
 field.addEventListener('click',()=>field.select());
 for(const button of doc.querySelectorAll('.send-game')){
  const label=button.querySelector('span'),original=label.textContent;
  let pending=false,timer;
  button.addEventListener('click',async event=>{
   event.stopPropagation();
   if(pending)return;
   clearTimeout(timer);label.textContent=original;pending=true;
   const result=await sendGameLink(nav,url);
   pending=false;
   if(!button.getClientRects().length)return;
   if(result==='copied'){
    label.textContent='링크를 복사했어요';
    timer=setTimeout(()=>{label.textContent=original;},2400);
   }else if(result==='manual'){
    dialog.showModal();field.focus();field.select();
   }
  });
 }
}
