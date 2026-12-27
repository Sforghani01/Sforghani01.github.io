/* 💬 The chat on the Troubleshooting Helper. It asks one thing at a time, reads what came back and goes on from there.
   The questions and results are in guide.js. No live AI: a result that isn't in there points to the downloaded agent.
   guideChat({box, text, slug, start, moves, others, changed}) draws into box. moves is the conversation so far, so Back and Reload can bring it back:
   {id: the question, said: what the person picked or typed, r: a result's number | 'no' (not known) | 'help' | 'go' | 'ok' (fixed) | 'still' (not fixed), to, note} */
(function(){
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var AGENT='<a class="go" href="#download">🤖 Download the AI Troubleshooting Agent ➡️</a>';
var DONTKNOW='🤷 <b>I don\'t know that result.</b> If one of the answers below comes close, pick it. If none fits, use the AI Troubleshooting Agent you can download: with your own AI key, it reads any result and goes on from there.<br>'+AGENT;
// 🙋 Questions about the command itself
var HELP=[
 [/(how|where).{0,30}(run|type|paste|put|open|enter|do (i|you|that|this))|what.{0,12}terminal/,'🪟 On Windows: open the Start menu, type <b>PowerShell</b> and press Enter. 🍎 On a Mac: press Cmd + Space and type <b>Terminal</b>. 🐧 On Linux: open <b>Terminal</b>, or connect with SSH. Paste the command, change the parts in CAPITALS and the example names to yours, and press Enter. Then tell me what it says.'],
 [/not recognized|command not found|commandnotfound|not installed/,'That computer doesn\'t have this command. Look at the sign behind each command: 🪟 is Windows, 🐧 is Linux, 🍎 is Mac. If it\'s the right one, the tool isn\'t installed there, so try the command from another computer.'],
 [/access (is )?denied|permission denied|administrator|elevat|must be root|are you root|requires? root/,'You need more rights for this command. 🪟 Right-click PowerShell and pick <b>Run as administrator</b>. 🐧 🍎 Put <b>sudo</b> in front of it. If you don\'t have those rights, ask the person who runs that system.']];
var helpFor=function(t){for(var i=0;i<HELP.length;i++)if(HELP[i][0].test(t))return i;return -1};

window.guideChat=function(o){
 var box=o.box,moves=o.moves||[],sys=window.issueSystem(o.text),start=o.start||window.guideStart(o.slug,o.text);
 var topicOf=function(id){return id.slice(0,id.indexOf(':'))};
 var cmds=function(c){return c?'<div class="run"><code>'+esc(window.orderCmd(c,sys))+'</code></div>':''};
 var ask=function(id,again){var n=window.guideNode(id);
  return (again?'<p class="again">🔁 We did this one before. Run it again and see if the answer is different now.</p>':'')+'<p>'+esc(n[0])+'</p>'+cmds(n[1])+(n[1]?'<p class="tell">👉 Run it and tell me what you get.</p>':'')};
 var fixed=function(f){return '<p><b>🛠️ The fix:</b> '+esc(f.fix)+'</p>'+cmds(f.cmd)+'<p>✅ <b>It worked if:</b> '+esc(f.ok)+'</p><p class="tell">👉 Try it. Does it work now?</p>'};
 var me=function(s){return '<div class="msg me"><span class="who">🙋 You</span><div class="say">'+esc(s)+'</div></div>'};
 var bot=function(h){return '<div class="msg bot"><span class="who">🧩 Helper</span><div class="say">'+h+'</div></div>'};
 // Where the conversation stands: {id: the open question, fix: the fix that waits for an answer, end: 'ok' | 'still'}
 var walk=function(){var out=[],id=start,fix=null,end='',seen={};seen[id]=1;
  var go=function(to,lead){id=to;fix=null;end='';out.push(bot((lead?'<p><b>'+lead+'</b></p>':'')+ask(id,seen[id])));seen[id]=1};
  out.push(bot('<p>💬 Let\'s find it together, one step at a time.</p>'+ask(id)));
  moves.forEach(function(m){out.push(me(m.said));
   if(m.r==='no')out.push(bot(m.note==='hint'?'<p>'+esc(window.guideNode(id)[3][1])+'</p>':m.to?'<p>🤔 That isn\'t an answer I know for this step, but it looks like another problem: <b>'+esc(m.note)+'</b>. We can go on with that one, or you pick the closest answer below.</p>':DONTKNOW));
   else if(m.r==='help')out.push(bot('<p>'+HELP[m.note][1]+'</p>'));
   else if(m.r==='go')go(m.to);
   else if(m.r==='ok'){end='ok';out.push(bot('<p>🎉 <b>Great, solved!</b> Write down what it was and what fixed it, and tell the people who were waiting.</p>'))}
   else if(m.r==='still'){end='still';out.push(bot('<p>😕 Then there is something else. Pick where to go on. If nothing here helps, take what you found so far to the AI Troubleshooting Agent you can download: with your own AI key, it works on the whole issue with you.</p>'+AGENT))}
   else{var r=window.guideNode(id)[2][m.r];
    if(typeof r[2]==='string')go(window.guideGo(id,r[2]),esc(r[1]));
    else{fix=r[2];out.push(bot('<p><b>'+esc(r[1])+'</b></p>'+fixed(fix)))}}});
  return {out:out,id:id,fix:fix,end:end,seen:seen}};
 box.innerHTML='<div class="chat"><div class="talk"><div class="log" role="log" aria-label="Conversation" tabindex="0"></div><div class="opts"></div><form class="reply"><textarea rows="2" aria-label="Your answer"></textarea><button class="btn">💬 Send</button></form></div><p class="note">🔒 Take out passwords and keys before you paste. Nothing you type here is sent anywhere. 🟠 means that the step changes something, so ask first if it isn\'t your system.</p><div class="row tools"><button type="button" class="chip" data-do="back">⬅️ Back one step</button><button type="button" class="chip" data-do="over">🔄 Start over</button></div></div>';
 var log=box.querySelector('.log'),opts=box.querySelector('.opts'),form=box.querySelector('.reply'),input=form.querySelector('textarea'),now;
 // Like any chat: the newest message sits at the bottom, right above the answers and the reply box, and older ones scroll up. One that is too long to fit shows from its first line
 var newest=function(){var m=log.lastChild;if(m)log.scrollTop=m.offsetHeight>log.clientHeight?m.offsetTop:log.scrollHeight};
 new ResizeObserver(newest).observe(log);
 var opt=function(label,attr){return '<button type="button" class="chip opt" '+attr+'>'+esc(label)+'</button>'};
 var draw=function(moved){now=walk();
  // Only what changed is drawn, so a screen reader reads just the new messages
  var same=0;while(log.children[same]&&log.children[same].src===now.out[same])same++;
  while(log.children.length>same)log.lastChild.remove();
  now.out.slice(same).forEach(function(h){log.insertAdjacentHTML('beforeend',h);log.lastChild.src=h});
  var last=moves[moves.length-1]||{},h='';
  if(now.end==='ok')h='';
  else if(now.end==='still'){h=opt('⬅️ Look at the last question again','data-do="again"');
   var more=(o.others||[]).filter(function(s){return !now.seen[window.guideStart(s,o.text)]}).slice(0,3);
   h+=more.map(function(s){return opt('🔀 '+window.topicTitle(s),'data-go="'+esc(window.guideStart(s,o.text))+'"')}).join('')+(now.seen[':changed']?'':opt('🔄 Look for what changed','data-go=":changed"'))}
  else if(now.fix)h=opt('✅ Yes, fixed','data-end="ok"')+opt('❌ No, still broken','data-end="still"');
  else h=(last.r==='no'&&last.to?opt('➡️ Go on with: '+last.note,'data-go="'+esc(last.to)+'"'):'')+window.guideNode(now.id)[2].map(function(r,i){return opt(r[0],'data-r="'+i+'"')}).join('')+opt('🤷 Something else','data-do="none"');
  opts.innerHTML=(h&&!now.end?'<b>'+(now.fix?'Did it help?':'What did you get?')+'</b>':'')+h;
  form.hidden=!!now.end;input.placeholder=now.fix?'✍️ Or type it, e.g. yes, or still broken':'✍️ Or type or paste what you got';
  box.querySelector('.tools').hidden=!moves.length;
  if(o.changed)o.changed({topic:topicOf(now.id),start:start,moves:moves},!!moved);
  newest();if(moved)log.parentNode.scrollIntoView({block:'nearest'})};
 var add=function(m){m.id=now.id;moves.push(m);draw(true);if(!form.hidden&&matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})};
 var read=function(raw){var t=raw.toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g,' ').trim(),said=raw.length>700?raw.slice(0,700)+' …':raw,asks=/\?$|^(how|where|what)\b/.test(t),h=helpFor(t);
  if(asks&&h>-1)return {said:said,r:'help',note:h};
  if(now.fix){
   if(/no (more )?(errors?|problems?)\b/.test(t))return {said:said,r:'ok'};
   if(/\b(not|still|no|nope|same|fails?|failed|broken)\b|n't\b/.test(t))return {said:said,r:'still'};
   if(/\b(yes|yep|yeah|fixed|works?|working|solved|good|ok|okay|done|thanks?|200)\b/.test(t))return {said:said,r:'ok'};
   return h>-1?{said:said,r:'help',note:h}:{said:said,r:'no'}}
  var n=window.guideNode(now.id),i=window.guideMatch(n,raw);
  if(i>-1)return {said:said,r:i};
  if(n[3]&&n[3][0].test(t))return {said:said,r:'no',note:'hint'};
  if(h>-1)return {said:said,r:'help',note:h};
  if(/^(it'?s )?(fixed|solved|works now|it works now|working now)\b/.test(t))return {said:said,r:'ok'};
  var c=window.diagnose(raw).clues[0],to=c&&window.guideStart(c.topic,raw);
  return c&&!now.seen[to]?{said:said,r:'no',to:to,note:c.title}:{said:said,r:'no'}};
 form.addEventListener('submit',function(e){e.preventDefault();var t=input.value.trim();if(!t){input.focus();return}input.value='';add(read(t))});
 input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
 box.firstChild.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset,say=b.textContent;
  if(d.r)add({said:say,r:+d.r});
  else if(d.go!==undefined)add({said:say,r:'go',to:d.go});
  else if(d.end)add({said:say,r:d.end});
  else if(d.do==='none')add({said:say,r:'no'});
  else if(d.do==='again'){while(moves.length&&typeof moves[moves.length-1].r!=='number')moves.pop();moves.pop();draw(true)}
  else if(d.do==='back'){moves.pop();draw(true)}
  else if(d.do==='over'){moves.length=0;draw(true)}});
 draw(false);
};
})();
