/* 💬 The chat on the Troubleshooting Helper. It asks one thing at a time, reads what came back and goes on from there.
   The questions and results are in guide.js. Questions are answered by ask.js, and the microphone is in mic.js.
   No live AI: what isn't on this site gets a web search and the downloaded agent.
   guideChat({box, text, slug, start, moves, others, changed, lookup}) draws into box. lookup(question) promises answers from the site's pages. moves is the conversation so far, so Back and Reload can bring it back:
   {id: the question, said: what the person picked or typed, r: a result's number | 'no' (not known) | 'help' | 'why' (explain the step) | 'ask' (which system, for the log in kind) | 'log' (where that log is: kind, note) | 'tell' (a short answer) | 'read' (the text already says it: steps, also, from readText) | 'open' (none of the picks fit: show them all) | 'site' (answers from the pages, in found) | 'go' | 'ok' (fixed) | 'still' (not fixed), to, note} */
(function(){
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var AGENT='<a class="go" href="#download">🤖 Download the AI Troubleshooting Agent ➡️</a>';
var web=function(q,topic){return '<a class="go web" target="_blank" rel="noopener noreferrer" href="'+esc(window.webSearch(q,topic))+'">🔎 Search the web for this ↗️</a>'};
// 🙋 Questions about the command itself
var HELP=[
 [/(how|where)\b.{0,25}\b(run|type|paste|enter|execute)\b|^(how|where) (do|can|should) (i|you|we) (do|use|put|open) (this|that|it)\b|what.{0,12}(terminal|command)|\b(open|start|find) (the )?(powershell|terminal|command (line|prompt))/,'🪟 On Windows: open the Start menu, type <b>PowerShell</b> and press Enter. 🍎 On a Mac: press Cmd + Space and type <b>Terminal</b>. 🐧 On Linux: open <b>Terminal</b>, or connect with SSH. Paste the command, change the parts in CAPITALS and the example names to yours, and press Enter. Then tell me what it says.'],
 [/not recognized|command not found|commandnotfound|not installed/,'That computer doesn\'t have this command. Look at the sign behind each command: 🪟 is Windows, 🐧 is Linux, 🍎 is Mac. If it\'s the right one, the tool isn\'t installed there, so try the command from another computer.'],
 [/access (is )?denied|permission denied|administrator|elevat|must be root|are you root|requires? root/,'You need more rights for this command. 🪟 Right-click PowerShell and pick <b>Run as administrator</b>. 🐧 🍎 Put <b>sudo</b> in front of it. If you don\'t have those rights, ask the person who runs that system.']];
var helpFor=function(t){for(var i=0;i<HELP.length;i++)if(HELP[i][0].test(t))return i;return -1};

window.guideChat=function(o){
 var box=o.box,moves=o.moves||[],sys=window.issueSystem(o.text),start=o.start||window.guideStart(o.slug,o.text),busy=false;
 // 🎯 A pasted error can answer the first questions by itself
 if(!o.moves&&!o.start){var R=window.readText(start,o.text);if(R.steps.length){start=R.steps[0][0];moves.push({said:'',r:'read',steps:R.steps,also:R.also})}}
 var topicOf=function(id){return id.slice(0,id.indexOf(':'))};
 var cmds=function(c){return c?'<div class="run"><code>'+esc(window.orderCmd(c,sys))+'</code></div>':''};
 var ask=function(id,again){var n=window.guideNode(id);
  return (again?'<p class="again">🔁 We did this one before. Run it again and see if the answer is different now.</p>':'')+'<p>'+esc(n[0])+'</p>'+cmds(n[1])+(n[1]?'<p class="tell">👉 Run it and tell me what you get.</p>':'')};
 var fixed=function(f){return '<p><b>🛠️ The fix:</b> '+esc(f.fix)+'</p>'+cmds(f.cmd)+'<p>✅ <b>It worked if:</b> '+esc(f.ok)+'</p><p class="tell">👉 Try it. Does it work now?</p>'};
 // 🙋 After an answer, the open step comes back, so the answers to pick from still make sense
 var short=function(x){return x.split('\n📍')[0]};
 var step=function(id,fix){return '<p class="again">↩️ <b>Back to our step:</b> '+esc(short(fix?fix.fix:window.guideNode(id)[0])+(fix?' Does it work now?':''))+'</p>'};
 var words=function(id,fix){return (fix?fix.fix+' '+fix.ok:window.guideNode(id)[0]).toLowerCase()};
 var why=function(id,fix,r){var n=window.guideNode(id);
  return fix?'<p>💡 <b>What we know:</b> '+esc(r[1])+'</p><p>🛠️ <b>What to do:</b> '+esc(fix.fix)+'</p>'+cmds(fix.cmd)+'<p>✅ <b>It worked if:</b> '+esc(fix.ok)+'</p><p class="tell">👉 Try it, then tell me if it works now.</p>'
   :'<p>💡 '+esc(n[0])+'</p>'+cmds(n[1])+'<p><b>What each answer means:</b></p><ul>'+n[2].map(function(x){return '<li><b>'+esc(x[0])+'</b>: '+esc(x[1])+'</li>'}).join('')+'</ul><p class="tell">👉 Pick the one that fits.</p>'};
 var page=function(x){return '<div class="ans">'+(x.t?'<b class="t">'+esc(x.t)+'</b>':'<div class="run"><code>'+esc(x.c)+'</code></div>')+'<p>'+esc(x.what)+'</p>'+(x.fix?'<p>👉 '+esc(x.fix)+'</p>':'')+'<a href="../'+esc(x.u)+'#ss='+encodeURIComponent(x.at)+'&amp;at='+encodeURIComponent(x.at)+'">📖 See it on: '+esc(x.sheet)+' ➡️</a></div>'};
 var clip=function(raw){return raw.length>700?raw.slice(0,700)+' …':raw};
 var me=function(s){return '<div class="msg me"><span class="who">🙋 You</span><div class="say">'+esc(s)+'</div></div>'};
 var bot=function(h){return '<div class="msg bot"><span class="who">🧩 Helper</span><div class="say">'+h+'</div></div>'};
 // Where the conversation stands: {id: the open question, fix: the fix that waits for an answer, end: 'ok' | 'still'}
 var walk=function(){var out=[],id=start,fix=null,end='',res=null,pick='',seen={},read=null;seen[id]=1;
  var go=function(to,lead){id=to;fix=null;end='';read=null;out.push(bot((lead?'<p><b>'+lead+'</b></p>':'')+ask(id,seen[id])));seen[id]=1};
  if(moves[0]&&moves[0].r==='read'&&!moves[0].said)out.push(me(clip(o.text)));
  else out.push(bot('<p>💬 Let\'s find it together, one step at a time.</p>'+ask(id)));
  moves.forEach(function(m){if(m.said)out.push(me(m.said));pick='';var at=topicOf(id);
   if(m.r==='no')out.push(bot(m.note==='hint'?'<p>'+esc(window.guideNode(id)[3][1])+'</p>':m.to?'<p>🤔 That isn\'t an answer I know for this step, but it looks like another problem: <b>'+esc(m.note)+'</b>. We can go on with that one, or you pick the closest answer below.</p>'
     :'<p>🤷 <b>I don\'t know the answer.</b> Here\'s a web search for it:</p><p>'+web(m.q||m.said,m.topic||window.topicTitle(at))+'</p><p class="again">It opens Google with your words and the topic, so take out passwords and keys first. You can also pick one of the answers below, or use the AI agent you can download: with your own AI key, it answers anything.</p><p>'+AGENT+'</p>'));
   else if(m.r==='help')out.push(bot('<p>'+HELP[m.note][1]+'</p>'));
   else if(m.r==='open'){fix=null;read=null;out.push(bot('<p>👌 Then let\'s look at all the answers.</p>'+ask(id)+'<p class="tell">👉 Pick the closest one below.</p>'))}
   else if(m.r==='read'){var s=m.steps[m.steps.length-1],x=window.guideNode(s[0])[2][s[1]],d=window.readDiff(m.said||o.text);
    var h='<p>🎯 <b>Your text already says it.</b></p>'+m.steps.map(function(q){var y=window.guideNode(q[0])[2][q[1]];return '<p>'+(q[2]?'🔍 I read <b>“'+esc(q[2])+'”</b>: ':'🔍 ')+'<b>'+esc(y[0])+'</b>. '+esc(y[1])+'</p>'}).join('');
    if(d)h+='<p>↔️ <b>In your text:</b> it expects <code>'+esc(d.want)+'</code>, but it gets <code>'+esc(d.got)+'</code>.'+(/audience|entity/i.test(s[2])?' So at the provider, change the second one to the first one.':' That\'s the difference to fix.')+'</p>';
    id=s[0];seen[id]=1;end='';
    if(typeof x[2]==='string'){id=window.guideGo(id,x[2]);fix=null;read=null;out.push(bot(h+ask(id,seen[id])));seen[id]=1}
    else{res=x;fix=x[2];read=m;out.push(bot(h+fixed(fix)))}}
   else if(m.r==='why')out.push(bot(why(id,fix,res)));
   else if(m.r==='tell')out.push(bot('<p>'+esc(m.note)+'</p>'+step(id,fix)));
   else if(m.r==='site')out.push(bot(m.found.map(page).join('')+step(id,fix)));
   else if(m.r==='ask'){pick=m.kind;out.push(bot('<p>📜 I mean <b>'+esc(window.LOGS[m.kind].what)+'</b>.</p><p class="tell">👉 '+esc(window.LOGS[m.kind].ask)+'</p>'))}
   else if(m.r==='log'){var L=window.LOGS[m.kind],l=L.list[m.note];out.push(bot('<p>📜 '+(L.list.length>1?'<b>'+esc(l[0])+':</b> ':'I mean <b>'+esc(L.what)+'</b>.</p><p>')+'📍 '+esc(l[2])+'</p>'+cmds(l[3])+step(id,fix)))}
   else if(m.r==='go')go(m.to);
   else if(m.r==='ok'){end='ok';out.push(bot('<p>🎉 <b>Great, solved!</b> Write down what it was and what fixed it, and tell the people who were waiting.</p>'))}
   else if(m.r==='still'){end='still';out.push(bot('<p>😕 Then there is something else. Pick where to go on. If nothing here helps, search the web, or take what you found so far to the AI Troubleshooting Agent you can download: with your own AI key, it works on the whole issue with you.</p><p>'+web(o.text,window.topicTitle(at))+'</p><p>'+AGENT+'</p>'))}
   else{var r=window.guideNode(id)[2][m.r];
    if(typeof r[2]==='string')go(window.guideGo(id,r[2]),esc(r[1]));
    else{res=r;fix=r[2];read=null;out.push(bot('<p><b>'+esc(r[1])+'</b></p>'+fixed(fix)))}}});
  return {out:out,id:id,fix:fix,end:end,seen:seen,pick:pick,read:read}};
 box.innerHTML='<div class="chat"><div class="talk"><div class="log" role="log" aria-label="Conversation" tabindex="0"></div><div class="opts"></div><form class="reply"><textarea rows="2" aria-label="Your answer"></textarea><button class="btn">💬 Send</button></form></div><p class="note">🔒 Take out passwords and keys before you paste. Nothing you type here is sent anywhere.'+(window.micWorks?' 🎤 If you talk, your browser may send your voice to its maker, like Google, to turn it into text.':'')+' 🟠 means that the step changes something, so ask first if it isn\'t your system.</p><div class="row tools"><button type="button" class="chip" data-do="back">⬅️ Back one step</button><button type="button" class="chip" data-do="over">🔄 Start over</button></div></div>';
 var log=box.querySelector('.log'),opts=box.querySelector('.opts'),form=box.querySelector('.reply'),input=form.querySelector('textarea'),now;
 if(window.micButton)window.micButton(input,form.querySelector('.btn'));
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
  else if(now.fix)h=opt('✅ Yes, fixed','data-end="ok"')+opt('❌ No, still broken','data-end="still"')
   // Only what the text leaves open, and a way to all the others
   +(now.read?'<b>Not it? This could fit too:</b>'+now.read.also.map(function(i){return opt(window.guideNode(now.id)[2][i][0],'data-r="'+i+'"')}).join('')+opt('🤷 Something else','data-do="all"'):'');
  else h=(last.r==='no'&&last.to?opt('➡️ Go on with: '+last.note,'data-go="'+esc(last.to)+'"'):'')+window.guideNode(now.id)[2].map(function(r,i){return opt(r[0],'data-r="'+i+'"')}).join('')+opt('🤷 Something else','data-do="none"');
  // 📜 Which system: those answers come first, the ones of the step stay below them
  var which=now.pick?'<b>'+esc(window.LOGS[now.pick].ask)+'</b>'+window.LOGS[now.pick].list.map(function(x,i){return opt(x[0],'data-log="'+i+'"')}).join(''):'';
  opts.innerHTML=which+(h&&!now.end?'<b>'+(now.fix?'Did it help?':'What did you get?')+'</b>':'')+h;
  form.hidden=!!now.end;input.placeholder=now.fix?'✍️ Or type it, e.g. yes, still broken, or a question':'✍️ Or type what you got, or ask a question';
  box.querySelector('.tools').hidden=!moves.length;
  if(o.changed)o.changed({topic:topicOf(now.id),start:start,moves:moves},!!moved);
  newest();if(moved)log.parentNode.scrollIntoView({block:'nearest'})};
 var add=function(m){m.id=now.id;moves.push(m);draw(true);if(!form.hidden&&matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})};
 var clean=function(raw){return raw.toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g,' ').trim()};
 // What the person sent -> a move. A question can need the site's pages, so then it's a promise
 var read=function(raw){var t=clean(raw),said=clip(raw),topic=topicOf(now.id),k,i;
  if(now.pick&&t.length<60&&!window.asksWhy(t)&&(i=window.logPick(now.pick,t))>-1)return {said:said,r:'log',kind:now.pick,note:i};
  if(window.isAsking(raw))return question(raw,said,topic);
  // "Okta": only the name of a provider, in a step that has a log
  if(t.length<30&&!now.pick&&/\blogs?\b/.test(words(now.id,now.fix))&&LOGNAME.test(t)&&(k=window.logKind(topic,t,words(now.id,now.fix)))&&(i=window.logPick(k,t))>-1&&window.LOGS[k].list.length>1&&(now.fix||window.guideMatch(window.guideNode(now.id),raw)<0))return {said:said,r:'log',kind:k,note:i};
  return result(raw,t,said)};
 var LOGNAME=/^(it'?s |we use |i use |in |on )?(okta|(microsoft )?entra( id)?|azure( ad)?|google( workspace)?|ping( ?one| ?identity)?|ad ?fs|aws|windows|linux)$/;
 var question=function(raw,said,topic){var t=window.askWords(raw),w=words(now.id,now.fix),c=now.fix?now.fix.cmd:window.guideNode(now.id)[1],k,i,h=helpFor(t);
  if(!now.fix&&(i=window.guideNode(now.id)[2].findIndex(function(r){return clean(r[0]).replace(/^\W+/,'')===clean(raw).replace(/^\W+/,'')}))>-1)return {said:said,r:i};
  if(window.asksLog(t)&&!/\b(what|who) (is|are|does) a?n? ?logs?( mean)?$/.test(t)||window.asksWhere(t)&&/\blogs?\b/.test(w)){
   k=window.logKind(topic,t,w);i=window.logPick(k,t);if(i<0)i=window.logSystem(topic,k,w);
   return i<0?{said:said,r:'ask',kind:k}:{said:said,r:'log',kind:k,note:i}}
  if(h>0||h===0&&c)return {said:said,r:'help',note:h};
  if(window.asksWhy(t)||window.asksWhere(t)||h===0)return {said:said,r:'why'};
  // "What does 775 mean": one of the answers of this step
  if(!now.fix&&(k=window.askTerm(t))&&(i=window.guideNode(now.id)[2].filter(function(r){return (' '+clean(r[0]).replace(/[^a-z0-9]+/g,' ')+' ').indexOf(' '+k+' ')>-1})).length===1)return {said:said,r:'tell',note:i[0][0]+': '+i[0][1]};
  if(k=window.askKnow(t))return {said:said,r:'tell',note:k};
  return (o.lookup?o.lookup(raw):Promise.resolve([])).catch(function(){return []}).then(function(a){return a.length?{said:said,r:'site',found:a}:{said:said,r:'no'}})};
 // A whole error, pasted later: what does it say? Not when it only says again what we know
 var fromText=function(raw,said){if(raw.length<16)return null;var R=window.readText(now.id,raw),l=R.steps[R.steps.length-1];
  return l&&!(now.fix&&window.guideNode(l[0])[2][l[1]][2]===now.fix)?{said:said,r:'read',steps:R.steps,also:R.also}:null};
 var result=function(raw,t,said){var h=helpFor(t),m;
  if(now.fix&&raw.length>30&&(m=fromText(raw,said)))return m;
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
  if(m=fromText(raw,said))return m;
  var c=window.diagnose(raw).clues[0],to=c&&window.guideStart(c.topic,raw);
  return c&&!now.seen[to]?{said:said,r:'no',to:to,note:c.title}:{said:said,r:'no'}};
 form.addEventListener('submit',function(e){e.preventDefault();if(busy)return;var t=input.value.trim();if(!t){input.focus();return}input.value='';var m=read(t);if(!m.then)return add(m);
  // Another question or a new issue came in the meantime: that one wins
  var had=moves.length;busy=true;m.then(function(x){busy=false;if(box.contains(log)&&moves.length===had)add(x)})});
 input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
 box.firstChild.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset,say=b.textContent;
  if(d.r)add({said:say,r:+d.r});
  else if(d.go!==undefined)add({said:say,r:'go',to:d.go});
  else if(d.end)add({said:say,r:d.end});
  else if(d.log)add({said:say,r:'log',kind:now.pick,note:+d.log});
  else if(d.do==='all')add({said:say,r:'open'});
  else if(d.do==='none')add({said:say,r:'no',q:o.text});
  else if(d.do==='again'){while(moves.length&&typeof moves[moves.length-1].r!=='number'&&moves[moves.length-1].r!=='read')moves.pop();if(moves.length&&moves[moves.length-1].r==='read')moves.push({said:say,r:'open'});else moves.pop();draw(true)}
  else if(d.do==='back'){moves.pop();draw(true)}
  else if(d.do==='over'){moves.length=0;draw(true)}});
 draw(false);
};
})();
