/* Highlights the table rows (and picture blocks) that match the picked floor / pin / stop on analogy pages. */
(function(){
var st=document.createElement('style');st.textContent='tr.hit>td{background:#1f3b44!important;box-shadow:inset 0 0 0 9999px rgba(79,195,181,.12)}tr.hit>td:first-child{box-shadow:inset 4px 0 0 #4fc3b5,inset 0 0 0 9999px rgba(79,195,181,.12)}svg [data-k],tr[data-k]{cursor:pointer}svg rect.hit{stroke:#fff;stroke-width:4}svg rect[data-k]~text{pointer-events:none}';document.head.appendChild(st);
var cur=[];
function hit(k){var a=String(k).split(' ');for(var i=0;i<a.length;i++)if(cur.indexOf(a[i])>=0)return true;return false}
function apply(){document.querySelectorAll('[data-k]').forEach(function(r){r.classList.toggle('hit',cur.length>0&&hit(r.dataset.k||r.getAttribute('data-k')))})}
window.rowSync=function(n){cur=String(n).split(' ');apply()};
window.rowKeys=function(m){Object.keys(m).forEach(function(sel){var t=document.querySelector(sel);if(!t)return;[].forEach.call(t.rows,function(r,i){var k=m[sel][i];if(k!==undefined&&k!==null&&k!=='')r.dataset.k=k})});apply()};
function pick(k){if(k.indexOf(' ')>=0){window.rowSync(k);return}
 if(window.rowPick){window.rowPick(k);return}
 var el=document.querySelector('#track .st[data-i="'+k+'"],.fl[data-i="'+k+'"],.fl3[data-i="'+k+'"],.s[data-i="'+k+'"],.stop[data-i="'+k+'"]');
 if(el){el.dispatchEvent(new MouseEvent('click',{bubbles:true}));} window.rowSync(k)}
document.addEventListener('click',function(e){if(!e.target.closest)return;if(e.target.closest('a,button,input,label,.cpy'))return;
 var g=e.target.closest('svg [data-k],tr[data-k]');if(!g)return;pick(g.getAttribute('data-k'))});
})();
