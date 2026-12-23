/* Highlights the table rows, their tabs and the picture items that match the picked floor / pin / stop on analogy pages. */
(function(){
var st=document.createElement('style');st.textContent='tr.hit>td{background:#1f3b44!important;box-shadow:inset 0 0 0 9999px rgba(79,195,181,.12)}tr.hit>td:first-child{box-shadow:inset 4px 0 0 #4fc3b5,inset 0 0 0 9999px rgba(79,195,181,.12)}svg [data-k],tr[data-k],p[data-k],div[data-k]{cursor:pointer}p.hit,div.hit{outline:2px solid #4fc3b5;outline-offset:4px;border-radius:4px;background:rgba(79,195,181,.12)}svg rect.hit{stroke:#fff;stroke-width:4}svg rect[data-k]~text{pointer-events:none}.tabhit{box-shadow:inset 0 -6px 0 #4fc3b5!important}';document.head.appendChild(st);
var cur=[];
function hit(k){var a=String(k).split(' ');for(var i=0;i<a.length;i++)if(cur.indexOf(a[i])>=0)return true;return false}
function apply(){document.querySelectorAll('[data-k]').forEach(function(r){r.classList.toggle('hit',cur.length>0&&hit(r.dataset.k||r.getAttribute('data-k')))});
 /* tabs that hold a lit row light up too */
 document.querySelectorAll('.pane,.panel,.partpane').forEach(function(p){var id=p.id,t=id&&document.querySelector('[role=tab][data-t="'+id+'"],[role=tab][data-p="'+id.replace(/^p-/,'')+'"],[role=tab][data-part="'+id.replace(/^part-/,'')+'"]');if(t)t.classList.toggle('tabhit',!!p.querySelector('tr.hit,p.hit,div.hit'))})}
/* one row can match several numbers: light all of them in the pictures and on the route */
function many(a){document.querySelectorAll('.hz [data-n]').forEach(function(e){e.classList.toggle('on',a.indexOf(e.getAttribute('data-n'))>=0)});
 document.querySelectorAll('.fl[data-i],.fl3[data-i]').forEach(function(e){e.classList.toggle('on',a.indexOf(e.getAttribute('data-i'))>=0)});
 document.querySelectorAll('#line .stop[data-i]').forEach(function(e){e.setAttribute('aria-pressed',a.indexOf(String(+e.getAttribute('data-i')+1))>=0)});
 document.querySelectorAll('#track .st[data-i]').forEach(function(e){e.setAttribute('aria-pressed',a.indexOf(e.getAttribute('data-i'))>=0)})}
window.rowSync=function(n){cur=String(n).split(' ');apply()};
window.rowKeys=function(m){Object.keys(m).forEach(function(sel){var t=document.querySelector(sel);if(!t)return;/* tables: one key per row; plain text: one key per paragraph */[].forEach.call(t.rows||document.querySelectorAll(sel),function(r,i){var k=m[sel][i];if(k!==undefined&&k!==null&&k!=='')r.dataset.k=k})});apply()};
function pick(k){if(k.indexOf(' ')>=0){var a=k.split(' ');if(window.rowPickMany){window.rowPickMany(a);return}pick(a[0]);many(a);window.rowSync(k);return}
 if(window.rowPick){window.rowPick(k);return}
 var el=document.querySelector('#track .st[data-i="'+k+'"],.fl[data-i="'+k+'"],.fl3[data-i="'+k+'"],.s[data-i="'+k+'"],.stop[data-i="'+k+'"]');
 if(el){el.dispatchEvent(new MouseEvent('click',{bubbles:true}));} window.rowSync(k)}
document.addEventListener('click',function(e){if(!e.target.closest)return;if(e.target.closest('a,button,input,label,.cpy'))return;
 var g=e.target.closest('svg [data-k],tr[data-k],p[data-k],div[data-k]');if(!g)return;pick(g.getAttribute('data-k'))});
})();
