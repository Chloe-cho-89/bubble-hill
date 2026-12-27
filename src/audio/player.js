import { SOUND } from '../config.js';

const soundFiles = {
  piano:'assets/audio/piano.mp3', guitar:'assets/audio/guitar.mp3',
  breeze:'assets/audio/breeze.mp3', wind:'assets/audio/wind.mp3',
  breath:'assets/audio/breath.wav', pour:'assets/audio/pour.wav', stir:'assets/audio/stir.wav',
  pop1:'assets/audio/pop1.wav', pop2:'assets/audio/pop2.wav', pop3:'assets/audio/pop3.wav'
};
const popNames=['pop1','pop2','pop3'];
function soundSettings(s){
 const level=v=>Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):60;
 return {music:s?.music!==false,effects:s?.effects!==false,
  track:Object.hasOwn(SOUND.tracks,s?.track)?s.track:'breeze',
  musicLevel:level(s?.musicLevel),effectsLevel:level(s?.effectsLevel)};
}
function glide(param,value,now,duration){
 if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
 else {param.cancelScheduledValues?.(now);param.setValueAtTime(param.value??0,now);}
 param.linearRampToValueAtTime(value,now+duration);
}

export class HillAudio {
 constructor(storage,createContext=()=>new (window.AudioContext||window.webkitAudioContext)(),
  readFile=async path=>{
   const response=await fetch(path);
   if(!response.ok)throw Error('Audio unavailable');
   return response.arrayBuffer();
  }){
  Object.assign(this,{storage,createContext,readFile,visible:true,active:false,revision:0,effectEpoch:0});
  this.buffers=new Map();this.effects=new Set();this.voices=new Set();this.lastEffect={};
  let saved;
  try{saved=JSON.parse(storage?.getItem(SOUND.key));}catch{}
  this.settings=soundSettings(saved?.effectsRevision===3?saved:{...saved,effectsLevel:60});
  if(saved?.effectsRevision!==3||saved.track!==this.settings.track)this.save();
 }
 save(){try{this.storage?.setItem(SOUND.key,JSON.stringify({...this.settings,trackRevision:2,effectsRevision:3}));}catch{}}
 start(){
  try{
   if(!this.ctx){
    this.ctx=this.createContext();
    this.musicBus=this.ctx.createGain();this.effectBus=this.ctx.createGain();
    this.musicBus.connect(this.ctx.destination);this.effectBus.connect(this.ctx.destination);
    this.musicBus.gain.value=this.settings.musicLevel/100;
    this.effectBus.gain.value=this.settings.effectsLevel/120;
   }
  }catch{return;}
  this.active=true;this.sync();
  for(const id of ['breath','pour','stir',...popNames])this.load(id).catch(()=>{});
 }
 load(id){
  if(!this.buffers.has(id)){
   const pending=this.readFile(soundFiles[id]).then(bytes=>this.ctx.decodeAudioData(bytes))
    .catch(error=>{if(this.buffers.get(id)===pending)this.buffers.delete(id);throw error;});
   this.buffers.set(id,pending);
  }
  return this.buffers.get(id);
 }
 configure(patch){
  const old=this.settings;
  this.settings=soundSettings({...old,...patch});this.save();
  if(!this.ctx)return;
  const now=this.ctx.currentTime;
  if(old.musicLevel!==this.settings.musicLevel)glide(this.musicBus.gain,this.settings.musicLevel/100,now,.03);
  if(old.effectsLevel!==this.settings.effectsLevel)glide(this.effectBus.gain,this.settings.effectsLevel/120,now,.03);
  if(!this.settings.effects)this.stopEffects();
  if(old.track!==this.settings.track||old.music!==this.settings.music)this.sync();
 }
 setVisible(visible){this.visible=visible;this.sync();}
 leave(){this.active=false;this.sync();}
 stopEffects(){
  this.effectEpoch++;
  for(const source of this.effects)source.stop();
  this.effects.clear();this.lastEffect={};
 }
 async sync(){
  const revision=++this.revision,ctx=this.ctx;
  if(!ctx)return;
  if(!this.active||!this.settings.music){
   for(const source of this.voices)source.stop();
   this.voices.clear();this.music=null;
  }
  // Suspending the context freezes both the loop playhead and any crossfade.
  if(!this.visible||!this.active){
   this.stopEffects();ctx.suspend().catch(()=>{});return;
  }
  try{
   await ctx.resume();
   if(revision!==this.revision||!this.settings.music)return;
   const track=this.settings.track;
   if(this.music?.track===track)return;
   for(const id of Object.keys(SOUND.tracks))if(id!==track)this.buffers.delete(id);
   const buffer=await this.load(track);
   if(revision!==this.revision)return;
   const source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime;
   source.buffer=buffer;source.loop=true;source.loopStart=.25;source.loopEnd=48.25;
   source.track=track;source.envelope=gain.gain;
   source.connect(gain);gain.connect(this.musicBus);
   gain.gain.setValueAtTime(0,now);
   gain.gain.linearRampToValueAtTime(SOUND.tracks[track],now+.8);
   source.onended=()=>{this.voices.delete(source);source.disconnect();gain.disconnect();};
   source.start(now,.25);
   if(this.music){
    glide(this.music.envelope,0,now,.8);
    this.music.stop(now+.81);
   }
   this.voices.add(source);this.music=source;
  }catch{/* The game remains playable without audio. */}
 }
 async effect(name){
  if(!this.active||!this.visible||!this.settings.effects||this.ctx?.state!=='running')return;
  const now=this.ctx.currentTime,epoch=this.effectEpoch;
  if(now-(this.lastEffect[name]??-Infinity)<SOUND.cooldown[name])return;
  this.lastEffect[name]=now;
  try{
   // Pick only after decoding and voice admission, so dropped pops never change history.
   const clips=name==='pop'?await Promise.all(popNames.map(id=>this.load(id))):[await this.load(name)];
   if(epoch!==this.effectEpoch||this.effects.size>=SOUND.maxEffects)return;
   let index=0;
   if(name==='pop'){
    const choices=[0,1,2].filter(n=>n!==this.lastPop);
    const draw=globalThis.crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
    index=choices[Math.floor(draw*choices.length)];
   }
   const source=this.ctx.createBufferSource();source.buffer=clips[index];
   source.connect(this.effectBus);
   source.onended=()=>{this.effects.delete(source);source.disconnect();};
   source.start();this.effects.add(source);
   if(name==='pop')this.lastPop=index;
  }catch{}
 }
}
