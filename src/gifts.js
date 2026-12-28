export const GIFT_RULES=Object.freeze({hours:24,meterGoal:5,instantCm:150,meterLimit:1,adLimit:3,key:'bubble-hill.gifts.v1'});
export function giftGuide(rules=GIFT_RULES){
 return '1m 이상 '+rules.meterGoal+'번 또는 '+rules.instantCm/100+'m 이상 한 번 날리면 하루 한 번 선물을 받아요';
}
export const GIFTS=Object.freeze({aurora:'오로라',glitter:'블링블링',slime:'슬라임',heart:'하트',star:'별',cat:'고양이'});
const giftIds=Object.keys(GIFTS);
function localDay(ms){
 const d=new Date(ms);
 return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
}
export class GiftBook {
 constructor(storage,now=Date.now,rules=GIFT_RULES){
  this.storage=storage;this.now=now;this.rules=rules;this.walk=new Set();
  this.raw=undefined;this.reload();
 }
 reload(){
  const {storage,rules,now}=this;
  let raw=null;
  try{raw=storage?.getItem(rules.key)??null;}
  catch{this.storage=null;}
  if(this.raw!==undefined&&(!this.storage||this.raw===raw))return;
  this.raw=raw;
  this.data={day:0,meter:0,progress:0,welcome:false,ads:0,pending:0,until:{},receipts:[]};
  try{
   const d=JSON.parse(this.raw);
   if(!d||![d.day,d.meter,d.ads,d.pending].every(n=>Number.isSafeInteger(n)&&n>=0&&n<100000000))return;
   if(d.meter>rules.meterLimit||d.ads>rules.adLimit||d.pending>100000||
      !d.until||typeof d.until!=='object'||Array.isArray(d.until)||!Array.isArray(d.receipts))return;
   const year=Math.floor(d.day/10000),month=Math.floor(d.day/100)%100;
   if(localDay(new Date(year,month-1,d.day%100).getTime())!==d.day)return;
   this.data.day=d.day;this.data.meter=d.meter;this.data.ads=d.ads;this.data.pending=d.pending;
   this.data.welcome=d.welcome===true;
   if(!this.data.welcome&&Number.isFinite(d.walkMs)&&d.walkMs>0&&d.walkMs<60000)this.data.walkMs=d.walkMs;
   this.data.progress=d.meter>=rules.meterLimit?rules.meterGoal:
    Number.isInteger(d.progress)&&d.progress>=0&&d.progress<rules.meterGoal?d.progress:0;
   this.data.receipts=d.receipts.filter(x=>typeof x==='string'&&x.length<=128);
   for(const id of giftIds){
    const end=d.until?.[id];
    if(Number.isSafeInteger(end)&&end>now()&&end<=now()+rules.hours*3600000)this.data.until[id]=end;
   }
  }catch{}
 }
 daily(){
  const day=localDay(this.now());
  return this.data.day===day?this.data:{...this.data,day,meter:0,progress:0,ads:0};
 }
 // Serialize live tabs across the entire read / decide / write operation.
 run(action){
  const locks=globalThis.window?.navigator?.locks;
  if(!this.storage||!locks?.request)return action();
  let entered=false;
  return locks.request(this.rules.key,()=>{entered=true;return action();}).catch(error=>{
   if(entered)throw error;
   return action();
  });
 }
 commit(next){
  const raw=JSON.stringify(next);
  try{this.storage?.setItem(this.rules.key,raw);}
  catch{this.storage=null;} // Keep the visit's state even with blocked/quota-limited storage.
  this.raw=raw;this.data=next;return true;
 }
 startWalk(){
  this.reload();
  this.inWalk=true;this.walk=new Set(giftIds.filter(id=>this.data.until[id]>this.now()));
 }
 // Absolute checkpoints prevent two tabs adding the same elapsed time twice.
 saveWalkTime(ms){
  this.reload();
  const d=this.daily();
  if(d.welcome||!Number.isFinite(ms)||ms<=(d.walkMs??0))return false;
  if(ms<60000){
   this.commit({...d,walkMs:ms});
   return false;
  }
  const {walkMs,...rest}=d;
  this.commit({...rest,welcome:true,pending:d.pending+1});
  this.welcomeDue=true;
  return true;
 }
 endWalk(){this.inWalk=false;this.walk.clear();}
 has(id){return giftIds.includes(id)&&(this.walk.has(id)||this.data.until[id]>this.now());}
 left(id){
  if(!this.has(id))return '';
  const m=Math.ceil((this.data.until[id]-this.now())/60000);
  return m<=0?'이번 산책까지':m>=60?Math.floor(m/60)+'시간 남음':m+'분 남음';
 }
 earn(cm){
  this.reload();
  const d=this.daily();
  if(!Number.isFinite(cm)||cm<100||d.meter>=this.rules.meterLimit)return false;
  const progress=cm>=this.rules.instantCm?this.rules.meterGoal:d.progress+1;
  const earned=Number(progress>=this.rules.meterGoal);
  return this.commit({...d,progress,meter:d.meter+earned,pending:d.pending+earned});
 }
 grant(id,receipt=null){
  this.reload();
  const d=this.daily(),ad=receipt!==null;
  if(!giftIds.includes(id)||this.has(id))return false;
  if(ad?(!this.canAd()||typeof receipt!=='string'||!receipt||receipt.length>128||d.receipts.includes(receipt)):!d.pending)return false;
  const until={...d.until,[id]:this.now()+this.rules.hours*3600000};
  const next=ad?{...d,until,ads:d.ads+1,receipts:[...d.receipts,receipt]}:{...d,until,pending:d.pending-1};
  if(!this.commit(next))return false;
  if(this.inWalk)this.walk.add(id);
  return true;
 }
 canAd(){return this.daily().ads<this.rules.adLimit;}
}

