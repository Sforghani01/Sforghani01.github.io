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
  mark.ss-hit.ss-cur{background:#f08a7a;box-shadow:0 0 0 3px rgba(240,138,122,.55)}
  .ss-bar{position:fixed;right:16px;bottom:16px;z-index:998;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#161c27;color:#e6edf3;border:2px solid #f0c46a;border-radius:18px;padding:14px 18px;gap:10px;box-shadow:0 12px 34px rgba(0,0,0,.55);font-size:19px;max-width:94vw}
  .ss-bar button{padding:11px 20px;border-radius:999px;border:2px solid rgba(127,178,229,.6);background:rgba(127,178,229,.14);color:#e6edf3;font:inherit;font-size:17px;font-weight:700;cursor:pointer}
  .ss-bar button:hover{background:rgba(127,178,229,.3)}
  body.ss-off mark.ss-hit{background:none;box-shadow:none;color:inherit;padding:0}
  body.ss-off .ss-row{outline:none!important;animation:none}
  @keyframes ssflash{50%{outline-color:rgba(240,196,106,.15)}}
  .ss-path{flex-basis:100%;order:100;display:flex;justify-content:center;margin:0 0 4px}
  .ss-path a{display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:999px;border:2px solid rgba(240,196,106,.7);background:rgba(240,196,106,.12);color:inherit!important;font-size:15px;font-weight:700;text-decoration:none!important;transition:background .15s,box-shadow .15s}
  .ss-path a:hover{background:rgba(240,196,106,.22);box-shadow:0 0 0 4px rgba(240,196,106,.15)}
  @media(max-width:600px){.ss-path a{font-size:14px;padding:5px 12px}}
  .ss-homenote{margin:10px 0 0;font-size:14px;color:#f0c46a}
  @media(max-width:600px){.ss-box input{font-size:16px;padding:11px 14px 11px 40px}}`;
  document.head.appendChild(css);

  const box=document.createElement('div');box.className='ss-box';
  box.innerHTML='<div class="ss-in"><span class="ss-i">🔍</span><input type="search" placeholder="Search the whole site… use &quot;quotes&quot; for exact words  ( / )" aria-label="Search the whole site" autocomplete="off"></div>';
  nav.appendChild(box);
  if(!/\/study\/path\/?(index\.html)?$/.test(location.pathname)){const sp=document.createElement('div');sp.className='ss-path';sp.innerHTML='<a href="'+root+'study/path/">🧭 Study Path: pick a topic, get your pages in study order ➡️</a>';nav.appendChild(sp)}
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
  const ORDER=['🏠 Homepage','💼 Experience','🎓 Certifications','☁️ Projects','🏠 Analogies','📚 Cheat sheets','🧩 Basics and terms','⌨️ Commands','🛠️ Troubleshooting','🗺️ Diagrams'];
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
      s.classList.toggle('ss-hidden',words.length&&!n);total+=n;s.querySelectorAll('details.dgroup').forEach(d=>{if(words.length)d.open=[...d.querySelectorAll('.card')].some(c=>!c.classList.contains('ss-hidden'))});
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
  if('scrollRestoration' in history&&/(^#|&)ss=/.test(location.hash))history.scrollRestoration='manual';
  function jump(){
    const m=location.hash.match(/(?:^#|&)ss=([^&]*)/);if(!m)return;
    const q=decodeURIComponent(m[1]);let tries=0;
    document.body.classList.remove('ss-off');document.querySelectorAll('.ss-bar').forEach(x=>x.remove());document.querySelectorAll('mark.ss-hit').forEach(x=>x.replaceWith(document.createTextNode(x.textContent)));document.querySelectorAll('.ss-row').forEach(x=>x.classList.remove('ss-row'));document.body.normalize();
    (function go(){
      const hit=findHit(q);
      if(!hit){if(++tries<8)return setTimeout(go,250);return}
      // mark EVERY match on the page, like Ctrl F
      const ws=terms(q),re=new RegExp(ws.map(t=>t.x?'(?<![a-z0-9])'+RX(t.w)+'(?![a-z0-9])':RX(t.w)).join('|'),'gi');
      const firstRow=hit.n.parentElement&&(hit.n.parentElement.closest('tr,li')||hit.row);
      const nodes=[],tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
      while((n=tw.nextNode())){const p=n.parentElement;if(!p||p.closest(SKIP+',textarea,mark.ss-hit,.ss-bar'))continue;re.lastIndex=0;if(re.test(n.nodeValue))nodes.push(n)}
      for(const nd of nodes){const v=nd.nodeValue,f=document.createDocumentFragment();let last=0,mm;re.lastIndex=0;
        while((mm=re.exec(v))){if(!mm[0].length){re.lastIndex++;continue}f.append(v.slice(last,mm.index));const mk=document.createElement('mark');mk.className='ss-hit';mk.textContent=mm[0];f.append(mk);last=mm.index+mm[0].length}
        f.append(v.slice(last));nd.replaceWith(f)}
      const marks=[...document.querySelectorAll('mark.ss-hit')];if(!marks.length)return;
      let cur=Math.max(0,marks.findIndex(x=>firstRow&&firstRow.contains(x)));
      const bar=document.createElement('div');bar.className='ss-bar';document.body.appendChild(bar);
      const show=i=>{document.body.classList.remove('ss-off');cur=(i+marks.length)%marks.length;const mk=marks[cur];
        for(let k=0;k<8;k++){const h=hiddenUp(mk);if(!h)break;openUp(h)}
        marks.forEach(x=>x.classList.toggle('ss-cur',x===mk));
        document.querySelectorAll('.ss-row').forEach(x=>x.classList.remove('ss-row'));
        const row=mk.closest('tr,li')||mk.parentElement;row.classList.add('ss-row');
        mk.scrollIntoView({block:'center',behavior:'smooth'});
        bar.innerHTML=`<span>🔍 <b>${cur+1}</b> of <b>${marks.length}</b> for “${esc(q)}”</span><button type="button" data-d="-1">⬆️ Previous</button><button type="button" data-d="1">Next ⬇️</button><button type="button" data-c="1">🧽 Clear</button><button type="button" data-x="1" title="Close">✖</button>`};
      const off=()=>{document.body.classList.add('ss-off');cur=-1;marks.forEach(x=>x.classList.remove('ss-cur'));document.querySelectorAll('.ss-row').forEach(x=>x.classList.remove('ss-row'));bar.innerHTML=`<span>🔍 <b>0</b> of <b>${marks.length}</b> for “${esc(q)}”</span><button type="button" data-d="-1">⬆️ Previous</button><button type="button" data-d="1">Next ⬇️</button><button type="button" data-x="1" title="Close">✖</button>`};
      bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
        if(b.dataset.c){off();return}
        if(b.dataset.x){document.body.classList.remove('ss-off');marks.forEach(x=>x.replaceWith(document.createTextNode(x.textContent)));document.querySelectorAll('.ss-row').forEach(x=>x.classList.remove('ss-row'));bar.remove();history.replaceState(null,'',location.pathname+location.search);return}
        document.body.classList.remove('ss-off');const d=+b.dataset.d;show(cur<0?(d>0?0:marks.length-1):cur+d)});
      show(cur);
      // land on the first match even if the browser restores an old scroll spot or the layout shifts
      const first=cur;[700,1500].forEach(t=>setTimeout(()=>{if(cur===first&&marks[cur])marks[cur].scrollIntoView({block:'center'})},t));
      inp.value=q;
    })();
  }
  if(document.readyState==='complete')setTimeout(jump,300);else addEventListener('load',()=>setTimeout(jump,300));
  addEventListener('hashchange',jump);
})();

/* 🗂️ #tab=<tab name> in a link opens that tab (used by the Study Path) */
(function(){
  const go=()=>{const h=decodeURIComponent(location.hash||'');if(!h.startsWith('#tab='))return;const want=h.slice(5).trim().toLowerCase();
    const tabs=[...document.querySelectorAll('[role=tab],button.tab,.tab,.tabs button')];
    const t=tabs.find(b=>b.textContent.trim().toLowerCase()===want)||tabs.find(b=>b.textContent.trim().toLowerCase().includes(want));
    if(!t)return;
    const vis=()=>t.offsetParent!==null;
    if(!vis()){for(const o of tabs){if(o===t||o.contains(t))continue;if(!o.offsetParent)continue;o.click();if(vis())break}}
    t.click();setTimeout(()=>t.scrollIntoView({block:'start',behavior:'smooth'}),80)};
  if(document.readyState==='complete')setTimeout(go,200);else addEventListener('load',()=>setTimeout(go,200));
  addEventListener('hashchange',go);
})();

/* 🧭 Came here from the Study Path: the back link goes back to the Study Path */
(function(){
  let b;try{b=JSON.parse(sessionStorage.getItem('spBack')||'null')}catch(e){}
  if(!b||!b.to||!b.from)return;
  const here=location.pathname.replace(/index\.html$/,'')+location.search;
  if(here!==b.to){if(!/\/study\/path\/$/.test(location.pathname))sessionStorage.removeItem('spBack');return}
  const run=()=>{
    const mk=()=>{const a=document.createElement('a');a.href=b.from;a.textContent='⬅️ 🧭 Back to Study Path';a.className='sp-back';return a};
    const backs=[...document.querySelectorAll('a')].filter(a=>/Back to/i.test(a.textContent)&&!a.closest('#track,.ss-panel'));
    if(backs.length)backs.forEach(a=>{const n=mk();n.className=a.className||'';a.replaceWith(n)});
    else{const c=document.querySelector('nav.crumbs');if(c)c.prepend(mk())}
  };
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',run);else run();
})();

/* ↩️ Back to the homepage: open the section, scroll to the card you came from, outline it, then fade */
(function(){
  const me=document.querySelector('script[src*="assets/search.js"]');if(!me)return;
  const root=new URL(me.src.replace(/assets\/search\.js.*$/,''));
  const rel=u=>{const x=new URL(u,location.href);let p=x.pathname.replace(/index\.html$/,'');if(!p.startsWith(root.pathname))return null;return decodeURI(p.slice(root.pathname.length))+x.search};
  const here=rel(location.href);
  if(here!==''&&here!==null&&!here.startsWith('?')){
    // on a sub page: tag links back to homepage sections with where we came from
    const tag=()=>document.querySelectorAll('a[href*="#"]').forEach(a=>{
      const u=new URL(a.getAttribute('href'),location.href);
      if(u.origin!==root.origin||u.pathname.replace(/index\.html$/,'')!==root.pathname||!u.hash||u.searchParams.has('from')||/ss=/.test(u.hash))return;
      u.searchParams.set('back',here.replace(/[?#].*$/,'')+(location.search||''));a.setAttribute('href',u.href)});
    if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>setTimeout(tag,50));else setTimeout(tag,50);
    return}
  const back=new URLSearchParams(location.search).get('back');if(!back)return;
  const go=()=>{
    const sec=location.hash&&document.getElementById(location.hash.slice(1));
    const pool=[...(sec||document).querySelectorAll('[data-href],a[href]')].filter(e=>!e.closest('nav,header'));
    const el=pool.find(e=>rel(e.getAttribute('data-href')||e.getAttribute('href'))===back)
          ||pool.find(e=>{const r=rel(e.getAttribute('data-href')||e.getAttribute('href'));return r&&r.replace(/\?.*$/,'')===back.replace(/\?.*$/,'')});
    if(!el)return;const c=el.closest('.card')||el;
    for(let d=c.closest('details');d;d=d.parentElement&&d.parentElement.closest('details'))d.open=true;
    c.style.transition='outline-color 1s';c.style.outline='3px solid #f0c46a';c.style.outlineOffset='3px';
    c.scrollIntoView({block:'center',behavior:'smooth'});
    setTimeout(()=>{c.style.outlineColor='transparent'},6000);setTimeout(()=>{c.style.outline='';c.style.transition=''},7100)};
  setTimeout(go,450);
})();

/* 🔗 Links to other sites (LinkedIn, MITRE, docs…) open in a new tab, so the site stays open */
(function(){
  const fix=()=>document.querySelectorAll('a[href^="http"]').forEach(a=>{
    try{if(new URL(a.href).origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer'}}catch(e){}});
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',fix);else fix();
  addEventListener('load',fix);
})();
