/* 🎤 Talk instead of type, with the browser's own speech recognition (Chrome, Edge, Safari). No support, as in Firefox: no button.
   micButton(box, say): puts the button inside the box, at the right end, and the words into the box. The box keeps its size, and typed text stops before the button.
   say(text) shows what is going on; without it, a line under the form does.
   On the helper the words wait in the box, so they can be checked before they are sent. In a search box they search right away, like typing.
   🔍 Every <input type="search"> on every page gets it by itself: search.js loads this file. So a new page with a search box needs nothing extra */
(function(){
if(window.micButton)return;
var Rec=window.SpeechRecognition||window.webkitSpeechRecognition,live=null;
window.micWorks=!!Rec;window.micBoxes=function(){};
var css=document.createElement('style');css.textContent='.mic-in{position:relative;display:flex;align-items:center;box-sizing:border-box}.mic-in>input[type=search],.mic-in>textarea{flex:1 1 auto;width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding-right:56px!important}.mic-in>.mic{position:absolute;right:8px;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;width:38px;height:38px;max-height:88%;padding:0;border:0;border-radius:50%;background:none;color:inherit;opacity:.75;cursor:pointer}.mic-in>.mic:hover,.mic-in>.mic:focus-visible{opacity:1;background:rgba(127,178,229,.25)}.mic-in>.mic.on{opacity:1;color:#f0c46a;background:rgba(240,196,106,.25)}.mic svg{width:22px;height:22px;display:block}.mic-in.tall{align-items:stretch}.mic-in.tall>textarea{padding-right:68px!important}.mic-in.tall>.mic{right:20px;top:auto;bottom:10px;transform:none}.mic-note{flex:none;margin:0 0 10px;font-size:16px;font-weight:700;color:#f0c46a}@media print{.mic{display:none}}';document.head.appendChild(css);
var svg=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
var MIC=svg('<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3"/>'),STOP=svg('<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>');
// 📦 A frame around the box that takes over its place and size, so the button can sit inside
var wrap=function(q){var c=getComputedStyle(q),w=document.createElement('span'),tall=q.tagName==='TEXTAREA',had=document.activeElement===q;w.className='mic-in'+(tall?' tall':'');w.style.margin=c.margin;
 if(!tall){w.style.flex=c.flex;w.style.maxWidth=c.maxWidth;w.style.minWidth=c.minWidth;w.style.width=/flex/.test(getComputedStyle(q.parentNode).display)?'auto':q.offsetWidth>=q.parentNode.clientWidth-4?'100%':q.offsetWidth+'px'}
 q.parentNode.insertBefore(w,q);w.appendChild(q);if(had)q.focus({preventScroll:true});return w};
window.micButton=function(input,say){if(!Rec)return;
 var b=document.createElement('button'),form=input.form,search=!!say;b.type='button';b.className='mic';wrap(input).appendChild(b);
 if(!say){var note=document.createElement('p');note.className='mic-note';note.setAttribute('role','status');note.hidden=true;form.insertAdjacentElement('afterend',note);say=function(t){note.textContent=t;note.hidden=!t}}
 var tip='. Your browser may send your voice to its maker, like Google, to turn it into text',look=function(on){b.innerHTML=on?STOP:MIC;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Stop listening':'Talk instead of typing');b.title=on?'Stop listening':'Talk instead of typing'+tip};
 look(false);
 b.addEventListener('click',function(){
  if(live){var mine=live.b===b;live.r.stop();if(mine)return}
  var r=new Rec(),had=search?'':input.value.trim(),err='',got=false;live={r:r,b:b};if(search)input.value='';
  r.lang=/^en/i.test(navigator.language)?navigator.language:'en-US';r.interimResults=true;r.continuous=false;
  r.onresult=function(e){if(r.off)return;var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;t=t.trim();if(search)t=t.replace(/[.?!]+$/,'');got=!!t;input.value=(had?had+' ':'')+t;input.scrollTop=input.scrollHeight;input.dispatchEvent(new Event('input',{bubbles:true}))};
  r.onerror=function(e){err=e.error};
  r.onend=function(){if(live&&live.r===r)live=null;look(false);if(r.off)return say('');
   say(got?(search?'':'✅ Check the words, then send.'):/not-allowed|service-not-allowed/.test(err)?'🎤 The browser blocks the microphone. Click the icon next to the address and allow it.':err==='audio-capture'?'🎤 I can\'t find a microphone.':err==='network'?'🎤 The browser can\'t reach its speech service right now. Type it, or try again.':'🎤 I didn\'t hear anything. Click the microphone and try again.');
   if(got)input.focus({preventScroll:true})};
  look(true);say('🎤 Listening… talk now.');
  try{r.start()}catch(e){live=null;look(false);say('🎤 The microphone didn\'t start. Try again.')}});
 // Sent while it still listens: drop what comes after
 if(form)form.addEventListener('submit',function(){if(live&&live.b===b){live.r.off=true;live.r.abort()}say('')})};
// 🔍 The search boxes: the placeholder shows what is going on
window.micBoxes=function(){if(!Rec)return;document.querySelectorAll('input[type=search]').forEach(function(q){if(q.parentNode.classList.contains('mic-in'))return;
 var hint=q.placeholder;window.micButton(q,function(t){q.placeholder=t||hint})})};
window.micBoxes();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.micBoxes);
})();