// Provider.show resolves at close/failure. Only the reward callback carries a receipt.
export class GiftAds {
 constructor(book,provider,audio){Object.assign(this,{book,provider,audio});}
 async prepare(id){
  const request=this.request=Symbol();this.ready=null;
  try{
   if(!this.busy&&giftIds.includes(id)&&!this.book.has(id)&&this.book.canAd()&&await this.provider?.available()&&await this.provider.preload()&&request===this.request)this.ready=id;
  }catch{}
  return this.ready===id;
 }
 async show(id){
  if(!this.ready||this.ready!==id||this.busy||!this.book.canAd()||this.book.has(id))return false;
  this.ready=null;this.busy=true;
  let rewarded=false,closed=false;
  try{
   this.audio?.setVisible(false);
   await this.provider.show({reward:receipt=>{
    if(!closed&&!rewarded&&typeof receipt==='string')rewarded=this.book.grant(id,receipt);
   },close:()=>{closed=true;},fail:()=>{closed=true;}});
  }catch{}finally{
   closed=true;this.busy=false;this.audio?.setVisible(!globalThis.document?.hidden);
  }
  return rewarded;
 }
}

// Use uncapped foreground time, independent of the physics step and frame rate.
export function walkClock(book,refresh,now=()=>performance.now()){
 let previous=now(),running=false,elapsed=book.data.walkMs??0,saved=elapsed;
 return (active,flush=false)=>{
  const time=now();
  if(running)elapsed+=Math.max(0,time-previous);
  previous=time;running=active;
  if(book.data.welcome)return;
  elapsed=Math.max(elapsed,book.data.walkMs??0);
  if(elapsed<=0||(!flush&&elapsed<60000&&elapsed-saved<1000))return;
  const checkpoint=saved=elapsed;
  const save=()=>{if(book.saveWalkTime(checkpoint))refresh();};
  // Navigation may tear down the document before an asynchronous lock runs.
  if(flush)save();else book.run(save);
 };
}
