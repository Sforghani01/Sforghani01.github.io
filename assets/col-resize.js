/* ↔️ Resizable columns on every table: drag the right edge of a column header (like Excel). Double-click the edge to reset the table. Off on phones, where tables stack. */
(function(){
var css=document.createElement('style');
css.textContent='.colgrip{position:absolute;top:0;right:-4px;width:9px;height:100%;cursor:col-resize;z-index:3;touch-action:none}.colgrip::after{content:"";position:absolute;left:4px;top:20%;height:60%;border-left:2px solid rgba(255,255,255,.28)}.colgrip:hover::after,.colgrip.on::after{border-left-color:#f0c46a}body.colresizing{cursor:col-resize;user-select:none}';
document.head.appendChild(css);
var small=function(){return window.matchMedia('(max-width:600px)').matches};
function freeze(t){if(t.dataset.cwFrozen)return;var hs=[].slice.call(t.tHead.rows[0].cells),tot=0;
 hs.forEach(function(h){var w=h.getBoundingClientRect().width;h.style.width=w+'px';tot+=w});
 t.style.tableLayout='fixed';t.style.width=tot+'px';t.style.minWidth='0';t.dataset.cwFrozen='1'}
function reset(t){[].slice.call(t.tHead.rows[0].cells).forEach(function(h){h.style.width=''});t.style.tableLayout='';t.style.width='';t.style.minWidth='';delete t.dataset.cwFrozen}
function setup(t){if(!t.tHead||!t.tHead.rows.length)return;
 var hs=[].slice.call(t.tHead.rows[0].cells);
 hs.forEach(function(h,i){if(h.querySelector(':scope>.colgrip'))return;
  if(getComputedStyle(h).position==='static')h.style.position='relative';
  var g=document.createElement('span');g.className='colgrip';g.title='Drag to resize · double-click to reset';g.setAttribute('aria-hidden','true');h.appendChild(g);
  g.addEventListener('dblclick',function(e){e.preventDefault();e.stopPropagation();reset(t)});
  g.addEventListener('click',function(e){e.stopPropagation()});
  g.addEventListener('pointerdown',function(e){if(small())return;e.preventDefault();e.stopPropagation();freeze(t);
   var x0=e.clientX,w0=h.getBoundingClientRect().width,t0=t.getBoundingClientRect().width;g.classList.add('on');document.body.classList.add('colresizing');
   try{g.setPointerCapture(e.pointerId)}catch(_){}
   function mv(ev){var w=Math.max(50,w0+ev.clientX-x0);h.style.width=w+'px';t.style.width=(t0+w-w0)+'px'}
   function up(){g.classList.remove('on');document.body.classList.remove('colresizing');g.removeEventListener('pointermove',mv);g.removeEventListener('pointerup',up);g.removeEventListener('pointercancel',up)}
   g.addEventListener('pointermove',mv);g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up)})})}
function scan(root){(root.querySelectorAll?root:document).querySelectorAll('table').forEach(setup);var up=root.closest&&root.closest('table');if(up)setup(up)}
scan(document);
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1&&n.className!=='colgrip')scan(n)})})}).observe(document.body,{childList:true,subtree:true});
})();
