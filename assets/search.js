// 🔍 Site-wide search. Adds a search box to the top menu of every page.
// It searches the whole site (assets/search-index.js) and on the homepage it also hides the cards that don't match.
(function(){
  const me=document.currentScript, root=new URL('..',me.src).href, v=(me.src.split('?')[1]||'');
  const nav=document.querySelector('nav .wrap')||document.querySelector('nav');
  if(!nav) return;
  const css=document.createElement('style');
  css.textContent=`
  .ss-box{position:relative;flex-basis:100%;order:99;display:flex;justify-content:center;align-items:center;margin:4px 0 2px}
  .ss-box .ss-in{position:relative;width:min(720px,100%)}
  .ss-box input{width:100%;box-sizing:border-box;padding:13px 18px 13px 46px;border-radius:999px;border:2px solid rgba(127,178,229,.6);background:rgba(127,178,229,.10);color:inherit;font:inherit;font-size:17px;outline:none}
  .ss-box input:focus{border-color:#7fb2e5;background:rgba(127,178,229,.18);box-shadow:0 0 0 4px rgba(127,178,229,.15)}
  .ss-box .ss-i{position:absolute;left:17px;top:50%;transform:translateY(-50%);font-size:18px;pointer-events:none}
  .ss-panel{position:fixed;z-index:999;width:min(900px,96vw);max-height:78vh;overflow:auto;background:#161c27;border:1px solid rgba(127,178,229,.5);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.55);padding:8px;display:none;color:#e6edf3}
  .ss-panel.on{display:block}
  .ss-head{font-size:14.5px;opacity:.75;padding:6px 10px}
  .ss-grp{font-size:15.5px;font-weight:700;color:#f0c46a;padding:10px 10px 4px}
  .ss-panel a{display:block;padding:12px 16px;border-radius:10px;text-decoration:none;color:inherit;border:1px solid transparent}
  .ss-panel a:hover,.ss-panel a.sel{background:rgba(127,178,229,.14);border-color:rgba(127,178,229,.45)}
  .ss-t{font-weight:700;font-size:17px}
  .ss-d{font-size:15px;opacity:.82;margin-top:4px;line-height:1.45}
  .ss-panel mark{background:rgba(240,196,106,.35);color:inherit;border-radius:3px;padding:0 1px}
  .ss-none{padding:16px 14px;font-size:16px;opacity:.85}
  .ss-hidden{display:none!important}
  .ss-more{display:block;width:calc(100% - 16px);margin:6px 8px 10px;padding:11px 16px;border-radius:999px;border:2px solid rgba(127,178,229,.6);background:rgba(127,178,229,.12);color:#e6edf3;font:inherit;font-size:15px;font-weight:700;cursor:pointer;text-align:center}
  .ss-more:hover{background:rgba(127,178,229,.25)}
  mark.ss-hit{background:#f0c46a;color:#11161f;border-radius:4px;padding:1px 3px;box-shadow:0 0 0 3px rgba(240,196,106,.45)}
  .ss-row{outline:3px solid #f0c46a!important;outline-offset:2px;border-radius:6px;animation:ssflash 1.2s ease-in-out 3}
  @keyframes ssflash{50%{outline-color:rgba(240,196,106,.15)}}
  .ss-homenote{margin:10px 0 0;font-size:14px;color:#f0c46a}
  @media(max-width:600px){.ss-box input{font-size:16px;padding:11px 14px 11px 40px}}`;
  document.head.appendChild(css);

  const box=document.createElement('div');box.className='ss-box';
  box.innerHTML='<div class="ss-in"><span class="ss-i">🔍</span><input type="search" placeholder="Search the whole site… use &quot;quotes&quot; for exact words  ( / )" aria-label="Search the whole site" autocomplete="off"></div>';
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
  // "quoted" = whole word only; plain = matches inside words too
  const RX=w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  function terms(q){const out=[];q=norm(q).replace(/[“”„]/g,'"');
    q=q.replace(/"([^"]*)"?/g,(m,p)=>{p=p.trim();if(p)out.push({w:p,x:new RegExp('(?<![a-z0-9])'+RX(p)+'(?![a-z0-9])','i')});return ' '});
    for(const w of q.split(/\s+/).filter(Boolean))out.push({w,x:null});return out}
  const txt=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let s='',n;while((n=w.nextNode()))s+=n.nodeValue+' ';return norm(s)};
  const has=(text,t)=>t.x?t.x.test(text):text.includes(t.w);
  const at=(text,t)=>{if(!t.x)return text.indexOf(t.w);const m=text.match(t.x);return m?m.index:-1};
  function mark(text,words){
    let h=esc(text);
    for(const t of words){const re=t.x?new RegExp('(?<![a-z0-9])('+RX(t.w)+')(?![a-z0-9])','ig'):new RegExp('('+RX(t.w)+')','ig');h=h.replace(re,'<mark>$1</mark>')}
    return h;
  }
  function snippet(e,words){
    const src=e.d||'';const k=e.k||'';
    if(words.some(t=>has(norm(src),t))) return src;
    const lk=norm(k);let i=-1;for(const t of words){i=at(lk,t);if(i>=0)break}
    if(i<0) return src;
    const a=Math.max(0,i-60),b=Math.min(k.length,i+110);
    return (a?'… ':'')+k.slice(a,b).trim()+(b<k.length?' …':'');
  }
  const ORDER=['🏠 Homepage','🛠️ Troubleshooting','📚 Cheat sheets','⌨️ Commands','🧩 Basics and terms','🏠 Analogies','🗺️ Diagrams','☁️ Projects','💼 Experience','🎓 Certifications'];
  let sel=-1,shown=[];
  function search(q){
    const words=terms(q);
    if(!words.length||q.trim().length<2){panel.classList.remove('on');homeFilter('');return}
    homeFilter(q);
    load(()=>{
      const hits=[];
      for(const e of IDX){
        const t=norm(e.t),all=t+' '+norm(e.d||'')+' '+norm(e.k||'');
        if(!words.every(w=>has(all,w)))continue;
        let sc=0;for(const w of words){if(has(t,w))sc+=10;if(at(t,w)===0)sc+=3;if(has(norm(e.d||''),w))sc+=3}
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
        for(const [j,e] of list.entries()){shown.push(e);const ex=j>=max?' class="ss-extra" data-g="'+esc(k)+'" hidden':'';
          html+=`<a${ex} href="${esc(root+e.u+(e.u.includes('#')?'':'#ss='+encodeURIComponent(q.trim())))}" data-i="${shown.length-1}"><div class="ss-t">${mark(e.t,words)}</div><div class="ss-d">${mark(snippet(e,words),words)}</div></a>`}
        if(list.length>max) html+=`<button type="button" class="ss-more" data-g="${esc(k)}">➕ Show ${list.length-max} more in ${esc(k)} ⬇️</button>`;
      }
      panel.innerHTML=html;sel=-1;place();panel.classList.add('on');
    });
  }
  function place(){
    const r=inp.getBoundingClientRect(),w=Math.min(Math.max(900,r.width),innerWidth*.96);
    panel.style.top=(r.bottom+8)+'px';
    panel.style.left=Math.max(8,Math.min(r.left+(r.width-w)/2,innerWidth-w-8))+'px';
  }
  // 🏠 Homepage: hide the cards that don't match
  const isHome=!!document.getElementById('troubleshooting')&&!!document.getElementById('cheatsheets');
  let note=null;
  function homeFilter(q){
    if(!isHome) return;
    const words=terms(q);
    const secs=[...document.querySelectorAll('main section, section')].filter(s=>s.id&&s.id!=='about'&&s.id!=='contact');
    let total=0;
    for(const s of secs){
      const cards=[...s.querySelectorAll('.card')];if(!cards.length){const ok=!words.length||words.every(w=>has(txt(s),w));s.classList.toggle('ss-hidden',!ok);if(ok)total++;continue}
      let n=0;
      for(const c of cards){const ok=!words.length||words.every(w=>has(txt(c),w));c.classList.toggle('ss-hidden',!ok);if(ok)n++}
      s.classList.toggle('ss-hidden',words.length&&!n);total+=n;
    }
    if(!note){note=document.createElement('p');note.className='ss-homenote';note.style.cssText='max-width:1100px;margin:14px auto 0;padding:0 20px';const ex=document.getElementById('experience');ex.parentNode.insertBefore(note,ex)}
    note.textContent=words.length?`🔍 Showing ${total} card${total==1?'':'s'} that mention “${q.trim()}” · clear the search box to see everything again`:'';
  }
  let tm;
  inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>search(inp.value),120)});
  inp.addEventListener('focus',()=>{if(inp.value.trim().length>=2)search(inp.value)});
  inp.addEventListener('keydown',e=>{
    const as=[...panel.querySelectorAll('a:not([hidden])')];
    if(e.key==='Escape'){inp.value='';search('');inp.blur();return}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!as.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+as.length)%as.length;as.forEach((a,i)=>a.classList.toggle('sel',i===sel));as[sel].scrollIntoView({block:'nearest'});return}
    if(e.key==='Enter'){const a=as[sel>=0?sel:0];if(a){e.preventDefault();location.href=a.href}}
  });
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();inp.focus()}});
  document.addEventListener('click',e=>{if(!box.contains(e.target)&&!panel.contains(e.target))panel.classList.remove('on')});
  addEventListener('resize',()=>{if(panel.classList.contains('on'))place()});
  addEventListener('scroll',()=>{if(panel.classList.contains('on'))place()},{passive:true});
  // A link to the same page with a different #hash: close the panel after the jump
  panel.addEventListener('click',e=>{const m=e.target.closest('.ss-more');if(m){e.stopPropagation();panel.querySelectorAll('a.ss-extra').forEach(a=>{if(a.dataset.g===m.dataset.g)a.hidden=false});m.remove();return}
    if(e.target.closest('a'))setTimeout(()=>panel.classList.remove('on'),50)});

  // 🎯 Opened from a search result: open the right tab, scroll to the line and highlight it
  const SKIP='script,style,nav,.ss-panel,.ss-box,noscript';
  function hiddenUp(el){for(let a=el;a&&a!==document.body;a=a.parentElement){
    if(a.tagName==='DETAILS'&&!a.open&&!(el.closest('summary')&&a.contains(el.closest('summary'))))return a;
    if(a.hidden||getComputedStyle(a).display==='none')return a}return null}
  function openUp(a){
    if(a.tagName==='DETAILS'){a.open=true;return true}
    const cand=[];
    if(a.dataset.g!==undefined&&a.dataset.i!==undefined)cand.push(`[data-g="${a.dataset.g}"][data-i="${a.dataset.i}"]`);
    if(a.id){const id=a.id,b=id.replace(/^(p|pane|tab)-/,'');cand.push(`[data-p="${id}"]`,`[data-p="${b}"]`,`[data-t="${b}"]`,`[data-tab="${b}"]`,`[aria-controls="${id}"]`,`[href="#${id}"]`)}
    if(a.dataset.x)cand.push(`[data-x="${a.dataset.x}"]`);
    if(a.dataset.p)cand.push(`[data-p="${a.dataset.p}"]`);
    for(const c of cand){const b=[...document.querySelectorAll(c)].find(x=>x!==a&&!a.contains(x));if(b){b.click();return true}}
    a.hidden=false;a.style.display='block';return true}
  function findHit(q){
    const ws=terms(q);if(!ws.length)return null;
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n,best=null;
    while((n=w.nextNode())){const p=n.parentElement;if(!p||p.closest(SKIP))continue;
      const t=norm(n.nodeValue);if(!has(t,ws[0]))continue;
      const row=p.closest('tr,li,p,h1,h2,h3,h4,.card,.st,.step,div')||p;
      if(!ws.every(x=>has(txt(row),x)))continue;
      best={n,row,t:ws[0]};if(p.offsetParent!==null||hiddenUp(p))break}
    return best}
  function jump(){
    const m=location.hash.match(/(?:^#|&)ss=([^&]*)/);if(!m)return;
    const q=decodeURIComponent(m[1]);let tries=0;
    (function go(){
      const hit=findHit(q);
      if(!hit){if(++tries<8)return setTimeout(go,250);return}
      for(let i=0;i<8;i++){const a=hiddenUp(hit.n.parentElement);if(!a)break;openUp(a)}
      const v=hit.n.nodeValue,i=at(norm(v),hit.t);
      if(i>=0){const r=document.createRange();r.setStart(hit.n,i);r.setEnd(hit.n,Math.min(v.length,i+hit.t.w.length));const mk=document.createElement('mark');mk.className='ss-hit';try{r.surroundContents(mk)}catch(e){}}
      const row=hit.n.parentElement&&(hit.n.parentElement.closest('tr,li')||hit.row);
      if(row){row.classList.add('ss-row');setTimeout(()=>row.classList.remove('ss-row'),6000)}
      (row||hit.n.parentElement).scrollIntoView({block:'center',behavior:'smooth'});
      inp.value=q;
    })();
  }
  if(document.readyState==='complete')setTimeout(jump,300);else addEventListener('load',()=>setTimeout(jump,300));
  addEventListener('hashchange',jump);
})();
