/* 📋 Copy buttons on every command (<code>), like a chat code block. Two commands in one cell (a · b, or 🪟 / 🐧 pairs) get their own line and button. Copies the command only: emojis and (🐧🪟) OS tags are left out. Works on rows drawn later too. */
(function(){
var css=document.createElement('style');
css.textContent='.cpy{margin-left:6px;padding:1px 6px;font-size:13px;line-height:1.4;border:1px solid currentColor;border-radius:6px;background:transparent;color:inherit;opacity:.65;cursor:pointer;vertical-align:middle}.cpy:hover,.cpy:focus{opacity:1}';
document.head.appendChild(css);
function clean(t){return t.replace(/\s*\([^()]*\p{Extended_Pictographic}[^()]*\)/gu,'').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').replace(/[ \t]{2,}/g,' ').trim()}
function copy(t){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);
 var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}finally{a.remove()}return Promise.resolve()}
function add(root){(root.querySelectorAll?root:document).querySelectorAll('code').forEach(function(c){
 if(c.dataset.cpy||c.closest('pre')||!c.textContent.trim())return;
 var OS=/(?<=[\u{1FA9F}\u{1F427}]\)?)\s+\/\s+/u;
 if(!c.children.length&&(c.textContent.indexOf(' · ')>-1||OS.test(c.textContent))){var parts=[].concat.apply([],c.textContent.split(' · ').map(function(x){return x.split(OS)})).map(function(x){return x.trim()}).filter(Boolean),f=document.createDocumentFragment();
  parts.forEach(function(x,i){var n=c.cloneNode(false);n.textContent=x;var w=document.createElement('span');w.style.display='block';w.style.margin=i?'4px 0 0':'0';w.appendChild(n);f.appendChild(w);one(n,w)});
  c.replaceWith(f);return}
 one(c)});}
function one(c,box){c.dataset.cpy='1';
 var b=document.createElement('button');b.type='button';b.className='cpy';b.textContent='📋';b.title='Copy';b.setAttribute('aria-label','Copy command');
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();copy(clean(c.textContent)).then(function(){b.textContent='✅';setTimeout(function(){b.textContent='📋'},1200)})});
 c.insertAdjacentElement('afterend',b)}
add(document);
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)add(n.tagName==='CODE'?n.parentNode:n)})})}).observe(document.body,{childList:true,subtree:true});
})();
