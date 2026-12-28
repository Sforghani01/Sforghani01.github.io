/* 🎤 Talk instead of type, with the browser's own speech recognition (Chrome, Edge, Safari). No support, as in Firefox: no button.
   micButton(box, before, say): puts the button before the element "before" and the words into the box. say(text) shows what is going on; without it, a line under the form does.
   On the helper the words wait in the box, so they can be checked before they are sent. In a search box they search right away, like typing.
   🔍 Every <input type="search"> on every page gets it by itself: search.js loads this file. So a new page with a search box needs nothing extra */
(function(){
if(window.micButton)return;
var Rec=window.SpeechRecognition||window.webkitSpeechRecognition,live=null;
window.micWorks=!!Rec;window.micBoxes=function(){};
var css=document.createElement('style');css.textContent='.mic{flex:none;font:inherit;font-size:22px;line-height:1;min-width:50px;padding:8px 10px;border-radius:12px;border:2px solid #7fb2e5;background:none;color:inherit;cursor:pointer}.mic:hover{background:rgba(127,178,229,.25)}.mic.on{border-color:#f0c46a;background:rgba(240,196,106,.3)}.mic-note{flex:none;margin:0 0 10px;font-size:16px;font-weight:700;color:#f0c46a}.mic-in{position:relative;display:flex;align-items:center;box-sizing:border-box}.mic-in>input[type=search]{flex:1 1 auto;width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding-right:56px!important}.mic-in>.mic{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:40px;min-width:0;height:40px;max-height:88%;padding:0;border:0;border-radius:50%;font-size:20px}@media print{.mic{display:none}}';document.head.appendChild(css);
window.micButton=function(input,before,say){if(!Rec)return;
 var b=document.createElement('button'),form=input.form,search=!!say;b.type='button';b.className='mic';before.parentNode.insertBefore(b,before);
 if(!say){var note=document.createElement('p');note.className='mic-note';note.setAttribute('role','status');note.hidden=true;form.insertAdjacentElement('afterend',note);say=function(t){note.textContent=t;note.hidden=!t}}
 var tip='. Your browser may send your voice to its maker, like Google, to turn it into text',look=function(on){b.textContent=on?'⏹️':'🎤';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Stop listening':'Talk instead of typing');b.title=on?'Stop listening':'Talk instead of typing'+tip};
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
// 🔍 The search boxes: the button sits inside the box, on the right, and the box keeps its size
window.micBoxes=function(){if(!Rec)return;document.querySelectorAll('input[type=search]').forEach(function(q){if(q.parentNode.className==='mic-in')return;
 var c=getComputedStyle(q),w=document.createElement('span'),had=document.activeElement===q,hint=q.placeholder;w.className='mic-in';
 w.style.flex=c.flex;w.style.margin=c.margin;w.style.maxWidth=c.maxWidth;w.style.minWidth=c.minWidth;w.style.width=/flex/.test(getComputedStyle(q.parentNode).display)?'auto':q.offsetWidth>=q.parentNode.clientWidth-4?'100%':q.offsetWidth+'px';
 q.parentNode.insertBefore(w,q);w.appendChild(q);var end=document.createElement('i');end.hidden=true;w.appendChild(end);
 window.micButton(q,end,function(t){q.placeholder=t||hint});if(had)q.focus({preventScroll:true})})};
window.micBoxes();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.micBoxes);
})();
