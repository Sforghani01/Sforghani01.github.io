/* 🎯 Exact answer: a specific question ("DNS lookup in Linux") gets the command, port, code or meaning itself, from the site's own pages.
   Needs playbook-data.js (isCommand), topics-meta.js and diagnose.js (issueSystem, issueWords). The cheat sheet commands come from assets/search-index.js.
   No good match: it returns nothing, so the page never guesses. */
(function(){
// The question asks for something to run, it isn't only a symptom
var ASKS=/\b(how|commands?|cmd|give|show|list|check|clear|flush|empty|test|find|see|view|restart|start|stop|open|renew|get|look ?ups?|trace|traceroute|ping|verify|read|count|create|add|change|set|reset|join|which|what|where|who|kill|copy|search|scan|monitor|watch|follow|decode|validate|query|update|apply|force|export|capture|install|group|sort|filter|run|call|loop|split|connect|log|save|use|write|print|download|encrypt|decrypt|scale|deploy|commit|push|pull|mount|enable|disable|lock|unlock|convert|parse|simulate|assume|describe)\b/;
// Words of a problem, not of a question: then only a very good match counts
var SICK=/\b(fail|fails|failed|failing|error|cant|can't|cannot|not|no|isn't|isnt|doesn't|doesnt|didn't|didnt|won't|wont|denied|slow|down|broken|keeps?|never|wrong|stuck|missing|refused|crash\w*|times? out|timed out|unreachable|drops?)\b/;
var OS=['🪟','🐧','🍎'],HOME={'cheatsheets/linux/':['🐧'],'cheatsheets/windows/':['🪟']},rows=null,facts=null,old=[],df={};
var WIN=/^(ipconfig|tracert|w32tm|setspn|nltest|quser|eventvwr|services\.msc|certlm|certmgr|gpupdate|gpresult|netsh|sfc|dism|chkdsk|tasklist|taskkill|sc |net |dsregcmd|repadmin|dcdiag|[A-Z][A-Za-z]+-[A-Z])/,NIX=/^(sudo|systemctl|journalctl|ss|ip|nc|traceroute|getent|resolvectl|chronyc|timedatectl|df|du|grep|tail|ls|chmod|chown|lsof|dig|cat|kinit|realm|passwd|id)\b/;
var marksIn=function(t){return OS.filter(function(k){return t.indexOf(k)>-1})};
var bare=function(c){return c.replace(/^[^\w'"$./~{[(-]+/,'').replace(/\s*\([^()]*\p{Extended_Pictographic}[^()]*\)\s*$/u,'').trim()};
// A command, or a line of code from a sheet that is made of them. Not an error, a status code or a plain note
var CODE=/^(cd|cp|mv|rm|nano|vim|find|su|last|lastlog|dmesg|ssh-keygen|ssh-copy-id|scp|dnf|apt|rsync|sort|uniq|wc|head|awk|sed|cut|tr|xargs|echo|export|source|sc|gpupdate|gpresult|icacls|systeminfo|hostname|dsregcmd|git|pip|python3?|import|def|for|if|try|foreach|print|r\.|r =|json\.|snmpwalk|mosquitto_sub|modbus\.|env|namei|dscacheutil|crontab|tar|zip|unzip|mkdir|touch|useradd|usermod|userdel|groups|SELECT|Ctrl\+\w+|Cmd\+\w+|F12|with|group_by|psql|sqlcmd)(?![\w-])|^[\w-]+\.msc\b|^\$|^\.\w|^\{\{|^map\(|^\[\.|^#!/;
var isCmd=function(c,u){return window.isCommand(c)||(!/^'/.test(c)&&/^cheatsheets\//.test(u)&&CODE.test(bare(c)))};
function add(cmds,what,when,sheet,u){
 var list=cmds.split(' · '),says=what.replace(/^[🪟🐧🍎\s\/]+/u,'').split(' · '),lead=(what.match(/^[🪟🐧🍎\s\/]+/u)||[''])[0],each=lead.split('/');
 list.forEach(function(raw,i){var c=bare(raw);if(!c||!isCmd(raw,u)||/<<|EOF/.test(c))return;
  var m=marksIn(raw);if(!m.length&&lead)m=marksIn(each.length===list.length?each[i]:lead);
  if(!m.length)m=HOME[u]||(WIN.test(c)?['🪟']:NIX.test(c)?['🐧']:[]);
  var w={},main=null,put=function(t,v){window.issueWords(t,true).forEach(function(x){w[x]=Math.max(w[x]||0,v)})};
  var say=says.length===list.length?says[i]:says.join(' · ');
  put(sheet,.6);put(when,1);put(say.replace(/\([^()]*\)/g,''),2);put(c,2);
  rows.push({c:c+(m.length&&!HOME[u]?' ('+m.join(' + ')+')':''),bare:c,what:say.charAt(0).toUpperCase()+say.slice(1),sheet:sheet,u:u,w:w,m:m,say:window.issueWords(say.replace(/\([^()]*\)/g,''))})})}
// 📖 Terms, ports, status codes and error messages: {t: title, what, fix, sheet, u, w: words of the title, err}
function fact(e,i,all){
 if(/^cheatsheets\/owasp/.test(e.u)){if(/^A\d\d /.test(e.t)&&/^A\d\d /.test(e.d)){old.push({t:e.t,what:'In the newest list: '+e.d.split(' · ')[0],fix:e.k||'',sheet:e.d.split(' · ')[1],u:e.u});return}   // the 2021 to 2025 list, not a meaning
  if(/^A\d\d$/.test(e.t)){var named=all.map(function(x){return x.u===e.u&&x.d.split(' · ')[0]}).filter(function(x){return x&&x.indexOf(e.t+' ')===0})[0];if(named)e=Object.assign({},e,{t:named})}}
 var err=0,p=e.d.split(' · '),n=p.findIndex(function(x){return /Cheat Sheet$/.test(x)});if(n<0||!/^cheatsheets\//.test(e.u))return;
 if(e.s==='⌨️ Commands'){if(e.t.split(' · ').some(function(c){return isCmd(c,e.u)}))return;err=1}
 else if(e.s!=='🧩 Basics and terms'||/^(§|🎯 Scope|🔄 What changed|💬|✅ Verify|🛠️ Fix|🔁 Reproduce|🧠 Still|🗣️)/u.test(e.t))return;
 var fix=(e.k||'').replace(/^\d+ /,'').replace(/\s*🛠️ (?!Errors|Troubleshooting)\S.*$/u,'').trim(),sec=/^(🛠️ (Errors|Troubleshooting)|📟 Status codes|🔐 Auth|📨 HTTP)\s*/u;
 if(err)fix=sec.test(fix)?fix.replace(sec,''):'';
 facts.push({t:e.t,what:p.slice(0,n).join(' · '),fix:fix,sheet:p[n],u:e.u,err:err||/error|refused|denied|fails?\b|expired|timed? ?out|NXDOMAIN|SERVFAIL|BackOff|\b[45]\d\d\b/i.test(e.t),w:window.issueWords(e.t.replace(/\(Layer[^)]*\)/,'')),p:parts(e.t),x:window.issueWords((e.d+' '+(e.k||'')+' '+e.t).replace(/([a-z])([A-Z])/g,'$1 $2'))})}
function basic(t,u){t.basics.forEach(function(b){if(b[0][0]!=='§')facts.push({t:b[0],what:b[1],fix:b[2]||'',sheet:t.t,u:u,err:false,w:window.issueWords(b[0]),p:parts(b[0]),x:window.issueWords(b[1]+' '+t.t)})})}
// The parts of a title ("Zigbee · Z-Wave"), each without what stands in brackets
var parts=function(t){return t.replace(/\([^)]*\)/g,'').split(/ · | \/ /).map(function(x){return window.issueWords(x)}).filter(function(x){return x.length})};
var card=function(f,t,what){var a=what||f.what,b=f.fix;if((a.match(/ → /g)||[]).length>1&&b&&!/→/.test(b)&&/mitre/.test(f.u)){a=b;b=''}
 return {t:t||f.t,what:a,fix:b.replace(/^((?:TCP|UDP)(?: \/ UDP)?) \d (?=\S)/,'$1 · ').replace(/\s·\s*$/,''),sheet:f.sheet,u:f.u}};
var low=function(x){return ' '+x.toLowerCase().replace(/[^a-z0-9_]+/g,' ').replace(/ is denied/g,' denied').trim()+' '};
var near=function(f,q){return q.filter(function(x){return f.x.indexOf(x)>-1||f.w.indexOf(x)>-1}).length};
var osOf=function(f,sys){return !sys||!HOME[f.u]||HOME[f.u][0]===sys[0]};
/* A port number, or the port of a service */
function port(t,q){
 if(!/\bports?\b/.test(t)||SICK.test(t)||/\b(open|opened|test|check|reach|block|blocked|listen|listening|connect|closed|in use|kill)\b/.test(t))return null;
 var list=facts.filter(function(f){return f.u==='cheatsheets/osi/'&&/^\d/.test(f.t)}),n=t.match(/\b\d{2,5}\b/);
 if(n)return list.filter(function(f){return f.t.split(/[^\d]+/).indexOf(n[0])>-1}).map(function(f){return card(f,'Port '+f.t)});
 var want=low(t).trim().split(' ').filter(function(x){return !/^(what|which|ports?|is|are|does|do|the|a|for|of|use|uses|used|number|default|run|on|by)$/.test(x)}).join(' ').replace('remote desktop','rdp').replace('sql','sql server').replace('sql server server','sql server').replace(/secure ldap|ldap over ssl/,'ldaps').replace('active directory','kerberos');
 if(!want)return null;
 var a=list.filter(function(f){return low(f.what).indexOf(' '+want+' ')>-1}).slice(0,3).map(function(f){return card(f,'Port '+f.t)});if(a.length)return a;
 return facts.filter(function(f){return /^\d{2,5}\b/.test(f.what)&&!/^\d/.test(f.t)&&low(f.t).indexOf(' '+want+' ')>-1}).slice(0,1).map(function(f){return card(f,f.t,'Port '+f.what)})}
/* A code or an error message that is in the text */
function error(t,q,sys){
 var T=low(t),hits=[];
 facts.forEach(function(f){if(!f.err||!osOf(f,sys))return;f.t.split(/ · | \/ /).forEach(function(part,i,all){
  var inside=(part.match(/\(([A-Za-z]+)\)/)||[])[1]||'',name=inside&&T.indexOf(low(inside))>-1?inside:part.replace(/\(.*?\)/g,' '),x=low(name.replace(/([a-z])([A-Z])/g,T.indexOf(low(name))>-1?'$1$2':'$1 $2')),y=x.trim(),ws=window.issueWords(y),num=(part.match(/\b(\d{3,5}|AADSTS\d+)\b/i)||[])[0],full=y.length>5&&T.indexOf(x)>-1&&(/ /.test(y)||/_|\d|[a-z][A-Z]|[A-Z]{6}/.test(name)||y.length>11)||(ws.length>2&&SICK.test(t)&&ws.every(function(x){return q.indexOf(x)>-1}));
  if(!full&&!(num&&T.indexOf(low(num))>-1&&!/\bport\b/.test(t)))return;
  var says=f.what.split(' · '),one=f.what.match(new RegExp((num||'zz')+'\\s*=\\s*([^\\p{Extended_Pictographic}]+)','u'));
  hits.push({f:f,t:/^Events /.test(f.t)?'Event ID '+num:part.trim(),what:one&&all.length>1?one[1].trim():says.length===all.length?says[i]:f.what,s:(full?y.length:4)+near(f,q)*6+(sys&&HOME[f.u]?12:0)})})});
 hits.sort(function(a,b){return b.s-a.s});
 return hits.length?[card(hits[0].f,hits[0].t,hits[0].what)]:null}
/* What a term means, or how two of them differ */
var DEF=/^(what|whats|what's|who|define|explain|describe|tell me about)\b|\b(mean|means|meaning|stands? for|definition|difference|vs|versus)\b/;
function term(t,q,sys){
 var def=DEF.test(t),two=/\b(difference|vs|versus)\b/.test(t),lit=low(t.replace(/^.*difference between|^what('?s| is)( the)?/,'').replace(/ (and|versus) /,' vs '));
 if(two){var v=facts.filter(function(f){return low(f.t.replace(/\([^)]*\)/g,'')).indexOf(lit)>-1})[0];if(v)return [card(v)]}
 if(/\ba records?\b/.test(t)&&def){var A=facts.filter(function(f){return /dns/.test(f.u)&&low(f.t)===' a '})[0];if(A)return [card(A,'🅰️ A record')]}
 var code=(t.match(/\ba(0\d|10)\b/)||[])[0];if(code){var o=facts.concat(old).filter(function(f){return low(f.t).indexOf(' '+code+' ')===0})[0];if(o)return [card(o)]}
 var k=window.issueWords(!def?t:t.replace(/\b(mean|means|meaning|stands?|definition|define|explain|describe|difference|differences|between|vs|versus|about|term|word|does|whats)\b/g,' '));
 if(!k.length||/\bdig\b/.test(t)||/^what('?s| is| are) (my|wrong|the (best|issue|problem))\b/.test(t)||(!def&&(k.length>3||ASKS.test(t)||SICK.test(t))))return null;
 var find=function(k,min){var hits=facts.filter(function(f){return osOf(f,sys)&&!/^Exited/.test(f.what)&&!(def&&/^'/.test(f.t))&&k.some(function(x){return f.w.indexOf(x)>-1})&&k.every(function(x){return f.w.indexOf(x)>-1||!two&&window.issueWords(f.sheet).indexOf(x)>-1})})
   .map(function(f){return {f:f,s:Math.max.apply(0,f.p.map(function(p){return k.filter(function(x){return p.indexOf(x)>-1}).length/p.length}).concat(k.length>1&&!f.p.length?0:.35))-(/ · /.test(f.what)?.1:0)+(/\([A-Z0-9][^)]{5,}\)/.test(f.t)?.3:0)+(f.what.length>25?.1:0)-(/\?/.test(f.what)?.3:0)}}).sort(function(a,b){return b.s-a.s});
  return hits.length&&hits[0].s>=min?hits[0].f:null};
 var f=find(k,def?.4:.6);if(f)return [card(f)];
 if(two&&k.length===2){var a=find([k[0]],.6),b=find([k[1]],.6);if(a&&b)return [card(a),card(b)]}
 // not a title of its own: the row that names it, word for word
 var say=low(t.replace(DEF,' ').replace(/\b(is|are|does|do|a|an|the|what|mean|means|of|in)\b/g,' ')).trim();if(say.length<4)return null;
 f=facts.filter(function(f){return osOf(f,sys)&&low(f.what).indexOf(' '+say+' ')>-1&&(def||/ /.test(say))})[0];return f?[card(f)]:null}
function build(index){rows=[];facts=[];
 index.forEach(function(e){if(e.s!=='⌨️ Commands')return;var p=e.d.split(' · '),n=p.findIndex(function(x){return /Cheat Sheet$/.test(x)});if(n<0)return;
  add(e.t,p.slice(0,n).join(' · '),(e.k||'').split('🛠️')[0],p[n],e.u)});
 index.forEach(fact);
 window.PLAYBOOK.forEach(function(t,i){var s=i&&window.TOPIC_META[i]&&window.TOPIC_META[i].slug;if(s&&t.basics)basic(t,'study/troubleshooting/topic.html?t='+s);if(t.cmds&&(s||!i))t.cmds.forEach(function(r){if(r[0][0]!=='§')add(r[0],r[1],r[2],t.t,s?'study/troubleshooting/topic.html?t='+s:'study/troubleshooting/')})});
 rows.forEach(function(r){for(var x in r.w)df[x]=(df[x]||0)+1})}
// The most common asks, with the command for each system. Every command here is one that the site's pages explain.
var L='cheatsheets/linux/',W='cheatsheets/windows/',D='cheatsheets/dns/',A='cheatsheets/ai/',N='cheatsheets/ot-iot/',DT='study/troubleshooting/topic.html?t=dns';
var PICKS=[
[/^(?!.*(revers|ptr|record|\bmx\b|\btxt\b|\bsrv\b|cname|alias|trace|cache|flush|clear)).*(\bdns\b.*(look ?up|query|check|test|command)|(look ?up|resolve|query|check|test)\b.*\b(dns|host ?name|server name)|name to ip)/,'Turns a name into its IP address',{'🐧':['dig name',D,'nslookup name',D],'🪟':['nslookup name',D,'Resolve-DnsName name',DT],'🍎':['dig name',DT,'nslookup name',D]}],
[/(clear|flush|empty|reset|purge|delete).*\bdns\b|\bdns\b.*(clear|flush|empty|reset|purge)/,'Clears the saved DNS answers',{'🪟':['ipconfig /flushdns',D],'🐧':['resolvectl flush-caches',D],'🍎':['sudo killall -HUP mDNSResponder',D]}],
[/^(?!.*(dns|resolve|name|block|duplicate|scan|ping|server|port|packets|route|lookup|reverse|mac)).*\b(my|show|find|get|what|which|see|check|list|give).*\b(ip|subnet|gateway)( address(es)?| mask)?\b/,"Shows this computer's IP address, mask and gateway",{'🐧':['ip a',N],'🪟':['ipconfig /all',N]}],
[/(which|what|list|show|see|find|check|get|open).*(listening|open) ports?\b(?!.*\d)|(which|what|list|show|see|check) ports?.*(open|listen|in use|used)/,'Shows which ports are listening on this computer',{'🐧':['ss -tulpn',L],'🪟':['netstat -ano',W],'🍎':['lsof -nP -iTCP -sTCP:LISTEN',A]}],
[/\b(is|if|test|check)\b.*\bport\b/,'Tests if you can reach that port on the other machine',{'🐧':['nc -zv server PORT','study/troubleshooting/'],'🪟':['Test-NetConnection server -Port PORT','study/troubleshooting/']}],
[/(disk|drive|storage).*(space|full|usage|free|left)|free space/,'Shows how full each disk is',{'🐧':['df -h',A],'🍎':['df -h',A]}],
[/restart.*(service|daemon)/,'Stops the service and starts it again',{'🐧':['systemctl start | stop | restart sshd',L],'🪟':['Restart-Service name',W],'🍎':['sudo launchctl kickstart -k system/YOUR-LABEL',A]}],
[/(check|show|is|if|see|get).*(service|daemon).*(running|status|up\b)|status of.*service/,'Shows if the service is running',{'🐧':['systemctl status name','study/troubleshooting/'],'🪟':['Get-Service name','study/troubleshooting/']}],
[/^(?!.*(container|docker|\bpods?\b|event|mcp)).*(follow|tail|watch|stream|live).*\blogs?\b|\blogs?\b.*(live|real ?time)/,'Shows new log lines as they are written',{'🐧':['tail -f /var/log/secure','study/troubleshooting/topic.html?t=linux','journalctl -f','study/troubleshooting/'],'🪟':['Get-Content log.txt -Tail 50 -Wait',W]}],
[/trace ?route|\btracert\b|trace.*(route|path|hops)/,'Shows every router hop on the way to the server',{'🐧':['traceroute server','study/troubleshooting/'],'🪟':['tracert server','study/troubleshooting/']}],
[/(time|clock|ntp).*sync|sync.*(time|clock)|(check|show).*(clock|time skew)/,'Shows if the clock is in sync',{'🐧':['timedatectl',L],'🪟':['w32tm /query /status',W]}],
[/(list|show|get|see).*\bpods?\b(?!.*(log|describe|detail))/,'Lists the pods in every namespace',{'':['kubectl get pods -A','cheatsheets/containers/']}],
[/(find|list|show|which|see|get|check).*(locked|lockout)|lockout.*(command|list)|locked.*accounts?.*(powershell|command)/,'Lists the locked accounts in Active Directory',{'🪟':['Search-ADAccount -LockedOut',W]}],
[/(clear|refresh|empty|flush|reload|reset).*(browser|cache|page)/,'Reloads the page and every file, past the saved copy',{'🪟':['Ctrl+F5','cheatsheets/web/'],'🐧':['Ctrl+F5','cheatsheets/web/'],'🍎':['Cmd+Shift+R','cheatsheets/web/']}],
[/\b(run|start|create)\b.*\bcontainer\b/,'Starts a container from an image',{'':['docker run -d -p 8080:80 --name web nginx','cheatsheets/containers/']}],
[/copy.*file.*(server|host|machine|ssh)|\bscp\b/,'Copies a file to another machine over SSH',{'🐧':['scp file user@host:/path',L]}],
[/(force|update|refresh|apply).*(group policy|\bgpos?\b)/,'Applies the group policy settings now',{'🪟':['gpupdate /force',W]}],
[/(list|show|see|get) (all )?(the )?(local )?users\b/,'Lists the local users',{'🐧':['cut -d: -f1 /etc/passwd',L]}],
[/(gcloud|google cloud).*(who ?am ?i|who i am|which account|logged in)/,'Shows which account is active',{'':['gcloud auth list','cheatsheets/cloud/']}],
[/^(?!.*(idp|saml|secret|skip|handshake|thumbprint|this computer|local|store|machine)).*(check|show|see|when|find|get|view).*\b(cert|certificate)s?\b/,'Shows a website\'s certificate: names and dates',{'🐧':['openssl s_client -connect host:443 | openssl x509 -noout -subject -issuer -dates -ext subjectAltName','study/troubleshooting/topic.html?t=tls'],'🪟':['certlm.msc',W]}]];
var SAY={'certlm.msc':"Opens this computer's own certificates, with their end dates"};
function picked(t,sys){if(!ASKS.test(t)&&!/\b(command|powershell|bash|cmd)\b/.test(t))return null;
 for(var i=0;i<PICKS.length;i++){var p=PICKS[i];if(!p[0].test(t))continue;
  var keys=sys?[p[2][sys[0]]?sys[0]:p[2]['']?'':null]:Object.keys(p[2]);if(keys[0]===null)return null;
  var out=[];keys.forEach(function(k){var l=p[2][k];for(var j=0;j<(keys.length>1?2:l.length);j+=2){var r=rows.filter(function(x){return x.bare===l[j]&&x.u===l[j+1]})[0];
   if(r)out.push({c:l[j]+(k?' ('+k+')':''),bare:l[j],what:SAY[l[j]]||p[1],sheet:r.sheet,u:r.u})}});
  out=out.filter(function(x,i){var a=out.findIndex(function(y){return y.bare===x.bare});if(a<i)out[a].c=out[a].c.replace(/\)$/,' + '+x.c.match(/\(([^()]*)\)$/)[1]+')');return a===i});
  return out.length?out:null}
 return null}
window.exactPicks=PICKS;
/* -> [{c: command, bare, what, sheet, u}] or [{t: term, port or error, what, fix, sheet, u}]: one or two for the system that was named, or one per system */
window.exactAnswer=function(text,index){
 if(!rows)build(index);
 var t=text.toLowerCase(),sys=window.issueSystem(text),q=window.issueWords(text),first=t.trim().split(/\s+/)[0];
 if(!q.length)return [];
 var easy=port(t,q);if(easy&&easy.length)return easy;
 if(/^(what|whats|what's|define|explain)\b/.test(t)&&!/\b(my|commands?|open|opened|reach|which|list|show)\b/.test(t)&&(easy=/\b\d{3,5}\b/.test(t)&&error(t,q,sys)||term(t,q,sys)))return easy;
 easy=picked(t,sys)||error(t,q,sys)||term(t,q,sys);if(easy)return easy;
 var asks=ASKS.test(t)&&!SICK.test(t);
 var idf=function(x){return Math.log(1+rows.length/(1+(df[x]||0)))},all=q.reduce(function(a,x){return a+idf(x)},0),typed=t.match(/[a-z0-9-]+/g)||[];
 var hits=rows.map(function(r,i){
  if(sys&&r.m.length&&r.m.indexOf(sys[0])<0)return null;
  var got=0,pts=0,own=0;q.forEach(function(x){if(r.w[x]){if(r.w[x]===2)own+=idf(x);got+=idf(x);pts+=idf(x)*r.w[x]}});
  var head=r.bare.split(' ')[0].toLowerCase(),b=1;
  if(typed.indexOf(head)>-1&&head.length>2)b*=1.3;       // the command's own name was typed
  if(low(t).indexOf(low(r.bare.split(' ').slice(0,2).join(' ')))>-1&&/ /.test(r.bare))b*=1.5;
  if(sys&&r.m.length)b*=1.15;                            // made for the system that was named
  return {r:r,cover:got/all,own:own/all,typed:typed.indexOf(head)>-1,m:sys&&r.m.length,pts:pts*b/(1+Object.keys(r.w).length/50+r.bare.length/250),i:i}
 }).filter(function(h){return h&&h.cover>=(asks?.7:.95)&&h.own>=(SICK.test(t)?.9:.5)&&(!DEF.test(t)||/\bcommand|show|check|list\b/.test(t)||h.typed)}).sort(function(a,b){return b.pts-a.pts||a.i-b.i});
 var best=hits.length?hits[0].cover:0,out=[],seen={};hits.forEach(function(h){var k=h.r.bare.split(' ')[0].toLowerCase();if(out.length<2&&!seen[k]&&h.pts>=hits[0].pts*.88&&(!hits[0].m||h.m)&&h.cover>=best-.001){seen[k]=1;out.push(sys&&h.r.m.length?Object.assign({},h.r,{c:h.r.bare+' ('+sys[0]+')'}):h.r)}});
 // Only a part of what the command does was asked: call it the closest one, not the exact one
 out=out.map(function(x){var n=x.say.filter(function(w){return q.indexOf(w)>-1}).length;return Object.assign({},x,{near:n/Math.max(1,x.say.length)<.4&&(typed.indexOf(x.bare.split(' ')[0].toLowerCase())<0||/^(aws|az|gcloud|kubectl|docker|git|openssl|curl|python3?) /.test(x.bare))})});
 // "How do I retry in SOAR": no command, but a row with that name
 if(!out.length&&asks&&!DEF.test(t))return term('what is '+t.replace(/^\s*(how (do|to|can) ?(i|you)?|show|give me|which|where|when)\b/,' '),q,sys)||[];
 return out};
window.exactRows=function(){return rows};
})();
