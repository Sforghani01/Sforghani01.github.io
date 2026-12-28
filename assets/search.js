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
  .ss-box input{width:100%;height:56px;box-sizing:border-box;padding:13px 18px 13px 46px;border-radius:999px;border:2px solid rgba(127,178,229,.6);background:rgba(127,178,229,.10);color:inherit;font:inherit;font-size:17px;outline:none}
  .ss-box input:focus{border-color:#7fb2e5;background:rgba(127,178,229,.18);box-shadow:0 0 0 4px rgba(127,178,229,.15)}
  .ss-box .ss-i{position:absolute;left:17px;top:50%;transform:translateY(-50%);font-size:18px;pointer-events:none}
  .ss-panel{position:fixed;z-index:999;width:min(900px,96vw);max-height:78vh;overflow:auto;background:#161c27;border:1px solid rgba(127,178,229,.5);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.55);padding:8px;display:none;color:#e6edf3}
  .ss-panel.on{display:block}
  .ss-head{font-size:14.5px;opacity:.75;padding:6px 10px}
  .ss-grp{font-size:15.5px;font-weight:700;color:#f0c46a;padding:10px 10px 4px}
  .ss-panel a{display:block;padding:12px 16px;border-radius:10px;text-decoration:none;color:inherit;border:1px solid transparent}
  .ss-panel a:hover,.ss-panel a.sel{background:rgba(127,178,229,.14);border-color:rgba(127,178,229,.45)}
  .ss-t{font-weight:700;font-size:17px}
  .ss-d{font-size:15px;color:#c1c7cf;margin-top:4px;line-height:1.45}
  .ss-panel mark{background:#ffeb3b;color:#111;border-radius:3px;padding:0 2px}
  .ss-none{padding:16px 14px;font-size:16px;opacity:.85}
  .ss-hidden{display:none!important}
  .ss-more{display:block;width:calc(100% - 16px);margin:6px 8px 10px;padding:11px 16px;border-radius:999px;border:2px solid rgba(127,178,229,.6);background:rgba(127,178,229,.12);color:#e6edf3;font:inherit;font-size:15px;font-weight:700;cursor:pointer;text-align:center}
  .ss-more:hover{background:rgba(127,178,229,.25)}
  mark.ss-hit{background:#ffeb3b;color:#111;border-radius:4px;padding:1px 3px;box-shadow:0 0 0 2px rgba(255,235,59,.45)}
  .ss-row{outline:3px solid #f0c46a!important;outline-offset:2px;border-radius:6px;animation:ssflash 1.2s ease-in-out 3}
  mark.ss-hit.ss-cur{background:#ff6a00;box-shadow:0 0 0 3px #fff}
  .ss-bar{position:fixed;right:16px;bottom:16px;z-index:998;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#161c27;color:#e6edf3;border:2px solid #f0c46a;border-radius:18px;padding:14px 18px;gap:10px;box-shadow:0 12px 34px rgba(0,0,0,.55);font-size:19px;max-width:94vw}
  .ss-bar button{padding:11px 20px;border-radius:999px;border:2px solid rgba(127,178,229,.6);background:rgba(127,178,229,.14);color:#e6edf3;font:inherit;font-size:17px;font-weight:700;cursor:pointer}
  .ss-bar button:hover{background:rgba(127,178,229,.3)}
  body.ss-off mark.ss-hit{background:none;box-shadow:none;color:inherit;padding:0}
  body.ss-off .ss-row{outline:none!important;animation:none}
  @keyframes ssflash{50%{outline-color:rgba(240,196,106,.15)}}
  .ss-path{flex-basis:100%;order:100;display:flex;justify-content:center;margin:0 0 4px}
  .ss-path a{display:inline-flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;min-height:56px;padding:4px 28px;line-height:1.25;text-align:center;border-radius:999px;border:2px solid rgba(240,196,106,.7);background:rgba(240,196,106,.12);color:inherit!important;font-size:18px;font-weight:700;text-decoration:none!important;transition:background .15s,box-shadow .15s}
  .ss-path a:hover{background:rgba(240,196,106,.22);box-shadow:0 0 0 4px rgba(240,196,106,.15)}
  @media(max-width:600px){.ss-path a{font-size:15px;min-height:48px;padding:3px 16px}}
  .ss-homenote{margin:10px 0 0;font-size:14px;color:#f0c46a}
  .ss-panel.ss-page{display:block;position:static;width:100%;max-height:none;overflow:visible;box-shadow:none;margin:0 0 20px;padding:14px}
  .ss-page .ss-head{opacity:1;font-size:21px;font-weight:700;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;padding:2px 4px 12px}
  .ss-page .ss-head span{margin-right:auto}
  .ss-page .ss-head button{padding:8px 18px;border-radius:999px;border:2px solid rgba(127,178,229,.6);background:rgba(127,178,229,.12);color:#e6edf3;font:inherit;font-size:15px;cursor:pointer}
  .ss-page .ss-head button:hover{background:rgba(127,178,229,.25)}
  .nb-pill{position:fixed;right:16px;bottom:16px;z-index:997;max-width:94vw;padding:13px 22px;border-radius:999px;border:2px solid #f0c46a;background:#161c27;color:#e6edf3;font-size:17px;font-weight:700;text-decoration:none;box-shadow:0 12px 34px rgba(0,0,0,.55)}
  .nb-pill:hover{background:#24303f}.nb-pill[hidden]{display:none}
  .ss-bar .ss-back,nav:not(.crumbs) .ss-back{display:inline-block;padding:11px 20px;border-radius:999px;border:2px solid #f0c46a;background:rgba(240,196,106,.14);color:inherit;font-size:17px;font-weight:700;text-decoration:none}
  .ss-bar .ss-back:hover,nav:not(.crumbs) .ss-back:hover{background:rgba(240,196,106,.3)}
  .ss-sec{margin:12px 0 0;border:1px solid #2c3746;border-radius:14px;padding:0 10px}
  .ss-sec>summary{cursor:pointer;list-style:none;padding:14px 6px;font-size:20px;font-weight:700;color:#f0c46a}
  .ss-sec>summary::-webkit-details-marker{display:none}
  .ss-sec>summary::before{content:"▶";display:inline-block;margin-right:10px;transition:transform .2s}
  .ss-sec[open]>summary::before{transform:rotate(90deg)}
  .ss-sec[open]{padding-bottom:10px}
  @media(max-width:600px){.ss-box input{height:48px;font-size:16px;padding:11px 14px 11px 40px}}`;
  document.head.appendChild(css);

  const box=document.createElement('div');box.className='ss-box';
  box.innerHTML='<div class="ss-in"><span class="ss-i">🔍</span><input type="search" placeholder="Search the whole site… use &quot;quotes&quot; for exact words  ( / )" aria-label="Search the whole site" autocomplete="off"></div>';
  nav.appendChild(box);
  if(!/\/study\/path\/?(index\.html)?$/.test(location.pathname)){const sp=document.createElement('div');sp.className='ss-path';sp.innerHTML='<a href="'+root+'study/path/">🧭 Study Path: pick a topic, get your pages in study order ➡️</a>';nav.appendChild(sp)}
  const inp=box.querySelector('input');
  // 🎤 Every search box of the page gets the microphone, this one too
  if(window.micBoxes)window.micBoxes();else{const m=document.createElement('script');m.src=root+'assets/mic.js?v=1';document.head.appendChild(m)}
  // 📄 On the results page (search/) the same list is drawn in the page itself, with nothing folded away
  const page=document.getElementById('ss-results');
  const panel=page||document.createElement('div');panel.classList.add('ss-panel');if(page)panel.classList.add('ss-page');else document.body.appendChild(panel);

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
  // 🚫 Never searched: menus and link rows (Related, Same section, Pick a version, Previous / Next, footer). Those name other pages, so they aren't real matches
  const SKIP='script,style,nav,.ss-panel,.ss-box,noscript,footer,.related-links,.pairbar,p.pair,p.rel,.ana-switch,div.pn,.ss-rel,.twin';
  document.querySelectorAll('p.inside').forEach(p=>{if(p.textContent.trim().startsWith('🔗 Related'))p.classList.add('ss-rel')});
  const txt=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let s='',n;while((n=w.nextNode()))if(!n.parentElement.closest(SKIP))s+=n.nodeValue+' ';return norm(s)};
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
  const ORDER=['🏠 Homepage','💼 Experience','🎓 Certifications','☁️ Projects','🏠 Analogies','📚 Cheat sheets','🧩 Basics and terms','⌨️ Commands','🛠️ Troubleshooting','🤝 Customer Success + TAM','🗺️ Diagrams'];
  let sel=-1,shown=[];
  function search(q){
    const words=terms(q);
    if(!words.length||q.trim().length<2){panel.classList.remove('on');homeFilter('');if(page){pageUrl('');panel.innerHTML='<div class="ss-none">🔍 Type a word in the search box above.</div>'}return}
    homeFilter(q);if(page)pageUrl(q.trim());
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
      const Q=/^["“”].*["“”]$/.test(q.trim())?esc(q.trim()):`“${esc(q.trim())}”`,n=`${hits.length} result${hits.length==1?'':'s'}`,secs=`${keys.length} section${keys.length==1?'':'s'}`;
      shown=[];let html=page?`<div class="ss-head"><span>🔎 ${hits.length} total hit${hits.length==1?'':'s'} for ${Q}${hits.length?' in '+secs:''}</span>${keys.length>1?'<button type="button" data-all="1">📂 Open all</button><button type="button" data-all="0">📁 Close all</button>':''}</div>`
        :`<div class="ss-head">🔎 ${n} for ${Q} across the whole site · ↵ Enter opens the full list on its own page · Esc closes</div>`;
      if(!hits.length) html+=`<div class="ss-none">🤷 Nothing found. Try a shorter word, like “dns”, “port” or “saml”.</div>`;
      for(const k of keys){
        const list=groups[k],max=page?Infinity:(k==='⌨️ Commands'||k==='🧩 Basics and terms')?8:12;
        // on the results page every section is a dropdown that starts closed
        html+=page?`<details class="ss-sec" data-g="${esc(k)}"><summary>${esc(k)} (${list.length})</summary>`:`<div class="ss-grp">${esc(k)} (${list.length})</div>`;
        for(const [j,e] of list.entries()){shown.push(e);const ex=j>=max?' class="ss-extra" data-g="'+esc(k)+'" hidden':'';
          html+=`<a${ex} href="${esc(root+e.u+(e.u.includes('#')?'':'#ss='+encodeURIComponent(q.trim())+(e.p?'':'&at='+encodeURIComponent(e.t))))}" data-i="${shown.length-1}"><div class="ss-t">${mark(e.t,words)}</div><div class="ss-d">${mark(snippet(e,words),words)}</div></a>`}
        if(list.length>max) html+=`<button type="button" class="ss-more" data-g="${esc(k)}">➕ Show ${list.length-max} more in ${esc(k)} ⬇️</button>`;
        if(page)html+='</details>';
      }
      panel.innerHTML=html;sel=-1;place();panel.classList.add('on');
    });
  }
  // Keep the search in the address, so Back, refresh and a copied link show the same list
  function pageUrl(q){history.replaceState(null,'',location.pathname+(q?'?q='+encodeURIComponent(q):''));document.title=(q?q+' · ':'')+'🔍 Search Results | Sol Forghani'}
  function place(){
    if(page)return;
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
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!as.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+as.length)%as.length;as.forEach((a,i)=>a.classList.toggle('sel',i===sel));const sec=as[sel].closest('details');if(sec)sec.open=true;as[sel].scrollIntoView({block:'nearest'});return}
    if(e.key==='Enter'){e.preventDefault();clearTimeout(tm);
      if(sel>=0&&as[sel]){as[sel].click();return} // picked with the arrow keys
      const q=inp.value.trim();if(!terms(q).length||q.length<2)return;
      if(page){search(q);inp.blur()}else location.href=root+'search/?q='+encodeURIComponent(q)}
  });
  document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();inp.focus()}});
  document.addEventListener('click',e=>{if(!box.contains(e.target)&&!panel.contains(e.target))panel.classList.remove('on')});
  addEventListener('resize',()=>{if(panel.classList.contains('on'))place()});
  addEventListener('scroll',()=>{if(panel.classList.contains('on'))place()},{passive:true});
  // A link to the same page with a different #hash: close the panel after the jump
  panel.addEventListener('click',e=>{const m=e.target.closest('.ss-more');if(m){e.stopPropagation();panel.querySelectorAll('a.ss-extra').forEach(a=>{if(a.dataset.g===m.dataset.g)a.hidden=false});m.remove();return}
    if(e.target.closest('a'))setTimeout(()=>panel.classList.remove('on'),50)});

  if(page){
    // ↩️ Coming back from a result: same sections open, and a box around the section and result you clicked, then fade
    const st=()=>{try{return JSON.parse(sessionStorage.getItem('ssState')||'null')}catch(e){return null}};
    const secs=()=>[...panel.querySelectorAll('.ss-sec')];
    const box1=el=>{el.style.transition='outline-color 1s';el.style.outline='3px solid #f0c46a';el.style.outlineOffset='3px';
      setTimeout(()=>{el.style.outlineColor='transparent'},6000);setTimeout(()=>{el.style.outline='';el.style.transition=''},7100)};
    const last=()=>{const o=st();if(!o||o.q!==inp.value.trim())return;
      secs().forEach(d=>{d.open=o.open.includes(d.dataset.g)});
      const a=[...panel.querySelectorAll('a')].filter(x=>x.href===o.a)[o.n];if(!a)return;const d=a.closest('.ss-sec');d.open=true;
      box1(d);box1(a);a.scrollIntoView({block:'center'})};
    panel.addEventListener('click',e=>{const all=e.target.closest('[data-all]');if(all){secs().forEach(d=>d.open=all.dataset.all==='1');return}
      const a=e.target.closest('a');if(!a)return;const u=new URL(a.href);
      sessionStorage.removeItem('spBack');
      sessionStorage.setItem('ssState',JSON.stringify({q:inp.value.trim(),a:a.href,n:[...panel.querySelectorAll('a')].filter(x=>x.href===a.href).indexOf(a),open:secs().filter(d=>d.open).map(d=>d.dataset.g)}));
      sessionStorage.setItem('ssBack',JSON.stringify({to:u.pathname.replace(/index\.html$/,'')+u.search,from:location.href}))});
    const nt=performance.getEntriesByType('navigation')[0],ret=sessionStorage.getItem('ssReturn')||(nt&&nt.type==='back_forward');sessionStorage.removeItem('ssReturn');
    inp.value=new URLSearchParams(location.search).get('q')||'';search(inp.value);
    if(ret)load(()=>setTimeout(last,150));
    addEventListener('pageshow',e=>{if(e.persisted){sessionStorage.removeItem('ssReturn');last()}});
  }

  // ⬅️ Opened from the results page: a button back to it, on top and in the bar at the bottom right
  let backTo='';
  try{const b=JSON.parse(sessionStorage.getItem('ssBack')||'null');
    if(b&&b.to===location.pathname.replace(/index\.html$/,'')+location.search)backTo=b.from;else if(!page)sessionStorage.removeItem('ssBack')}catch(e){}
  const backBtn=()=>backTo?`<a class="ss-back" href="${esc(backTo)}">⬅️ 🔍 Back to search results</a>`:(window.navBackBtn||''); // or the page you came from (see 'Back to the section' below)
  if(backTo){
    const c=document.querySelector('nav.crumbs');
    if(c)c.insertAdjacentHTML('afterbegin',backBtn());else box.insertAdjacentHTML('beforebegin',backBtn());
    if(!/(^#|&)ss=/.test(location.hash)){const f=document.createElement('div');f.className='ss-bar';f.innerHTML=backBtn();document.body.appendChild(f)}
    document.addEventListener('click',e=>{if(e.target.closest('.ss-back'))sessionStorage.setItem('ssReturn','1')});
  }

  // 🎯 Opened from a search result: open the right tab, scroll to the line and highlight it
  
  function hiddenUp(el){for(let a=el;a&&a!==document.body;a=a.parentElement){
    if(a.tagName==='DETAILS'&&!a.open&&!(el.closest('summary')&&a.contains(el.closest('summary'))))return a;
    if(a.hidden||getComputedStyle(a).display==='none')return a}return null}
  window.ssReveal=el=>{for(let i=0;i<8;i++){const h=hiddenUp(el);if(!h)break;openUp(h)}};
  function openUp(a){
    if(a.tagName==='DETAILS'){a.open=true;return true}
    const cand=[];
    if(a.dataset.g!==undefined&&a.dataset.i!==undefined)cand.push(`[data-g="${a.dataset.g}"][data-i="${a.dataset.i}"]`);
    if(a.id){const id=a.id,b=id.replace(/^(p|pane|tab)-/,'');cand.push(`[data-p="${id}"]`,`[data-p="${b}"]`,`[data-t="${b}"]`,`[data-tab="${b}"]`,`[aria-controls="${id}"]`,`[href="#${id}"]`)}
    if(a.dataset.x)cand.push(`[data-x="${a.dataset.x}"]`);
    if(a.dataset.p)cand.push(`[data-p="${a.dataset.p}"]`);
    for(const c of cand){const b=[...document.querySelectorAll(c)].find(x=>x!==a&&!a.contains(x));if(b){b.click();return true}}
    a.hidden=false;a.style.display='block';return true}
  // The exact line that was clicked in the results (a command, a term, a diagram title), ignoring spaces and emojis
  const flat=x=>norm(x).replace(/[\s()·\p{Extended_Pictographic}\uFE0F\u200D]/gu,'');
  function findLine(t){const w=flat(t);if(w.length<2)return null;let part=null;
    for(const c of document.querySelectorAll('td,th,li,h2,h3,h4,summary')){if(c.closest(SKIP))continue;const x=flat(c.dataset.at||c.textContent);
      if(x===w)return c.closest('tr,.qnote')||c;if(!part&&w.length>5&&x.startsWith(w))part=c.closest('tr,.qnote')||c}
    return part}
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
  // Take the highlights, the outlined row and the bar away
  function unmark(){document.body.classList.remove('ss-off');document.querySelectorAll('.ss-bar').forEach(x=>x.remove());document.querySelectorAll('mark.ss-hit').forEach(x=>x.replaceWith(document.createTextNode(x.textContent)));document.querySelectorAll('.ss-row').forEach(x=>x.classList.remove('ss-row'));document.body.normalize();}
  // Highlight every match of q inside scope, with the counter bar. stay = don't scroll (while someone is typing). Returns what Next and Previous need
  function markAll({q,scope=document.body,skip='',firstRow=null,line=null,stay=false}){
    // mark EVERY match on the page, like Ctrl F
    const ws=terms(q),re=new RegExp(ws.map(t=>t.x?'(?<![a-z0-9])'+RX(t.w)+'(?![a-z0-9])':RX(t.w)).join('|'),'gi');
    const nodes=[],tw=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);let n;
    while((n=tw.nextNode())){const p=n.parentElement;if(!p||p.closest(SKIP+',textarea,mark.ss-hit,.ss-bar'+(skip?','+skip:'')))continue;re.lastIndex=0;if(re.test(n.nodeValue))nodes.push(n)}
    for(const nd of nodes){const v=nd.nodeValue,f=document.createDocumentFragment();let last=0,mm;re.lastIndex=0;
      while((mm=re.exec(v))){if(!mm[0].length){re.lastIndex++;continue}f.append(v.slice(last,mm.index));const mk=document.createElement('mark');mk.className='ss-hit';mk.textContent=mm[0];f.append(mk);last=mm.index+mm[0].length}
      f.append(v.slice(last));nd.replaceWith(f)}
    const marks=[...document.querySelectorAll('mark.ss-hit')];if(!marks.length)return null;
    let cur=Math.max(0,marks.findIndex(x=>firstRow&&firstRow.contains(x)));
    const bar=document.createElement('div');bar.className='ss-bar';document.body.appendChild(bar);
    const show=(i,stay)=>{document.body.classList.remove('ss-off');cur=(i+marks.length)%marks.length;const mk=marks[cur];
      for(let k=0;k<8;k++){const h=hiddenUp(mk);if(!h)break;openUp(h)}
      marks.forEach(x=>x.classList.toggle('ss-cur',x===mk));
      document.querySelectorAll('.ss-row').forEach(x=>x.classList.remove('ss-row'));
      const note=mk.closest('.qnote'),row=mk.closest('tr,li')||note||mk.parentElement;row.classList.add('ss-row');
      if(note)note.open=true; // a note opens for a match in its title too
      if(!stay)mk.scrollIntoView({block:'center',behavior:'smooth'});
      bar.innerHTML=`<span>🔍 <b>${cur+1}</b> of <b>${marks.length}</b> for “${esc(q)}”</span><button type="button" data-d="-1">⬆️ Previous</button><button type="button" data-d="1">Next ⬇️</button><button type="button" data-c="1">🧽 Clear</button><button type="button" data-x="1" title="Close">✖</button>${backBtn()}`};
    // the clicked line has no match of its own (it came up through its page title): box the line itself
    const land=()=>{const k=marks.findIndex(x=>line.compareDocumentPosition(x)&4);cur=(k<0?marks.length:k)-.5;
      for(let i=0;i<8;i++){const h=hiddenUp(line);if(!h)break;openUp(h)}
      line.classList.add('ss-row');line.scrollIntoView({block:'center',behavior:'smooth'});
      bar.innerHTML=`<span>🔍 <b>${marks.length}</b> on this page for “${esc(q)}”</span><button type="button" data-d="-1">⬆️ Previous</button><button type="button" data-d="1">Next ⬇️</button><button type="button" data-c="1">🧽 Clear</button><button type="button" data-x="1" title="Close">✖</button>${backBtn()}`};
    const off=()=>{document.body.classList.add('ss-off');cur=-1;marks.forEach(x=>x.classList.remove('ss-cur'));document.querySelectorAll('.ss-row').forEach(x=>x.classList.remove('ss-row'));bar.innerHTML=`<span>🔍 <b>0</b> of <b>${marks.length}</b> for “${esc(q)}”</span><button type="button" data-d="-1">⬆️ Previous</button><button type="button" data-d="1">Next ⬇️</button><button type="button" data-x="1" title="Close">✖</button>${backBtn()}`};
    bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.c){off();return}
      if(b.dataset.x){document.body.classList.remove('ss-off');marks.forEach(x=>x.replaceWith(document.createTextNode(x.textContent)));document.querySelectorAll('.ss-row').forEach(x=>x.classList.remove('ss-row'));bar.remove();history.replaceState(null,'',location.pathname+location.search);return}
      document.body.classList.remove('ss-off');const d=+b.dataset.d;show(cur<0?(d>0?0:marks.length-1):d>0?Math.floor(cur+d):Math.ceil(cur+d))});
    const own=line?marks.findIndex(x=>line.contains(x)):-1;
    if(own>=0)cur=own;
    if(line&&own<0)land();else show(cur,stay);
    // land on the first match even if the browser restores an old scroll spot or the layout shifts
    const first=cur;if(!stay)[700,1500].forEach(t=>setTimeout(()=>{if(cur===first)(marks[cur]||line).scrollIntoView({block:'center'})},t));
    return {next:d=>bar.isConnected&&bar.querySelector('[data-d="'+d+'"]').click()};
  }
  // 🔦 For a page with a search box of its own (customer-success/lifecycle/): the same words, highlights and bar as the site search
  window.ssFind={mark:markAll,clear:unmark,match:(q,text)=>terms(q).every(t=>has(norm(text),t))};
  function jump(){
    const m=location.hash.match(/(?:^#|&)ss=([^&]*)/);if(!m)return;
    const q=decodeURIComponent(m[1]),am=location.hash.match(/&at=([^&]*)/),want=am?decodeURIComponent(am[1]):'';let tries=0;
    document.dispatchEvent(new Event('ss-jump'));unmark();
    (function go(){
      const hit=findHit(q),line=want?findLine(want):null;
      if(!hit||(want&&!line&&tries<4)){if(++tries<8)return setTimeout(go,250);if(!hit)return}
      markAll({q,line,firstRow:hit.n.parentElement&&(hit.n.parentElement.closest('tr,li')||hit.row)});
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

/* 🗺️ Opened an analogy from a diagram: a "Back to diagram" button, kept when you switch between the house and the car */
(function(){
  const isAn=/\/study\/[a-z0-9]+-(house|car|buildings?)\/$/;
  const from=(new URLSearchParams(location.search).get('from')||'').replace(/[^a-z0-9-]/g,'');
  const onAn=isAn.test(location.pathname.replace(/index\.html$/,''));
  const slugFor=a=>{
    if(onAn)return from;
    if(/\/study\/diagrams\/topic(\.html)?$/.test(location.pathname))return new URLSearchParams(location.search).get('t')||'net';
    const d=a.closest('details[data-slug]');if(d)return d.dataset.slug;
    const c=a.closest('#diagrams .card[data-href*="topic.html?t="]');return c?c.dataset.href.split('?t=')[1]:''};
  const run=()=>{
    document.querySelectorAll('a[href]').forEach(a=>{
      if(a.closest('.ss-panel'))return;
      const u=new URL(a.getAttribute('href'),location.href);if(u.origin!==location.origin||!isAn.test(u.pathname))return;
      const s=slugFor(a);if(s){u.searchParams.set('from',s);a.setAttribute('href',u.href)}});
    const nav=onAn&&from&&document.querySelector('nav.crumbs');
    if(nav){const b=document.createElement('a');b.href='../diagrams/topic.html?t='+from;b.textContent='⬅️ 🗺️ Back to diagram';nav.prepend(b)}};
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',run);else run();
})();

/* ⬅️ Back to the section you came from. A click on a link to another page of this site is kept in this browser tab (sessionStorage):
   the new page gets a back button to that section, and going back puts the page as it was and boxes the link you clicked, then fades.
   A page opened directly has no such button. Links to the homepage are left alone: they have their own way back (see above) */
(function(){
  const me=document.querySelector('script[src*="assets/search.js"]');if(!me)return;
  const root=new URL(me.src.replace(/assets\/search\.js.*$/,'')),S=sessionStorage;
  const get=(k,d)=>{try{return JSON.parse(S.getItem(k)||'null')||d}catch(e){return d}},put=(k,v)=>{try{S.setItem(k,JSON.stringify(v))}catch(e){}};
  const key=u=>{const x=new URL(u,location.href);x.searchParams.delete('back');x.searchParams.delete('from');return x.pathname.replace(/index\.html$/,'')+(x.searchParams.toString()?'?'+x.searchParams:'')};
  const here=key(location.href),home=root.pathname,at=here.slice(home.length),isAn=/^study\/([a-z0-9]+)-(house|car|buildings?)\/$/;
  const flat=t=>t.replace(/[📋✅]/gu,'').replace(/\s+/g,' ').trim().slice(0,90);
  const LINK='a[href],[data-href]',say=e=>flat((e.matches('a')?e:e.querySelector('h3')||e).textContent),url=e=>e.getAttribute('data-href')||e.getAttribute('href');
  // 🏷️ The name on the back button: emoji first, like the other back buttons
  const name=t=>{t=t.replace(/\s+/g,' ').replace(/ · inside:.*$/,'').trim();const m=t.match(/^([^\p{L}\p{N}]+)\s+(.*)$/u);return m?m[1].trim()+' Back to '+m[2]:'Back to '+t};
  const label=el=>{
    if(here===home){const s=el.closest('section[id]')||(location.hash.length>1&&document.getElementById(location.hash.slice(1)));return s&&s.querySelector('h2')?{hash:'#'+s.id,name:name(s.querySelector('h2').textContent)}:null}
    const h=(document.querySelector('h1')||{}).textContent||document.title.split('|')[0];
    const n=/^agent\//.test(at)?'🤖 Back to AI Tools':/^study\/path\//.test(at)?'🧭 Back to Study Path':/^search\//.test(at)?'🔍 Back to search results':/^study\/diagrams\/topic/.test(at)?'🗺️ Back to diagram'
      :/^study\/troubleshooting\/topic/.test(at)?name(h.replace(/:.*$/,'').replace(/ \(.*$/,''))+' troubleshooting':name(h);
    return {hash:/ss=/.test(location.hash)?'':location.hash,name:n}};
  // 📸 What is open on the page: dropdowns and tabs
  const TABS='[role=tab],.tab,.ttab,.tabs button',boxes=()=>[...document.querySelectorAll('details')].filter(d=>!d.closest('.ss-panel'));
  const snap=el=>{const all=[...document.querySelectorAll(LINK)].filter(e=>say(e)===say(el)&&key(url(e))===key(url(el)));
    return {open:boxes().map(d=>+d.open),tabs:[...document.querySelectorAll(TABS)].filter(t=>t.getAttribute('aria-selected')==='true'&&t.offsetParent).map(t=>flat(t.textContent)),say:say(el),to:key(url(el)),n:all.indexOf(el),y:scrollY}};
  let stack=get('nbStack',[]);
  document.addEventListener('click',e=>{
    if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const el=e.target.closest(LINK);if(!el||el.dataset.nb||el.target==='_blank'||el.hasAttribute('download')||(el.closest('nav.crumbs')&&!/study\/path\/$/.test(el.pathname||''))||(!el.matches('a')&&e.target.closest('summary,button,input')))return;
    let u;try{u=new URL(url(el),location.href)}catch(x){return}
    const to=key(u);if(u.origin!==location.origin||!to.startsWith(home)||to===here||to===home||/\.(pdf|zip|png|jpe?g|svg|json|js)$/i.test(u.pathname))return;
    // the address can change while the page is open (?q= on the Study Path)
    const now=key(location.href),last=stack[stack.length-1];if(last&&last.to===here&&now!==here)last.to=now;
    const an=at.match(isAn),an2=to.slice(home.length).match(isAn);
    put('nbGo',to);
    // Previous, Next and the house / car switch stay in the same place: they keep the way back that the page has
    if((an&&an2&&an[1]===an2[1])||/(^|\s)(Previous|Next)\b/.test(el.textContent)&&at.split('/')[1]===to.slice(home.length).split('/')[1]){put('nbStack',last&&(last.to===here||last.to===now)?stack.slice(0,-1).concat({...last,to}):[]);return}
    const l=label(el);if(!l){put('nbStack',[]);return}
    put('nbStack',stack.concat({to,from:(here===home?home:location.pathname+location.search)+l.hash,name:l.name,snap:snap(el)}).slice(-20))},true);
  // 🔙 Coming back: same tabs and dropdowns, then the link that was clicked
  const restore=o=>{let k=0;const go=()=>{
      const all=[...document.querySelectorAll(LINK)].filter(e=>say(e)===o.say&&key(url(e))===o.to&&!e.closest('.ss-panel')),el=all[o.n]||all[0];
      if(!el)return ++k<14?setTimeout(go,200):0;
      o.tabs.forEach(t=>{const b=[...document.querySelectorAll(TABS)].find(x=>flat(x.textContent)===t&&x.offsetParent);if(b&&b.getAttribute('aria-selected')!=='true')b.click()});
      const d=boxes();if(d.length===o.open.length)d.forEach((x,i)=>{x.open=!!o.open[i]});
      if(window.ssReveal)window.ssReveal(el);
      // 🟡 What was clicked. On the homepage always the whole card, because a small button alone is easy to miss. The button is marked too when the card has links to more than one page
      const card=here===home&&el.closest('.card,.half'),many=card&&new Set([card,...card.querySelectorAll(LINK)].filter(e=>e.matches(LINK)).map(e=>key(url(e)))).size>1,lit=!card?[el]:many&&card!==el?[card,el]:[card],mid=card&&card.offsetHeight<innerHeight*.8?card:el;
      lit.forEach(c=>{c.style.transition='outline-color 1s';c.style.outline='3px solid #f0c46a';c.style.outlineOffset='3px'});el.dataset.nbHere='1';
      const show=()=>mid.scrollIntoView({block:'center'});show();setTimeout(show,500);
      setTimeout(()=>lit.forEach(c=>{c.style.outlineColor='transparent'}),6000);setTimeout(()=>{lit.forEach(c=>{c.style.outline='';c.style.transition=''});delete el.dataset.nbHere},7100)};
    setTimeout(go,350)};
  const run=()=>{
    const type=(performance.getEntriesByType('navigation')[0]||{}).type,back=get('nbReturn',null),went=get('nbGo','');S.removeItem('nbReturn');S.removeItem('nbGo');
    const ret=back&&key(back.from)===here?back:null;
    // the browser's own Back button: the last link clicked on this page
    let i=stack.length-1;const own=type==='back_forward'?[...stack].reverse().find(x=>key(x.from)===here):null;
    if(!ret&&went!==here&&type==='navigate')stack=[];
    else{for(i=stack.length-1;i>=0&&stack[i].to!==here;i--);stack=stack.slice(0,i+1)}
    put('nbStack',stack);
    const o=ret||own;if(o&&!/^search\//.test(at)&&!(/^study\/path\//.test(at)&&S.getItem('spLast'))&&!new URLSearchParams(location.search).get('back')){if('scrollRestoration' in history)history.scrollRestoration='manual';restore(o.snap)}
    const e=stack[stack.length-1];if(!e||e.to!==here)return;
    const nav=document.querySelector('nav.crumbs')||document.createElement('nav'); // the homepage (labs) has no such row: only the button at the bottom
    const leave=()=>{put('nbStack',stack.slice(0,-1));put('nbReturn',e);if(/\/search\/$/.test(e.from.split('?')[0]))S.setItem('ssReturn','1')};
    const same=[...nav.querySelectorAll('a')].find(a=>key(a.href)===key(e.from)&&(key(e.from)!==home||new URL(a.href).hash===new URL(e.from,location.href).hash));
    let a=same;
    if(!same||same!==nav.querySelector('a')){if(!same){a=document.createElement('a');a.href=e.from}a.textContent='⬅️ '+e.name;nav.prepend(a);
      // one arrow is enough: the other links on top keep their emoji and name
      nav.querySelectorAll('a').forEach(x=>{if(x!==a&&/^⬅️ /.test(x.textContent))x.textContent=x.textContent.replace(/^⬅️ /,'')})}
    a.dataset.nb='1';a.href=e.from;
    a.addEventListener('click',leave);
    // the same button at the bottom right while the one on top is out of view
    const html='<a class="ss-back" data-nb="1" href="'+a.href.replace(/"/g,'&quot;')+'">'+a.textContent+'</a>';
    if(!document.querySelector('.ss-back'))window.navBackBtn=html;
    document.addEventListener('click',x=>{const b=x.target.closest('.ss-back[data-nb]');if(b)leave()});
    if('IntersectionObserver' in window&&!document.querySelector('.ss-back')){const p=document.createElement('a');p.className='nb-pill ss-back';p.dataset.nb='1';p.href=a.href;p.textContent=a.textContent;p.hidden=true;document.body.appendChild(p);
      let up=true;const upd=()=>{p.hidden=up||!!document.querySelector('.ss-bar')};
      if(a.isConnected)new IntersectionObserver(v=>{up=v[v.length-1].isIntersecting;upd()}).observe(a);else{up=false;upd()}
      new MutationObserver(upd).observe(document.body,{childList:true})}};
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>setTimeout(run,70));else setTimeout(run,70);
  addEventListener('pageshow',e=>{if(!e.persisted)return;const o=[...get('nbStack',[])].reverse().find(x=>key(x.from)===here);S.removeItem('nbGo');S.removeItem('nbReturn');put('nbStack',stack);if(o&&!/^search\//.test(at))restore(o.snap)});
})();

/* 🔗 Links to other sites (LinkedIn, MITRE, docs…) open in a new tab, so the site stays open */
(function(){
  const fix=()=>document.querySelectorAll('a[href^="http"]').forEach(a=>{
    try{if(new URL(a.href).origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer'}}catch(e){}});
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',fix);else fix();
  addEventListener('load',fix);
})();
