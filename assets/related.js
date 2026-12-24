/* 🔗 The one Related box, for pages that build it from data. Same look as the boxes written in the cheat sheets and analogies. */
window.relatedBox=function(groups){
 if(!groups||!groups.length)return '';
 var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
 return '<div class="related-links" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;border:1px solid rgba(127,178,229,.45);border-radius:12px;padding:10px 14px;margin:0 0 18px;background:rgba(127,178,229,.08)"><span style="font-weight:700;font-size:17px">🔗 Related:</span>'+groups.map(function(g){
  return '<span style="font-weight:700">'+esc(g[0])+'</span>'+g[1].map(function(l){return '<a href="'+esc(l[0])+'" style="display:inline-block;font-weight:700;font-size:16px;padding:5px 13px;border:2px solid currentColor;border-radius:99px;text-decoration:none">'+esc(l[1])+' ➡️</a>'}).join('');
 }).join('<span style="opacity:.5">·</span>')+'</div>';
};
/* ↔️ "Same section in the cheat sheet" line on top of a troubleshooting tab. key: basics, steps or commands. */
window.pairLine=function(m,key){
 var l=((m&&m.pairs)||{})[key]||[];
 if(!l.length)return '';
 return '<p class="pair" style="margin:0 0 10px;font-weight:700;font-size:16px">↔️ Same section in the cheat sheet: '+l.map(function(x){
  return '<a href="../../cheatsheets/'+x.c+'/#tab='+encodeURIComponent(x.tab)+'" style="display:inline-block;font-weight:700;padding:4px 12px;border:2px solid currentColor;border-radius:99px;text-decoration:none;margin:3px 0">'+x.label+' › '+x.tab+' ➡️</a>';
 }).join(' · ')+'</p>';
};
/* ↔️ "Same section" lines on a diagram: the cheat sheet tab and the troubleshooting section on the same subject. From `same` in diagrams-data.js; no match, no line. */
window.diagramLines=function(d){
 var s=d.same||{},S={basics:'🧩 Basics',steps:'🛠️ Troubleshooting steps',commands:'⌨️ Troubleshooting commands'};
 var line=function(where,links){return links.length?'<p class="pair" style="margin:0 0 10px;font-weight:700;font-size:16px">↔️ Same section in '+where+': '+links.map(function(x){
  return '<a href="'+x[0]+'" style="display:inline-block;font-weight:700;padding:4px 12px;border:2px solid currentColor;border-radius:99px;text-decoration:none;margin:3px 0">'+x[1]+' ➡️</a>';
 }).join(' · ')+'</p>':''};
 return line('the cheat sheet',(s.cheat||[]).map(function(x){return ['../../cheatsheets/'+x[0]+'/#tab='+encodeURIComponent(x[1]),x[2]+' › '+x[1]]}))+line('troubleshooting',(s.ts||[]).map(function(x){return ['../../study/troubleshooting/topic.html?t='+x[0]+'#'+x[1],x[2]+' › '+S[x[1]]]}));
};
