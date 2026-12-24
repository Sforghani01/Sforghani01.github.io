/* Links each cheat-sheet command to the troubleshooting topic(s) that use it. */
(function(){
var F=window.PLAYBOOK,M=window.TOPIC_META;if(!F||!M)return;
var me=document.currentScript,prefer=(me&&me.dataset.prefer||'').split(',').filter(Boolean);
var STOP={cat:1,ls:1,cd:1,cp:1,mv:1,rm:1,nano:1,vim:1,pwd:1,sudo:1,find:1,grep:1,tail:1,less:1,echo:1,the:1,and:1,set:1,get:1,new:1,run:1,test:1,man:1,help:1,'-h':1,'--help':1,try:1,last:1,select:1,check:1,error:1,from:1,python:1,python3:1};
var words=function(s){return (String(s).toLowerCase().match(/[a-z][a-z0-9_.\-]{1,}/g)||[])};
var idx=[];
var firsts=function(s,w){String(s).split(/·|\||\n|,|;| or | then /).forEach(function(p){var t=words(p.replace(/^\s*sudo\s+/i,''))[0];if(t&&!STOP[t])w[t]=1})};
for(var i=1;i<F.length;i++){var w={};(F[i].cmds||[]).forEach(function(r){firsts(r[0],w)});(F[i].steps||[]).forEach(function(r){if(r[0]!=='§')firsts(r[2],w)});idx.push([i,w])}
var order=function(a){var p=prefer.indexOf(M[a].slug);return p<0?99:p};
var base='../../study/troubleshooting/topic.html?t=';
var short=function(t){return t.replace(/[:(].*$/,'').trim()};
function tag(tr){
 if(tr.dataset.ts)return;tr.dataset.ts=1;
 var c=tr.querySelector('code');if(!c||/^\s*['"‘“\[\.\{(]/.test(c.textContent))return;
 var keys={};c.textContent.split(/·|\||\n/).forEach(function(p){var t=words(p.replace(/^\s*sudo\s+/i,''))[0];if(t&&!STOP[t])keys[t]=1});
 var hits=idx.filter(function(e){for(var k in keys)if(e[1][k])return true;return false}).map(function(e){return e[0]});
 if(!hits.length)return;
 hits.sort(function(a,b){return order(a)-order(b)});
 var pre=hits.filter(function(i){return order(i)<99});hits=pre;if(!hits.length)return;
 var td=tr.lastElementChild;if(!td)return;
 var d=document.createElement('div');d.className='tslinks';
 d.innerHTML=hits.slice(0,2).map(function(i){return '<a href="'+base+M[i].slug+'">🛠️ '+short(F[i].t)+'</a>'}).join(' ');
 td.appendChild(d);
}
var st=document.createElement('style');
st.textContent='.tslinks{margin-top:6px;display:flex;flex-wrap:wrap;gap:6px}.tslinks a{font-size:13px;font-weight:700;padding:2px 9px;border:1.5px solid currentColor;border-radius:99px;text-decoration:none;white-space:nowrap}';
document.head.appendChild(st);
var scan=function(){document.querySelectorAll('tr').forEach(tag)};
scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();
/* Paired sections: this tab <-> the same section on the troubleshooting topic pages. */
(function(){
var M=window.TOPIC_META,F=window.PLAYBOOK;if(!M||!F)return;
var me=[].slice.call(document.scripts).find(function(s){return s.src.indexOf('ts-links.js')>=0});
var sheet=me&&me.dataset.sheet;if(!sheet)return;
var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));if(!tabs.length)return;
var name=function(b){return b.textContent.trim()};
var order=(me.dataset.prefer||'').split(',');
var rank=function(i){var p=order.indexOf(M[i].slug);return p<0?99:p};
var pairsFor=function(tab){var out=[];M.forEach(function(m,i){if(!m||!m.pairs)return;['basics','steps','commands'].forEach(function(k){(m.pairs[k]||[]).forEach(function(x){if(x.c===sheet&&x.tab===tab)out.push([i,k])})})});return out.sort(function(a,b){return rank(a[0])-rank(b[0])})};
var bar=document.createElement('p');bar.className='pairbar';
var st=document.createElement('style');st.textContent='.pairbar{margin:8px 0;font-weight:700;font-size:16px}.pairbar a{display:inline-block;font-weight:700;padding:4px 12px;border:2px solid currentColor;border-radius:99px;text-decoration:none;margin:3px 0}.pairbar:empty{display:none}';document.head.appendChild(st);
var list=tabs[0].parentElement;list.parentElement.insertBefore(bar,list.nextSibling);
var lbl={basics:'🧩 Basics',steps:'🛠️ Troubleshooting steps',commands:'⌨️ Troubleshooting commands'};
var draw=function(){var sel=[].slice.call(list.querySelectorAll('[role=tab]')).find(function(b){return b.getAttribute('aria-selected')==='true'});var ps=sel?pairsFor(name(sel)):[];
 bar.innerHTML=ps.length?'↔️ Same section in troubleshooting: '+ps.map(function(p){return '<a href="../../study/troubleshooting/topic.html?t='+M[p[0]].slug+'#'+p[1]+'">'+F[p[0]].t.replace(/[:(].*$/,'').trim()+' › '+lbl[p[1]]+' ➡️</a>'}).join(' · '):''};
document.addEventListener('click',function(e){if(e.target.closest('[role=tab]'))setTimeout(draw,0)});
var h=decodeURIComponent(location.hash||'');if(h.indexOf('#tab=')===0){var want=h.slice(5);var b=tabs.find(function(x){return name(x)===want});if(b)b.click();}
setTimeout(draw,0);
})();
/* 🛠️ Troubleshooting steps tab: shows the troubleshooting steps of this sheet's topics, from the same data the Playbook uses. */
(function(){
var M=window.TOPIC_META,F=window.PLAYBOOK;if(!M||!F)return;
var me=[].slice.call(document.scripts).find(function(s){return s.src.indexOf('ts-links.js')>=0});
var sheet=me&&me.dataset.sheet;if(!sheet)return;
var prefer=(me.dataset.prefer||'').split(',').filter(Boolean);
var ids=[];M.forEach(function(m,i){if(m&&m.pairs&&(m.pairs.steps||[]).some(function(x){return x.c===sheet&&x.tab==='🛠️ Troubleshooting steps'}))ids.push(i)});
var rank=function(i){var p=prefer.indexOf(M[i].slug);return p<0?99:p};ids.sort(function(a,b){return rank(a)-rank(b)});
ids=ids.filter(function(i){return F[i].steps&&F[i].steps.length});if(!ids.length)return;
var tab=document.querySelector('[role=tab]');if(!tab)return;
var list=tab.parentElement,panes=document.querySelectorAll('.pane');if(!panes.length)return;
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
var LOGO={'🔶 AWS':'aws.svg','🔷 Azure':'azure.svg','🟡 Google Cloud':'gcp.svg'};var secLogo=function(t){for(var k in LOGO)if(t.indexOf(k)===0)return '<img src="../../assets/logos/'+LOGO[k]+'" alt="" style="height:1.3em;vertical-align:-.3em;background:#fff;border-radius:5px;padding:2px 5px;margin-right:8px">'+k.split(' ').slice(1).join(' ')+t.slice(k.length);return t};
var b=document.createElement('button');b.className=tab.className.replace(/\bactive\b/,'');b.setAttribute('role','tab');b.dataset.p='ts';b.setAttribute('aria-selected','false');b.textContent='🛠️ Troubleshooting steps';list.appendChild(b);
var pane=document.createElement('div');pane.className='pane';pane.id='p-ts';pane.hidden=true;
pane.innerHTML='<h2 style="margin-top:0">🛠️ Troubleshooting steps</h2><p class="tsnote">The same steps as the 🛠️ Troubleshooting Playbook (one source, so they always match). </p>'+
 ids.map(function(i,k){var f=F[i];return '<details class="tsd"'+(k?'':' open')+'><summary>'+esc(f.t)+'</summary><div class="tsflow">'+esc(f.flow)+'</div><p class="tssay">💡 Say it: "'+esc(f.say)+'"</p><div class="tsscroll"><table><thead><tr><th>🧭 Stage</th><th>🛠️ What you do</th><th>⌨️ Tool / command</th></tr></thead><tbody>'+f.steps.map(function(r){return r[0]==='§'?'<tr><td colspan="3" class="tssec">'+secLogo(esc(r[1]))+'</td></tr>':'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+(f.code&&/^\p{Extended_Pictographic}/u.test(r[2])?esc(r[2]):'<code>'+esc(r[2])+'</code>')+'</td></tr>'}).join('')+'</tbody></table></div></details>'}).join('');
panes[panes.length-1].parentElement.insertBefore(pane,panes[panes.length-1].nextSibling);
var st=document.createElement('style');st.textContent='.tsnote{font-weight:700;font-size:16px}.tsd{border:1px solid rgba(127,178,229,.35);border-radius:10px;margin:0 0 12px;padding:0 12px 12px}.tsd summary{cursor:pointer;font-weight:800;font-size:19px;padding:12px 0}.tsflow{white-space:pre-line;border:1px solid rgba(127,178,229,.3);border-radius:8px;padding:10px 12px;margin:0 0 10px}.tssay{font-style:italic;border-left:3px solid #f0c46a;padding-left:10px}.tsscroll{overflow-x:auto}.tssec{font-weight:800;font-size:18px;color:#4fc3b5}td code{white-space:pre-wrap}';document.head.appendChild(st);
b.addEventListener('click',function(){[].slice.call(list.querySelectorAll('[role=tab]')).forEach(function(x){x.setAttribute('aria-selected',x===b)});[].slice.call(document.querySelectorAll('.pane')).forEach(function(p){p.hidden=p!==pane})});
var h=decodeURIComponent(location.hash||'');if(h==='#tab=🛠️ Troubleshooting steps')b.click();
})();
