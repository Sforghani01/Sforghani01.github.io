// 🔍 Site-wide search. Adds a search box to the top menu of every page.
// It searches the whole site (assets/search-index.js) and on the homepage it also hides the cards that don't match.
(function(){
  const me=document.currentScript, root=new URL('..',me.src).href, v=(me.src.split('?')[1]||'');
  const nav=document.querySelector('nav .wrap')||document.querySelector('nav');
  if(!nav) return;
  const css=document.createElement('style');
  css.textContent=`
  .ss-box{position:relative;margin-left:auto;display:flex;align-items:center}
  nav.crumbs .ss-box{margin-left:auto}
  nav .wrap .ss-box input{width:190px}
  .ss-box input{width:230px;max-width:52vw;padding:8px 12px 8px 34px;border-radius:999px;border:1px solid rgba(127,178,229,.55);background:rgba(127,178,229,.08);color:inherit;font:inherit;font-size:14px;outline:none}
  .ss-box input:focus{border-color:#7fb2e5;background:rgba(127,178,229,.16)}
  .ss-box .ss-i{position:absolute;left:11px;font-size:14px;pointer-events:none}
  .ss-panel{position:fixed;z-index:999;width:min(620px,94vw);max-height:72vh;overflow:auto;background:#161c27;border:1px solid rgba(127,178,229,.5);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.55);padding:8px;display:none;color:#e6edf3}
  .ss-panel.on{display:block}
  .ss-head{font-size:12.5px;opacity:.75;padding:6px 10px}
  .ss-grp{font-size:12.5px;font-weight:700;color:#f0c46a;padding:10px 10px 4px}
  .ss-panel a{display:block;padding:9px 12px;border-radius:10px;text-decoration:none;color:inherit;border:1px solid transparent}
  .ss-panel a:hover,.ss-panel a.sel{background:rgba(127,178,229,.14);border-color:rgba(127,178,229,.45)}
  .ss-t{font-weight:700;font-size:14.5px}
  .ss-d{font-size:12.8px;opacity:.78;margin-top:2px;line-height:1.4}
  .ss-panel mark{background:rgba(240,196,106,.35);color:inherit;border-radius:3px;padding:0 1px}
  .ss-none{padding:14px 12px;font-size:14px;opacity:.85}
  .ss-hidden{display:none!important}
  .ss-homenote{margin:10px 0 0;font-size:14px;color:#f0c46a}
  @media(max-width:600px){.ss-box{margin-left:0;width:100%}.ss-box input{width:100%;max-width:none}}`;
  document.head.appendChild(css);

  const box=document.createElement('div');box.className='ss-box';
  box.innerHTML='<span class="ss-i">🔍</span><input type="search" placeholder="Search the site… ( / )" aria-label="Search the whole site" autocomplete="off">';
  nav.appendChild(box);
  const inp=box.querySelector('input');
  const panel=document.createElement('div');panel.className='ss-panel';document.body.appendChild(panel);

  let IDX=null;
  function load(cb){
    if(IDX) return cb();
    if(window.SEARCH_INDEX){IDX=window.SEARCH_INDEX;return cb()}
    const s=document.createElement('script');s.src=root+'assets/search-index.js'+(v?'?'+v:'');
    s.onload=()=>{IDX=window.SEARCH_INDEX||[];cb()};document.head.appendChild(s);
  }
  const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const norm=x=>String(x).toLowerCase();
  function mark(text,words){
    let h=esc(text);
    for(const w of words){if(!w)continue;const re=new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig');h=h.replace(re,'<mark>$1</mark>')}
    return h;
  }
  function snippet(e,words){
    const src=e.d||'';const k=e.k||'';
    if(words.some(w=>norm(src).includes(w))) return src;
    const lk=norm(k);let i=-1;for(const w of words){i=lk.indexOf(w);if(i>=0)break}
    if(i<0) return src;
    const a=Math.max(0,i-60),b=Math.min(k.length,i+110);
    return (a?'… ':'')+k.slice(a,b).trim()+(b<k.length?' …':'');
  }
  const ORDER=['🏠 Homepage','🛠️ Troubleshooting','📚 Cheat sheets','⌨️ Commands','🧩 Basics and terms','🏠 Analogies','🗺️ Diagrams','☁️ Projects','💼 Experience','🎓 Certifications'];
  let sel=-1,shown=[];
  function search(q){
    const words=norm(q).split(/\s+/).filter(Boolean);
    if(!words.length||q.trim().length<2){panel.classList.remove('on');homeFilter('');return}
    homeFilter(q);
    load(()=>{
      const hits=[];
      for(const e of IDX){
        const t=norm(e.t),all=t+' '+norm(e.d||'')+' '+norm(e.k||'');
        if(!words.every(w=>all.includes(w)))continue;
        let sc=0;for(const w of words){if(t.includes(w))sc+=10;if(t.startsWith(w))sc+=3;if(norm(e.d||'').includes(w))sc+=3}
        if(e.p)sc+=2;
        hits.push([sc,e]);
      }
      hits.sort((a,b)=>b[0]-a[0]);
      const groups={};for(const [,e] of hits){(groups[e.s]=groups[e.s]||[]).push(e)}
      const keys=Object.keys(groups).sort((a,b)=>{const ia=ORDER.indexOf(a),ib=ORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)});
      shown=[];let html=`<div class="ss-head">🔎 ${hits.length} result${hits.length==1?'':'s'} for “${esc(q.trim())}” across the whole site · ↵ Enter opens the first one · Esc closes</div>`;
      if(!hits.length) html+=`<div class="ss-none">🤷 Nothing found. Try a shorter word, like “dns”, “port” or “saml”.</div>`;
      for(const k of keys){
        const list=groups[k],max=(k==='⌨️ Commands'||k==='🧩 Basics and terms')?8:12;
        html+=`<div class="ss-grp">${esc(k)} (${list.length})</div>`;
        for(const e of list.slice(0,max)){shown.push(e);
          html+=`<a href="${esc(root+e.u)}" data-i="${shown.length-1}"><div class="ss-t">${mark(e.t,words)}</div><div class="ss-d">${mark(snippet(e,words),words)}</div></a>`}
        if(list.length>max) html+=`<div class="ss-head">➕ ${list.length-max} more in ${esc(k)}. Add another word to narrow it down.</div>`;
      }
      panel.innerHTML=html;sel=-1;place();panel.classList.add('on');
    });
  }
  function place(){
    const r=inp.getBoundingClientRect(),w=Math.min(620,innerWidth*.94);
    panel.style.top=(r.bottom+8)+'px';
    panel.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';
  }
  // 🏠 Homepage: hide the cards that don't match
  const isHome=!!document.getElementById('troubleshooting')&&!!document.getElementById('cheatsheets');
  let note=null;
  function homeFilter(q){
    if(!isHome) return;
    const words=norm(q).split(/\s+/).filter(Boolean);
    const secs=[...document.querySelectorAll('main section, section')].filter(s=>s.id&&s.id!=='about'&&s.id!=='contact');
    let total=0;
    for(const s of secs){
      const cards=[...s.querySelectorAll('.card')];if(!cards.length){const ok=!words.length||words.every(w=>norm(s.textContent).includes(w));s.classList.toggle('ss-hidden',!ok);if(ok)total++;continue}
      let n=0;
      for(const c of cards){const ok=!words.length||words.every(w=>norm(c.textContent).includes(w));c.classList.toggle('ss-hidden',!ok);if(ok)n++}
      s.classList.toggle('ss-hidden',words.length&&!n);total+=n;
    }
    if(!note){note=document.createElement('p');note.className='ss-homenote';note.style.cssText='max-width:1100px;margin:14px auto 0;padding:0 20px';const ex=document.getElementById('experience');ex.parentNode.insertBefore(note,ex)}
    note.textContent=words.length?`🔍 Showing ${total} card${total==1?'':'s'} that mention “${q.trim()}” · clear the search box to see everything again`:'';
  }
  let tm;
  inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>search(inp.value),120)});
  inp.addEventListener('focus',()=>{if(inp.value.trim().length>=2)search(inp.value)});
  inp.addEventListener('keydown',e=>{
    const as=[...panel.querySelectorAll('a')];
    if(e.key==='Escape'){inp.value='';search('');inp.blur();return}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!as.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+as.length)%as.length;as.forEach((a,i)=>a.classList.toggle('sel',i===sel));as[sel].scrollIntoView({block:'nearest'});return}
    if(e.key==='Enter'){const a=as[sel>=0?sel:0];if(a){e.preventDefault();location.href=a.href}}
  });
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();inp.focus()}});
  document.addEventListener('click',e=>{if(!box.contains(e.target)&&!panel.contains(e.target))panel.classList.remove('on')});
  addEventListener('resize',()=>{if(panel.classList.contains('on'))place()});
  addEventListener('scroll',()=>{if(panel.classList.contains('on'))place()},{passive:true});
  // A link to the same page with a different #hash: close the panel after the jump
  panel.addEventListener('click',e=>{if(e.target.closest('a'))setTimeout(()=>panel.classList.remove('on'),50)});
})();
