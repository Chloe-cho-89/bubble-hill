export function isInAppBrowser(nav) {
  return /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|DaumApps|; wv\)/i.test(nav.userAgent || '');
}
export function photoSaveHint(nav) {
  return isInAppBrowser(nav) ? '사진을 길게 눌러 저장해 주세요' : '';
}
export function setupUpdateBanner(registration, win=window, doc=document) {
  const strips=[...doc.querySelectorAll?.('[data-update-banner]') || []];
  const buttons=[...doc.querySelectorAll?.('[data-update-reload]') || []];
  let requested=false,reloaded=false;
  const refresh=()=>{
    const waiting=registration.waiting && registration.waiting.state!=='redundant';
    for(const strip of strips)strip.hidden=!waiting;
    const status=doc.getElementById?.('offline-status');
    if(status)status.hidden=Boolean(waiting && strips.length);
    for(const button of buttons)button.disabled=requested || !waiting;
  };
  const activate=event=>{
    event.stopPropagation();
    if(requested || !registration.waiting)return;
    requested=true;
    try {
      win.dispatchEvent(new Event('bubble-hill:before-update'));
      registration.waiting.postMessage({type:'SKIP_WAITING'});
    } catch {requested=false;}
    refresh();
  };
  const changed=()=>{
    if(!requested || reloaded)return;
    reloaded=true;
    win.location.reload();
  };
  for(const button of buttons)button.addEventListener('click',activate);
  for(const strip of strips)strip.addEventListener('pointerdown',event=>event.stopPropagation());
  win.navigator.serviceWorker.addEventListener?.('controllerchange',changed);
  refresh();
  return refresh;
}

// Updates wait for every game window to close unless the owner explicitly reloads.
export function registerPwa(win = window, doc = document) {
  const status = doc.getElementById('offline-status');
  const say = message => { if (status) status.textContent = message; };
  if (!win.isSecureContext || !win.navigator.serviceWorker || win.location.protocol === 'file:') {
    return Promise.resolve(null);
  }
  say('오프라인 산책을 준비하고 있어요');
  return win.navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).then(registration => {
    const refreshBanner=setupUpdateBanner(registration,win,doc);
    const showReady = () => {refreshBanner();say(registration.waiting
      ? '새 산책이 준비됐어요 · 모두 닫고 다시 열면 만나요'
      : '인터넷 없이도 산책할 수 있어요');};
    if (registration.active) showReady();
    const watch = worker => {
      if (!worker) return;
      const changed = () => {
        if (worker.state === 'installed' || worker.state === 'activated') {showReady();Promise.resolve().then(showReady);}
        if (worker.state === 'redundant') {refreshBanner();say('오프라인 준비를 다음 접속 때 다시 해볼게요');}
      };
      worker.addEventListener('statechange', changed);
      changed();
    };
    watch(registration.installing);
    registration.addEventListener('updatefound', () => watch(registration.installing));
    registration.update().catch(() => {});
    return registration;
  }).catch(() => {
    say('오프라인 준비를 다음 접속 때 다시 해볼게요');
    return null;
  });
}
