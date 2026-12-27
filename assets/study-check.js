/* ☑️ Study checkboxes: a checkbox on every study-table row (with select all), a counter,
   and a filter to show only what's left. Saved per browser, per page. */
(function(){
var KEY='studycheck:'+location.pathname;
var done={};try{done=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
var save=function(){try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}};
var onlyLeft=false;
var rowKey=function(tr){var c=tr.cloneNode(true);[].slice.call(c.querySelectorAll('.tslinks,.sc-cell')).forEach(function(x){x.remove()});[].slice.call(c.querySelectorAll('[data-k]')).forEach(function(x){x.textContent=x.dataset.k});var t=c.textContent.replace(/\s+/g,' ').trim().slice(0,120);var h=0;for(var i=0;i<t.length;i++){h=(h*31+t.charCodeAt(i))|0}return 'r'+h};
var st=document.createElement('style');
st.textContent='.sc-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;border:1px solid rgba(127,178,229,.45);border-radius:12px;padding:10px 14px;margin:0 0 16px;font-weight:700;font-size:16px}.sc-bar button{font:inherit;font-size:15px;font-weight:700;padding:5px 12px;border:2px solid currentColor;border-radius:99px;background:none;color:inherit;cursor:pointer}.sc-bar button[aria-pressed=true]{background:#4fc3b5;color:#10151c;border-color:#4fc3b5}.sc-cell{width:34px;text-align:center}.sc-cell input{width:18px;height:18px;cursor:pointer;accent-color:#4fc3b5}tr.sc-done td{opacity:.55}tr.sc-done td.sc-cell{opacity:1}';
document.head.appendChild(st);
var bar=document.createElement('div');bar.className='sc-bar';
bar.innerHTML='<span>☑️ Studied: <span class="sc-n">0</span> / <span class="sc-m">0</span></span><button type="button" class="sc-f" aria-pressed="false">🔎 Show only what\'s left</button><button type="button" class="sc-c">↩️ Clear all</button>';
var place=function(){var a=document.querySelector('.related-links')||document.querySelector('.sub')||document.querySelector('h1');if(a&&a.parentElement)a.parentElement.insertBefore(bar,a.nextSibling);else document.body.insertBefore(bar,document.body.firstChild)};
var rows=function(){return [].slice.call(document.querySelectorAll('tr[data-sc]'))};
var count=function(){var r=rows(),n=0,seen={};r.forEach(function(x){if(seen[x.dataset.sc])return;seen[x.dataset.sc]=1;if(done[x.dataset.sc])n++});bar.querySelector('.sc-n').textContent=n;bar.querySelector('.sc-m').textContent=Object.keys(seen).length};
var paint=function(tr){var on=!!done[tr.dataset.sc];tr.classList.toggle('sc-done',on);var cb=tr.querySelector('.sc-cell input');if(cb)cb.checked=on;tr.style.display=(onlyLeft&&on)?'none':''};
var paintAll=function(){rows().forEach(paint);count();[].slice.call(document.querySelectorAll('th.sc-cell input')).forEach(function(h){var t=h.closest('table');var rs=[].slice.call(t.querySelectorAll('tr[data-sc]'));h.checked=rs.length>0&&rs.every(function(r){return done[r.dataset.sc]})})};
var tag=function(table){
 if(table.closest('.sc-skip'))return;
 var head=table.tHead&&table.tHead.rows[0];
 if(head&&!head.querySelector('.sc-cell')){var th=document.createElement('th');th.className='sc-cell';th.title='Select all';th.innerHTML='<input type="checkbox" aria-label="Mark every row in this table as studied">';head.insertBefore(th,head.firstChild);
  th.querySelector('input').addEventListener('change',function(e){var on=e.target.checked;[].slice.call(table.querySelectorAll('tr[data-sc]')).forEach(function(r){if(r.style.display==='none')return;if(on)done[r.dataset.sc]=1;else delete done[r.dataset.sc]});save();paintAll()})}
 [].slice.call(table.tBodies).forEach(function(tb){[].slice.call(tb.rows).forEach(function(tr){
  if(tr.querySelector('td.sc-cell,th.sc-cell'))return;
  var cells=tr.cells;if(!cells.length)return;
  if(cells.length===1&&cells[0].colSpan>1){if(!tr.dataset.scSpan){tr.dataset.scSpan=1;cells[0].colSpan=cells[0].colSpan+1}return}
  var td=document.createElement('td');td.className='sc-cell';td.innerHTML='<input type="checkbox" aria-label="Studied">';tr.insertBefore(td,tr.firstChild);
  tr.dataset.sc=rowKey(tr);
  td.querySelector('input').addEventListener('change',function(e){if(e.target.checked)done[tr.dataset.sc]=1;else delete done[tr.dataset.sc];save();paintAll()});
  paint(tr)})});
};
var scan=function(){[].slice.call(document.querySelectorAll('table')).forEach(function(t){if(t.tBodies.length)tag(t)});paintAll()};
var busy=false;
var mo=new MutationObserver(function(){if(busy)return;busy=true;setTimeout(function(){scan();busy=false},0)});
var start=function(){place();scan();mo.observe(document.body,{childList:true,subtree:true})};
bar.querySelector('.sc-f').addEventListener('click',function(e){onlyLeft=!onlyLeft;e.currentTarget.setAttribute('aria-pressed',onlyLeft);paintAll()});
bar.querySelector('.sc-c').addEventListener('click',function(){if(!Object.keys(done).length)return;done={};save();paintAll()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,0)});else setTimeout(start,0);
})();
