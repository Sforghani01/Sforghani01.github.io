/* 🎤 Talk instead of type, with the browser's own speech recognition (Chrome, Edge, Safari). No support, as in Firefox: no button.
   micButton(box, say): puts the button inside the box, at the right end, and the words into the box. The box keeps its size, and typed text stops before the button.
   say(text) shows what is going on; without it, a line under the form does.
   On the helper the words wait in the box, so they can be checked before they are sent. In a search box they search right away, like typing.
   It listens through pauses until Stop is clicked, the text is sent or changed by hand, or nobody talks for 15 seconds.
   🔍 Every <input type="search"> on every page gets it by itself: search.js loads this file. So a new page with a search box needs nothing extra */
(function(){
if(window.micButton)return;
var Rec=window.SpeechRecognition||window.webkitSpeechRecognition,live=null,QUIET=15000; // stops by itself after 15 seconds without a word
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
  if(live){if(live.b===b)return live.stop();live.drop()}
  // One talk can take several browser sessions: "kept" holds the words of the finished ones, "now" those of the running one
  var r=new Rec(),had=search?'':input.value.trim(),kept='',now='',err='',done=false,quiet,again,began;
  var show=function(){var t=(kept+' '+now).replace(/\s+/g,' ').trim();if(search)t=t.replace(/[.?!]+$/,'');input.value=(had&&t?had+' ':had)+t;input.scrollTop=input.scrollHeight;input.dispatchEvent(new Event('input',{bubbles:true}))};
  var finish=function(){clearTimeout(quiet);clearTimeout(again);if(live!==me)return;live=null;look(false);var got=kept||now;
   say(/not-allowed|service-not-allowed/.test(err)?'🎤 The browser blocks the microphone. Click the icon next to the address and allow it.':err==='audio-capture'?'🎤 I can\'t find a microphone.':err==='network'?'🎤 The browser can\'t reach its speech service right now. Type it, or try again.':got?(search?'':'✅ Check the words, then send.'):'🎤 I didn\'t hear anything. Click the microphone and try again.');
   if(got)input.focus({preventScroll:true})};
  var wait=function(){clearTimeout(quiet);quiet=setTimeout(function(){me.stop()},QUIET)};
  var me=live={b:b,
   stop:function(){if(done)return;done=true;clearTimeout(quiet);if(again){finish();return}try{r.stop()}catch(e){}quiet=setTimeout(finish,2000)}, // the last words can still come in
   drop:function(){done=true;clearTimeout(quiet);clearTimeout(again);live=null;look(false);say('');r.onstart=r.onresult=r.onend=r.onerror=null;try{r.abort()}catch(e){}}};
  r.lang=/^en/i.test(navigator.language)?navigator.language:'en-US';r.interimResults=true;
  r.continuous=!/Android/i.test(navigator.userAgent); // Android repeats words in a long session, so there it is one session per phrase
  r.onresult=function(e){if(live!==me)return;var t='';for(var i=0;i<e.results.length;i++)t+=(i?' ':'')+e.results[i][0].transcript.trim();now=t;if(!done)wait();show()};
  r.onerror=function(e){if(e.error!=='no-speech')err=e.error};
  // The browser also ends a session by itself, after a pause or about a minute. Go on listening, unless Stop was clicked or something is wrong
  r.onend=function(){if(live!==me)return;kept=(kept+' '+now).trim();now='';if(done||err)return finish();
   again=setTimeout(function(){again=0;begin()},Date.now()-began<1000?500:0)};
  var begin=function(){began=Date.now();try{r.start()}catch(e){err=err||'start';finish()}};
  look(true);say('🎤 Listening… click ⏹️ when you are done.');
  r.onstart=function(){r.onstart=null;wait()};quiet=setTimeout(function(){me.stop()},60000); // the first time, the browser may still be asking for permission
  begin()});
 // Sent, or typed by hand, while it still listens: drop what comes after
 var drop=function(){if(live&&live.b===b)live.drop()};
 if(form)form.addEventListener('submit',function(){drop();say('')});
 input.addEventListener('keydown',function(e){if(e.key==='Enter'&&search)drop()});
 input.addEventListener('input',function(e){if(e.isTrusted)drop()})};
// 🔍 The search boxes: the placeholder shows what is going on
window.micBoxes=function(){if(!Rec)return;document.querySelectorAll('input[type=search]').forEach(function(q){if(q.parentNode.classList.contains('mic-in'))return;
 var hint=q.placeholder;window.micButton(q,function(t){q.placeholder=t||hint})})};
window.micBoxes();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',window.micBoxes);
})();
