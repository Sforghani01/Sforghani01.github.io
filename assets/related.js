/* 🔗 The one Related box, for pages that build it from data. Same look as the boxes written in the cheat sheets and analogies. */
window.relatedBox=function(groups){
 if(!groups||!groups.length)return '';
 var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
 return '<div class="related-links" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;border:1px solid rgba(127,178,229,.45);border-radius:12px;padding:10px 14px;margin:0 0 18px;background:rgba(127,178,229,.08)"><span style="font-weight:700;font-size:17px">🔗 Related:</span>'+groups.map(function(g){
  return '<span style="font-weight:700">'+esc(g[0])+'</span>'+g[1].map(function(l){return '<a href="'+esc(l[0])+'" style="display:inline-block;font-weight:700;font-size:16px;padding:5px 13px;border:2px solid currentColor;border-radius:99px;text-decoration:none">'+esc(l[1])+' ➡️</a>'}).join('');
 }).join('<span style="opacity:.5">·</span>')+'</div>';
};
