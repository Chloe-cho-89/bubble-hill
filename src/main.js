import { firstWalkStatus,beginFirstWalk } from './core/first-walk.js';
import { mountGameLinks } from './share-link.js';
import { GiftBook, GiftAds } from './gifts.js';
import { HillAudio } from './audio/player.js';
import { mountTitle } from './scenes/title.js';
import { mountShapeSelect } from './scenes/shape-select.js';
import { mountHill } from './scenes/hill.js';
import { createGameState,readVisit,saveVisit,readLandscape,chooseLandscape } from './core/state.js';
import { mountCharacterSelect } from './scenes/character-select.js';
import { mountSoapMaking } from './scenes/soap-making.js';
import { SOAP_COLORS } from './data/soap-colors.js';
const palette=document.querySelector('.soap-colors');
for(const color of SOAP_COLORS){
 const button=document.createElement('button');
 button.dataset.color=color.id;
 button.setAttribute('aria-label',color.name+' 병 선택');
 button.style.setProperty('--pigment',color.color);
 button.innerHTML=bottleMarkup;
 const name=document.createElement('span');
 name.textContent=color.name;
 const count=document.createElement('small');
 count.textContent='0방울';
 button.append(name,count);
 palette.append(button);
}
const byId=id=>document.getElementById(id);
import { bottleMarkup,sketch } from './art/icons.js';
for(const slot of document.querySelectorAll('[data-icon]'))slot.innerHTML=sketch(slot.dataset.icon);
const elements=Object.fromEntries(['hill-send','tell-room','tell-close','welcome-invite','welcome-now','welcome-later','mix-invite','mix-now','mix-later','gift-open','gift-progress','gift-room','gift-hint','gift-ad','canvas','stick','knob','view-distance','left','right','walk-help','blow','mode','mode-description','records','bubble-notice','single-panel','risk','film-view','effect-room','camera-shot','photo-room','open-sound','sound-settings','browse-shapes','hill-shapes','browse-soaps','hill-soaps','ask-exit','exit-no','exit-yes','exit-confirm'].map(id=>[id,byId(id)]));
const state=createGameState();let hill=null,soap=null,shapeScene=null;
const selectRoot=byId('character-select'),soapRoot=byId('soap-making'),hillRoot=byId('world');
let storage=null;
try{storage=window.localStorage;}catch{}
import { shapePreference } from './data/shapes.js';
const introduction=firstWalkStatus(storage);
state.shapePreference=shapePreference(storage);
state.landscape=readLandscape(storage);
const hillOptions=document.querySelectorAll('input[name="landscape"]');
for(const option of hillOptions){
 option.addEventListener('change',()=>{if(option.checked)chooseLandscape(state,storage,option.value);});
}
state.gifts=new GiftBook(storage);
const audio = new HillAudio(storage);
state.giftAds=new GiftAds(state.gifts,state.adProvider,audio);
window.addEventListener('bubble-hill:first-gesture', () => audio.start(), {once:true});
document.addEventListener('visibilitychange', () => audio.setVisible(!document.hidden&&!state.giftAds.busy));
window.addEventListener('pagehide', () => audio.setVisible(false));
window.addEventListener('pageshow', () => audio.setVisible(!document.hidden&&!state.giftAds.busy));
import { setupSoundCard } from './scenes/walk-cards.js';
setupSoundCard(byId('sound-settings'),audio);
const lastVisit=readVisit(storage);
if(lastVisit && document.querySelectorAll('input[name="character"]').length && ['cloud','peach'].includes(lastVisit.characterId))state.characterId=lastVisit.characterId;
let selection, title;
let firstGesturePending = true;
function showTitle(notice = '') {
  state.stage = 'title';
  byId('title-notice').textContent = notice;
  const start = byId('start-walk');
  title = mountTitle(byId('title-screen'), start, () => {
    title = null;
    if(introduction.pending){
     beginFirstWalk(state);
     enterHill();
     return;
    }
    chooseCharacter();
    byId('choose-title').focus();
  }, () => {
    if (firstGesturePending) {
      firstGesturePending = false;
      window.dispatchEvent(new Event('bubble-hill:first-gesture'));
    } else { audio.start(); }
  });
  if (!window.matchMedia?.('(any-pointer: coarse)').matches) start.focus({preventScroll:true});
}
function chooseCharacter(){
 for(const option of hillOptions)option.checked=option.value===state.landscape;
 state.stage='character-select';selectRoot.hidden=false;
 selection=mountCharacterSelect({choices:[...document.querySelectorAll('input[name="character"]')],previews:[...document.querySelectorAll('.character-preview')],status:byId('selection-status'),locked:byId('locked-character'),enter:byId('enter-hill')},state,()=>{
 selection.dispose();selection=null;selectRoot.hidden=true;makeSoap();
 });
}
function makeSoap(){
 soapRoot.hidden=false;
 soap=mountSoapMaking({storage,hint:byId('stir-hint'),onEffect:name=>audio.effect(name),previous:readVisit(storage)?.soap,card:byId('saved-soap'),sample:byId('saved-sample'),description:byId('saved-recipe'),reuse:byId('reuse-soap'),canvas:byId('soap-canvas'),colors:[...document.querySelectorAll('[data-color]')],pour:byId('pour-soap'),stir:byId('stir-soap'),reset:byId('reset-soap'),enter:byId('soap-enter'),status:byId('soap-status'),swatch:byId('soap-swatch')},state,()=>{soap.dispose();soap=null;soapRoot.hidden=true;
 const shapeRoot=byId('shape-room');shapeRoot.hidden=false;byId('shape-title').focus();
 state.stage='shape-select';
 shapeScene=mountShapeSelect(shapeRoot,state,()=>{shapeRoot.hidden=true;shapeScene=null;enterHill();});
 });
 byId('soap-title').focus();
}
function closeHill(){
 hill.dispose();hill=null;hillRoot.hidden=true;
}
function enterHill(){
 state.stage='hill';hillRoot.hidden=false;
 const answer=introduction.pending?mix=>{
  introduction.finish();
  if(mix){closeHill();makeSoap();}
  else elements.canvas.focus();
 }:null;
 hill=mountHill(elements,undefined,state,()=>{
  introduction.finish();
  const saved=saveVisit(storage,state);
  audio.leave();closeHill();
  showTitle(saved ? '' : '이 기기에 지난 산책을 저장하지 못했어요.');
 },audio,answer);
 elements.canvas.focus();
}
import { mountCover } from './art/cover.js';

mountGameLinks(document,navigator);
showTitle();
mountCover(byId('pencil-title'));
window.addEventListener('pagehide',e=>{if(!e.persisted){title?.dispose();selection?.dispose();soap?.dispose();shapeScene?.dispose();hill?.dispose();}});


import { registerPwa } from './pwa.js';
registerPwa();
