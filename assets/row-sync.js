/* Highlights the table rows that match the picked floor / pin / stop on analogy pages. */
(function(){
var st=document.createElement('style');st.textContent='tr.hit>td{background:#1f3b44!important;box-shadow:inset 0 0 0 9999px rgba(79,195,181,.12)}tr.hit>td:first-child{box-shadow:inset 4px 0 0 #4fc3b5,inset 0 0 0 9999px rgba(79,195,181,.12)}';document.head.appendChild(st);
var cur=null;
function apply(){document.querySelectorAll('tr[data-k]').forEach(function(r){r.classList.toggle('hit',cur!==null&&(' '+r.dataset.k+' ').indexOf(' '+cur+' ')>=0)})}
window.rowSync=function(n){cur=String(n);apply()};
window.rowKeys=function(m){Object.keys(m).forEach(function(sel){var t=document.querySelector(sel);if(!t)return;[].forEach.call(t.rows,function(r,i){var k=m[sel][i];if(k!==undefined&&k!==null&&k!=='')r.dataset.k=k})});apply()};
})();
