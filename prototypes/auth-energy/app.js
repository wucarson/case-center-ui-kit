(function(){
  'use strict';
  const $=selector=>document.querySelector(selector),$$=selector=>[...document.querySelectorAll(selector)];
  const root=document.documentElement,media=matchMedia('(prefers-reduced-motion: reduce)');
  const field=EnergyField.create($('#field'),$('#field-lines'));
  let scene=new URLSearchParams(location.search).get('scene')==='mesh'?'mesh':'flow';
  let step='login',version=0,entering=false,entryFrame=0,entryStarted=0,entryDuration=0,entryProgress=0,attempts=0,locked=false;
  let paused=false,request=null,pendingLogout=false,journey=null;
  const animations=new Set();
  const formAnimations=new Set();let formMotionVersion=0,formHeightMotion=null,recoveryMessageMotion=null,recoveryMessageTarget=null;
  root.dataset.inputModality='pointer';
  document.addEventListener('pointerdown',()=>{root.dataset.inputModality='pointer';},true);
  document.addEventListener('keydown',()=>{root.dataset.inputModality='keyboard';if(formAnimations.size)stopFormContentMotion();},true);
  const allowUiMotion=()=>!media.matches&&root.dataset.inputModality!=='keyboard';
  function writeMessage(element,text,tone){
    if(element.textContent!==text)element.textContent=text;
    if(text)element.dataset.tone=tone;else delete element.dataset.tone;
  }
  function stopRecoveryMessageMotion(){
    recoveryMessageMotion?.cancel();recoveryMessageMotion=null;
    const element=$('#recovery-message');
    if(recoveryMessageTarget)writeMessage(element,recoveryMessageTarget.text,recoveryMessageTarget.tone);
    delete element.dataset.transitioning;element.removeAttribute('aria-hidden');
  }
  function stopFormContentMotion(){formAnimations.forEach(animation=>animation.cancel());formAnimations.clear();}
  function stopFormMotion(){
    formMotionVersion++;stopFormContentMotion();formHeightMotion?.cancel();formHeightMotion=null;
    delete $('.auth-forms').dataset.transitioning;stopRecoveryMessageMotion();
  }
  function revealForm(form,from,to){
    if(media.matches||from<=0||to<=0)return;
    const viewport=$('.auth-forms'),revision=formMotionVersion;viewport.dataset.transitioning='true';
    const height=viewport.animate([{height:from+'px'},{height:to+'px'}],{duration:360,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'});formHeightMotion=height;
    if(allowUiMotion()){
      const content=form.animate([{opacity:.35,transform:'translateY(8px)',clipPath:'inset(0 0 6% 0)'},{opacity:1,transform:'none',clipPath:'inset(0 0 0 0)'}],{duration:220,easing:'cubic-bezier(.23,1,.32,1)'});
      formAnimations.add(content);content.finished.then(()=>{content.cancel();formAnimations.delete(content);}).catch(()=>{});
    }
    height.finished.then(()=>{if(revision===formMotionVersion&&formHeightMotion===height){height.cancel();formHeightMotion=null;delete viewport.dataset.transitioning;updateQuiet();}}).catch(()=>{});
  }
  const read=(store,key)=>{try{return store.getItem(key);}catch{return null;}};
  const write=(store,key,value)=>{try{value===null?store.removeItem(key):store.setItem(key,value);}catch{}};
  const stored=read(localStorage,'energy-account');if(stored){$('#account').value=stored;$('#remember').checked=true;}
  const savedPause=read(localStorage,'energy-pause');paused=savedPause==='1';
  function updateQuiet(){
    if(!$('.access')||entering||!$('#workspace').hidden)return;
    const r=$('.access').getBoundingClientRect();
    field.setQuiet([(r.left+r.width/2)/innerWidth,1-(r.top+r.height/2)/innerHeight,(r.width/2+22)/innerWidth,(r.height/2+20)/innerHeight]);
    const form=$('#'+step),action=form.querySelector('.submit').getBoundingClientRect();
    const gate=FlowJourney.anchor(innerWidth,innerHeight,r,action);field.setGate([gate.x/innerWidth,1-gate.y/innerHeight]);
    const fields=[...form.querySelectorAll('.input-wrap')];
    const normalize=element=>{if(!element)return[0,0,0,0];const rect=element.getBoundingClientRect();return[(rect.left+rect.width/2)/innerWidth,1-(rect.top+rect.height/2)/innerHeight,rect.width/2/innerWidth,rect.height/2/innerHeight];};
    field.setContacts([normalize(fields[0]),normalize(fields[1]),normalize(form.querySelector('.submit'))]);
    field.setPanel([(r.left+r.width/2)/innerWidth,1-(r.top+r.height/2)/innerHeight,(r.width/2+26)/innerWidth,(r.height/2+22)/innerHeight]);
    const focused=document.activeElement;
    field.setFocus(fields[0]?.contains(focused)?1:fields[1]?.contains(focused)?2:focused===form.querySelector('.submit')?3:0);
  }
  function setScene(next){
    if(!['flow','mesh'].includes(next)||entering)return;
    scene=next;root.dataset.scene=next;field.setScene(next);
    $$('[data-design]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.design===next)));
    const url=new URL(location.href);url.searchParams.set('scene',next);history.replaceState(null,'',url);
    requestAnimationFrame(updateQuiet);
  }
  function setBrand(hex){
    if(!/^#[\da-f]{6}$/i.test(hex))return;
    const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
    const isLight=root.dataset.theme==='light';
    const lum=rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    // The identity uses the seed; controls get an accessible light tint on the dark surface.
    // 淺色主題：主色本身夠深，直接用；太亮就壓暗，白底上才看得清
    const action=isLight?(lum>.25?'#'+rgb.map(v=>Math.round(v*.55).toString(16).padStart(2,'0')).join(''):hex):lum<.3?'#'+rgb.map(v=>Math.round(v*.45+255*.55).toString(16).padStart(2,'0')).join(''):hex;
    root.style.setProperty('--brand',action);root.style.setProperty('--action',action);field.setBrand(isLight?hex:action);$('#brand').value=hex;
    const asHex=values=>'#'+values.map(value=>Math.round(value).toString(16).padStart(2,'0')).join('');
    root.style.setProperty('--brand-upstream',asHex(rgb.map((value,i)=>value*.18+rgb[(i+2)%3]*.82)));
    root.style.setProperty('--brand-downstream',asHex(rgb.map((_,i)=>rgb[(i+1)%3]*.78+[255,232,189][i]*.22)));
  }
  function error(id,text){const input=$('#'+id);input.setAttribute('aria-invalid',String(Boolean(text)));$('#'+id+'-error').textContent=text;}
  function message(id,text,tone='error',motion=true){
    if(id==='login-message'&&locked){text='帳號已鎖定，請聯絡管理員。';tone='warn';}   // 鎖定後輸入或切換表單都不會清掉提示
    const element=$('#'+id);
    if(id!=='recovery-message'){writeMessage(element,text,tone);return;}
    const smooth=motion&&step==='recovery'&&!$('#recovery').hidden&&!media.matches;
    // Repeated keystrokes keep the current collapse running instead of restarting it.
    if(smooth&&recoveryMessageTarget?.text===text&&(!text||recoveryMessageTarget.tone===tone))return;
    const frame=()=>{const style=getComputedStyle(element),visible=Boolean(element.textContent);return{height:element.getBoundingClientRect().height+'px',paddingTop:visible?style.paddingTop:'0px',paddingBottom:visible?style.paddingBottom:'0px',marginBottom:visible?style.marginBottom:'0px',borderTopWidth:visible?style.borderTopWidth:'0px',borderBottomWidth:visible?style.borderBottomWidth:'0px',opacity:visible?style.opacity:0};};
    const from=smooth?frame():null,previousText=element.textContent,previousTone=element.dataset.tone;
    stopRecoveryMessageMotion();recoveryMessageTarget={text,tone};
    if(!smooth){writeMessage(element,text,tone);return;}
    let to;
    if(text){writeMessage(element,text,tone);to=frame();}
    else{
      // Keep the painted success content until its height and opacity reach zero.
      writeMessage(element,previousText,previousTone);element.setAttribute('aria-hidden','true');
      to={height:'0px',paddingTop:'0px',paddingBottom:'0px',marginBottom:'0px',borderTopWidth:'0px',borderBottomWidth:'0px',opacity:0};
    }
    if(from.height===to.height&&from.opacity===to.opacity){stopRecoveryMessageMotion();return;}
    element.dataset.transitioning='true';
    const animation=element.animate([from,to],{duration:360,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'});recoveryMessageMotion=animation;
    animation.finished.then(()=>{if(recoveryMessageMotion===animation){stopRecoveryMessageMotion();updateQuiet();}}).catch(()=>{});
  }
  const isEmailValid=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  function syncAuthControls(){
    const button=$('#login-submit'),filled=Number(Boolean($('#account').value.trim()))+Number(Boolean($('#password').value));
    button.style.setProperty('--login-readiness',String(filled/2));button.dataset.readiness=['empty','partial','ready'][filled];
    button.disabled=filled<2||button.getAttribute('aria-busy')==='true'||entering||locked;
    const recovery=$('#recovery-submit'),email=$('#email').value.trim(),valid=isEmailValid(email);
    recovery.style.setProperty('--login-readiness',String(valid?1:email?.5:0));recovery.dataset.readiness=valid?'ready':email?'partial':'empty';
    recovery.disabled=!valid||recovery.getAttribute('aria-busy')==='true'||entering;
    for(const id of ['account','password','email']){
      const input=$('#'+id),control=input.closest('.field'),hasValue=id==='password'?Boolean(input.value):Boolean(input.value.trim());
      control.style.setProperty('--field-energy',String(control.contains(document.activeElement)?1:hasValue?.48:0));
    }
  }
  function busy(button,on,label){button.disabled=on;button.setAttribute('aria-busy',String(on));button.closest('form')?.setAttribute('aria-busy',String(on));const text=on?(button.id==='recovery-submit'?'寄送中':'登入中'):label;button.querySelector('span').textContent=EnergyLocale.translate(text,root.lang);syncAuthControls();}
  $$('.auth-action').forEach(button=>button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')root.dataset.inputModality='pointer';}));
  function clearRequest(){version++;if(request){clearTimeout(request.timer);request.resolve(false);request=null;}$$('.submit[aria-busy=true]').forEach(button=>busy(button,false,button.id==='login-submit'?'登入':'寄送重設連結'));}
  function wait(ms){const at=version;return new Promise(resolve=>{const timer=setTimeout(()=>{request=null;resolve(at===version);},ms);request={timer,resolve};});}
  function go(next){
    const changed=step!==next,from=$('.auth-forms').getBoundingClientRect().height;
    stopFormMotion();clearRequest();step=next;
    for(const name of ['login','recovery'])$('#'+name).hidden=name!==next;
    message(next==='login'?'login-message':'recovery-message','','error',false);
    field.setIntent(next==='recovery'?.1:0);
    $('#'+next+' h2').focus({preventScroll:true});
    if(changed)revealForm($('#'+next),from,$('.auth-forms').getBoundingClientRect().height);
    syncAuthControls();
    updateQuiet();
  }
  // 深淺色：預設跟系統；按過切換鈕就記住，系統再改也不跟
  const themeQuery=matchMedia('(prefers-color-scheme: light)');
  function applyTheme(next){
    root.dataset.theme=next;field.setTheme?.(next);setBrand($('#brand').value);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',next==='light'?'#f2f5f9':'#06090f');
    $('#theme').setAttribute('aria-label',next==='light'?'切換為深色模式':'切換為淺色模式');
  }
  // 切換時整頁（含背景畫布）交叉淡化；不支援或減少動態時直接切換
  function switchTheme(next){
    if(!document.startViewTransition||media.matches){applyTheme(next);return;}
    root.classList.add('theme-switching');
    document.startViewTransition(()=>applyTheme(next)).finished.finally(()=>root.classList.remove('theme-switching'));
  }
  function showPause(){
    $('#pause').setAttribute('aria-pressed',String(paused));$('#pause').setAttribute('aria-label',paused?'播放動畫':'暫停動畫');
    $('#pause svg').innerHTML=paused?'<path d="m8 5 11 7-11 7Z"/>':'<path d="M8 6v12M16 6v12"/>';
    field.pause(paused);write(localStorage,'energy-pause',paused?'1':'0');
  }
  $('#login').addEventListener('submit',async event=>{
    event.preventDefault();if(entering||step!=='login'||request||locked)return;
    const account=$('#account').value.trim(),password=$('#password').value;
    error('account',account?'':'請輸入帳號');error('password',password?'':'請輸入密碼');
    if(!account||!password){$(account?'#password':'#account').focus();return;}
    message('login-message','');busy($('#login-submit'),true,'登入');field.setIntent(.25);
    if(!await wait(450))return;busy($('#login-submit'),false,'登入');
    if(!navigator.onLine){message('login-message','無法連線，請檢查網路後重試。');field.setIntent(0);return;}
    if(account!=='energy'||password!=='demo1234'){
      attempts++;$('#password').value='';syncAuthControls();message('login-message','帳號或密碼錯誤');$('#password').focus();field.setIntent(0);
      // 連續失敗 5 次就鎖定帳號：只請使用者聯絡管理員，不顯示倒數或剩餘次數（照元件庫 auth-page 規格）
      if(attempts>=5){locked=true;message('login-message','帳號已鎖定，請聯絡管理員。','warn');syncAuthControls();}return;
    }
    attempts=0;write(localStorage,'energy-account',$('#remember').checked?account:null);field.setIntent(.7);enter();
  });
  $('#forgot').addEventListener('click',()=>go('recovery'));
  $('#recovery-back').addEventListener('click',()=>go('login'));
  $('#recovery').addEventListener('submit',async event=>{
    event.preventDefault();if(step!=='recovery'||request)return;
    const value=$('#email').value.trim();error('email',isEmailValid(value)?'':'請輸入有效的電子郵件');if($('#email-error').textContent){$('#email').focus();return;}
    message('recovery-message','');busy($('#recovery-submit'),true,'寄送重設連結');if(!await wait(450))return;busy($('#recovery-submit'),false,'寄送重設連結');
    message('recovery-message',navigator.onLine?'示範：重設連結已寄送，請查看電子郵件。':'無法連線，請檢查網路後重試。',navigator.onLine?'success':'error');updateQuiet();
  });
  for(const id of ['account','password','email'])$('#'+id).addEventListener('input',()=>{error(id,'');message(id==='email'?'recovery-message':'login-message','');syncAuthControls();});
  for(const id of ['account','password','email'])$('#'+id).addEventListener('change',syncAuthControls);
  $('#email').addEventListener('blur',event=>{if(event.relatedTarget?.closest('#recovery-back'))return;const value=$('#email').value.trim();error('email',value&&!isEmailValid(value)?'請輸入有效的電子郵件':'');updateQuiet();});
  addEventListener('pageshow',syncAuthControls);
  $('#remember').addEventListener('change',()=>{if(!$('#remember').checked)write(localStorage,'energy-account',null);});
  $('#reveal').addEventListener('click',()=>{const visible=$('#password').type==='password';$('#password').type=visible?'text':'password';$('#reveal').setAttribute('aria-pressed',String(visible));$('#reveal').setAttribute('aria-label',visible?'隱藏密碼':'顯示密碼');});
  for(const event of ['keydown','keyup'])$('#password').addEventListener(event,e=>{$('#caps').hidden=!e.getModifierState?.('CapsLock');});
  $('#password').addEventListener('blur',()=>{$('#caps').hidden=true;});
  let helpClosing=null;
  function closeHelp(immediate=false){
    const dialog=$('#help-dialog');if(!dialog.open)return;
    if(helpClosing){if(!immediate)return;helpClosing.cancel();helpClosing=null;}
    if(immediate||!allowUiMotion()){dialog.close();return;}
    const current=getComputedStyle(dialog),from={opacity:current.opacity,transform:current.transform};
    dialog.getAnimations?.().forEach(animation=>animation.cancel());
    const animation=dialog.animate([from,{opacity:0,transform:'translateY(4px) scale(.99)'}],{duration:140,easing:'cubic-bezier(.23,1,.32,1)'});helpClosing=animation;
    animation.finished.then(()=>{if(helpClosing===animation){dialog.close();helpClosing=null;animation.cancel();}}).catch(()=>{});
  }
  $('#help').addEventListener('click',()=>{if(!$('#help-dialog').open)$('#help-dialog').showModal();});$('#help-close').addEventListener('click',()=>closeHelp());
  $('#help-dialog').addEventListener('cancel',event=>{event.preventDefault();closeHelp(true);});
  function finishEntry(){
    if(!entering)return;entering=false;if(entryFrame)cancelAnimationFrame(entryFrame);entryFrame=0;
    journey?.finish();journey=null;
    animations.forEach(animation=>{try{animation.finish();}catch{}});animations.clear();
    field.setEntry(1);entryProgress=1;
    root.dataset.screen='workspace';field.pause(true);
    $('#authentication').hidden=true;$('#skip').hidden=true;$('#workspace').style.opacity='';$('#workspace').style.transform='';
    $$('#workspace [data-fly]').forEach(element=>{element.style.opacity='';element.style.transform='';});
    $$('[data-design]').forEach(button=>button.disabled=false);
    $('#workspace-title').focus({preventScroll:true});
    if(pendingLogout){pendingLogout=false;logout();}
  }
  function tweenEntry(now){
    if(!entering)return;
    if(entryStarted<0)entryStarted=now;   // 時間軸從第一個畫面起算，與 WAAPI 動畫同一時刻開始，準備工作不吃掉開頭
    const t=Math.min(1,(now-entryStarted)/entryDuration),eased=1.-Math.pow(1.-t,3);
    entryProgress=scene==='flow'?t:eased;field.setEntry(entryProgress);journey?.render(t);
    if(t<1)entryFrame=requestAnimationFrame(tweenEntry);else finishEntry();
  }
  function animate(element,keyframes,options){const animation=element.animate(keyframes,options);animations.add(animation);animation.finished.catch(()=>{}).finally(()=>{animations.delete(animation);animation.cancel();});return animation;}
  // 登入頁進場：背景亮起 → 玻璃卡片淡入（邊框光同步）→ 內容由上往下依序浮現；登出回來只淡入 300ms
  let introAnimations=[];
  function stopIntro(){introAnimations.forEach(animation=>animation.cancel());introAnimations=[];field.setIntro(0,0,false);}
  function playIntro(full){
    introAnimations.forEach(animation=>animation.cancel());introAnimations=[];
    if(media.matches){field.setIntro(0,0,false);return;}
    const EASE='cubic-bezier(.22,1,.36,1)',card=$('.access');
    const run=(element,frames,options)=>{if(typeof element?.animate!=='function')return;const animation=element.animate(frames,{fill:'backwards',easing:EASE,...options});animation.finished.catch(()=>{});introAnimations.push(animation);};
    if(!full){run(card,[{opacity:0},{opacity:1}],{duration:300});field.setIntro(300,0,false);return;}
    ['#field','#field-lines'].forEach(selector=>run($(selector),[{opacity:0},{opacity:1}],{duration:400,easing:'ease-out'}));
    run(card,[{opacity:0},{opacity:1}],{duration:440,delay:120});field.setIntro(440,120,true);   // 卡片只淡入不位移，WebGL 邊框才對得準
    const form=[...card.querySelectorAll('form')].find(element=>!element.hidden);
    const items=[card.querySelector('.access-brand'),...(form?form.querySelectorAll(':scope>.form-heading,:scope>.field,:scope>.form-options,:scope>.auth-action'):[]),card.querySelector('.access-footer')].filter(Boolean);
    items.forEach((element,index)=>run(element,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320,delay:200+index*40}));
  }
  function enter(){
    if(entering||!$('#workspace').hidden)return;
    applyWarroomStyles();stopIntro();
    stopFormMotion();clearRequest();entering=true;
    root.dataset.screen='transition';
    $$('.settings').forEach(details=>details.open=false);$$('[data-design]').forEach(button=>button.disabled=true);
    $('#authentication').inert=true;$('#workspace').hidden=false;$('#announcer').textContent='登入成功，已進入能源管理系統。';
    $('#password').value='';$('#password').type='password';$('#reveal').setAttribute('aria-pressed','false');$('#reveal').setAttribute('aria-label','顯示密碼');
    // 每次登入都播完整進場（不再因同一分頁已看過而縮短）；能流：一圈光暈（約 1.5 秒）→ 淡化轉場 → 戰情室進場；桌機、手機都是 2 秒（依 3 秒基準等比縮短）
    entryDuration=media.matches?0:scene==='flow'?2000:1050;
    if($('#slow-motion').checked)entryDuration*=3;
    if(!entryDuration){finishEntry();return;}
    $('#skip').hidden=false;entryStarted=-1;entryFrame=requestAnimationFrame(tweenEntry);
    if(scene==='flow'){
      journey=FlowJourney.create({access:$('.access'),workspace:$('#workspace'),duration:entryDuration,field});
      $('#workspace-title').focus({preventScroll:true});return;
    }
    animate($('.access'),[{opacity:1,transform:'none'},{opacity:0,transform:scene==='flow'?'translateX(-22px)':'translateX(22px)'}],{duration:200,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
    animate($('#workspace'),[{opacity:0},{opacity:1}],{duration:500,delay:270,fill:'both',easing:'cubic-bezier(.22,1,.36,1)'});
    $$('#workspace [data-fly]').forEach((element,index)=>animate(element,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:280,delay:350+index*45,fill:'both',easing:'cubic-bezier(.22,1,.36,1)'}));
    $('#workspace-title').focus({preventScroll:true});
  }
  function logout(){
    if(entering){pendingLogout=true;finishEntry();return;}
    clearRequest();root.dataset.screen='auth';$('#workspace').hidden=true;$('#authentication').hidden=false;$('#authentication').inert=false;$('.access').style.opacity='';$('#announcer').textContent='已登出。';field.setEntry(0);entryProgress=0;field.setIntent(0);field.pause(paused);$('#login-message').textContent='';go('login');$('#account').value?$('#password').focus():$('#account').focus();
    playIntro(false);
  }
  $('#logout').addEventListener('click',logout);$('#preview').addEventListener('click',enter);$('#skip').addEventListener('click',finishEntry);
  $('#replay').addEventListener('click',()=>{if(entering)finishEntry();logout();enter();});
  $('#pause').addEventListener('click',()=>{paused=!paused;showPause();});
  $('#theme').addEventListener('click',()=>{const next=root.dataset.theme==='light'?'dark':'light';write(localStorage,'energy-theme',next);switchTheme(next);});
  themeQuery.addEventListener('change',e=>{if(!read(localStorage,'energy-theme'))switchTheme(e.matches?'light':'dark');});$('#brand').addEventListener('input',e=>setBrand(e.target.value));
  $$('[data-design]').forEach(button=>button.addEventListener('click',()=>setScene(button.dataset.design)));
  // 戰情室互動（元件庫結構）：側欄、期間切換、告警篩選、開關都只更新畫面狀態，不串資料
  const navItems=$$('#workspace .sd-it');
  function placeIndicator(){const current=$('#workspace .sd-it.on'),indicator=$('#workspace .sd-ind');if(!current||!indicator)return;indicator.style.height=current.offsetHeight+'px';indicator.style.transform=`translateY(${current.offsetTop}px)`;}
  function choosePage(item){
    const title=item.dataset.page||'戰情總覽';$('#workspace-title').textContent=title;
    if(item.dataset.page)$('#announcer').textContent=`${title}頁為設計預覽，尚未串接資料。`;
    navItems.forEach(other=>{other.classList.toggle('on',other===item);if(other===item)other.setAttribute('aria-current','page');else other.removeAttribute('aria-current');});placeIndicator();
  }
  navItems.forEach(item=>{item.addEventListener('click',()=>choosePage(item));item.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choosePage(item);}});});
  function pickSegment(group,option){
    const options=[...group.querySelectorAll('[role=radio]')],index=options.indexOf(option);
    options.forEach(other=>{const on=other===option;other.classList.toggle('on',on);other.setAttribute('aria-checked',String(on));other.tabIndex=on?0:-1;});
    const thumb=group.querySelector(':scope>i');if(thumb)thumb.style.transform=`translateX(${index*100}%)`;
    if(option.dataset.filter)$$('#workspace .wr-alerts .lst>li').forEach(row=>row.hidden=option.dataset.filter!=='all'&&row.dataset.level!==option.dataset.filter);
  }
  $$('#workspace .seg').forEach(group=>{
    group.addEventListener('click',e=>{const option=e.target.closest('[role=radio]');if(option)pickSegment(group,option);});
    group.addEventListener('keydown',e=>{const options=[...group.querySelectorAll('[role=radio]')],index=options.indexOf(e.target.closest('[role=radio]'));if(index<0)return;
      const step=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;
      if(step){e.preventDefault();const next=options[(index+step+options.length)%options.length];pickSegment(group,next);next.focus();}else if(e.key===' '||e.key==='Enter'){e.preventDefault();pickSegment(group,options[index]);}});
  });
  $$('#workspace .tgr[role=switch]').forEach(toggle=>{const flip=()=>{const on=!toggle.classList.contains('on');toggle.classList.toggle('on',on);toggle.setAttribute('aria-checked',String(on));};toggle.addEventListener('click',flip);toggle.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip();}});});
  const clock=$('#wr-clock');function tick(){const now=new Date();clock.textContent=now.toLocaleTimeString('en-GB',{hour12:false});clock.dateTime=now.toISOString();}
  tick();setInterval(tick,1000);new ResizeObserver(placeIndicator).observe($('#workspace .sd-list'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&entering){e.preventDefault();finishEntry();}});
  media.addEventListener('change',e=>{if(e.matches){stopFormMotion();if(entering)finishEntry();if(helpClosing)closeHelp(true);}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFormMotion();if(entering)finishEntry();}});
  addEventListener('resize',()=>{stopFormMotion();if(entering)finishEntry();updateQuiet();});
  new ResizeObserver(updateQuiet).observe($('.access'));
  document.addEventListener('energy-language',updateQuiet);
  addEventListener('scroll',updateQuiet,{passive:true});
  document.addEventListener('focusin',()=>{syncAuthControls();updateQuiet();});
    document.addEventListener('focusout',()=>{queueMicrotask(()=>{syncAuthControls();updateQuiet();});});
  function connectionState(){$$('.connection').forEach(element=>{element.dataset.state=navigator.onLine?'online':'offline';element.lastChild.textContent=navigator.onLine?(element.closest('#workspace')?'運轉正常':'連線正常'):'網路中斷';});}
  addEventListener('online',connectionState);addEventListener('offline',connectionState);
  // 暖身：戰情室第一次顯示時瀏覽器要整理元件庫樣式（約 70ms），趁閒置先不可見地排版一次，登入進場開頭就不會卡頓
  let prewarmed=false;
  function applyWarroomStyles(){const link=$('#warroom-styles');if(link&&link.media!=='all')link.media='all';}
  function prewarmWorkspace(){const workspace=$('#workspace');if(prewarmed||!workspace.hidden||entering)return;prewarmed=true;applyWarroomStyles();workspace.style.visibility='hidden';workspace.hidden=false;void workspace.offsetHeight;workspace.hidden=true;workspace.style.visibility='';}
  // 戰情室版面預先排版約 130ms：等開頁進場與光束抵達（約 2.6 秒）都結束才做，不卡進場動畫
  setTimeout(()=>(window.requestIdleCallback||(callback=>setTimeout(callback,0)))(prewarmWorkspace,{timeout:1500}),2800);
  $('#password').addEventListener('focus',()=>setTimeout(prewarmWorkspace,0),{once:true});   // 很快就輸入密碼的人，在聚焦密碼欄時先排版
  // 對外版本只留暫停（自動播放動畫須可停止）與語言；場景切換、主色、慢速等設計工具加 ?tools 才顯示
  if(!new URLSearchParams(location.search).has('tools'))$$('.scene-switch,.settings').forEach(element=>element.hidden=true);
  root.dataset.screen='auth';setScene(scene);applyTheme(root.dataset.theme==='light'?'light':'dark');showPause();connectionState();syncAuthControls();updateQuiet();playIntro(true);
  window.EnergyPreview={enter,logout,setScene,setBrand,field,get state(){return{scene,step,entering,entryProgress,webgl:field.available};}};
})();
