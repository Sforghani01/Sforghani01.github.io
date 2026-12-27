/* 🧩 Works out what an issue is and builds the step-by-step plan from the troubleshooting playbook.
   Used by the website page (agent/) and by the downloadable agent (agent/app/ui.html).
   Needs playbook-data.js and topics-meta.js. A clue: [what to look for, title, what it means, topic, the step to do first].
   ⚠️ After changing this file or the playbook, run agent/app/build.py so the download has it too. */
(function(){
var CLUES=[
// 🔐 Logins and permissions
[/\b401\b|unauthori[sz]ed|invalid (api )?(key|token)|(token|api key).{0,20}expired/,'🔐 The login isn\'t accepted (401)','The server is reachable, so it isn\'t the network. The key, token or password is missing, wrong or expired, or it\'s in the wrong header.','api','Auth'],
[/\b403\b|forbidden/,'🔐 Not allowed (403)','The login works, but the account is missing a role or scope, or the IP address isn\'t on the allowlist.','api','Auth'],
[/\b429\b|rate.?limit|too many requests/,'🚦 Too many requests (429)','The server is telling you to slow down. Read Retry-After and send fewer requests.','api','Limits'],
[/access ?denied.*(s3|aws|bucket|role|arn)|(aws|s3|bucket|arn).*access ?denied|sts:|assumerole|not authorized to perform/,'🔶 AWS says no','An identity is making the call without the right permission or trust. First find out which identity it really is.','cloud','Who is calling'],
[/aadsts\d*|conditional access|service principal|client secret.*expired/,'🔷 Entra ID (Azure) blocks the sign-in','The AADSTS code in the message names the cause: often an expired secret, missing consent or a Conditional Access policy.','cloud','Who is calling|Secret'],
[/permission_denied|invalid_grant|service account.*(key|google|gcp)|(google|gcp).*service account/,'🟡 Google Cloud says no','The service account is wrong, its key is gone, or it\'s missing a role on that project.','cloud','Who is calling|Key'],
[/saml|\bsso\b|single sign|assertion|\boidc\b|redirect.?uri|\bidp\b|\bokta\b/,'🔑 Single sign-on fails','If it hits everyone, look at the certificate or the settings. If it hits one user, look at their claim or group.','sso','Scope|Cert|Claim'],
[/clock skew|krb_ap_err_skew|time (is )?(off|out of sync|wrong)|clock.*(off|wrong|ahead|behind)/,'⏱️ The clocks don\'t match','Kerberos allows 5 minutes of difference. More than that and every ticket is refused.','kerberos','Time'],
[/kerberos|klist|kinit|\bspn\b|keytab|krb5|kdc\b/,'🎟️ Kerberos doesn\'t give a ticket','Check in this order: time, DNS, SPN, account.','kerberos','Time'],
[/(\bad\b|active directory|domain) (user|account).*linux|linux.*(\bad\b|active directory|domain) (user|account|join)|sssd|realm join/,'🌉 An AD user can\'t log in to Linux','The Linux machine has to be joined to the domain, with the right time and a working lookup of AD users.','ad-bridging','Time|join|Clock'],
[/ldap|bind (account|dn|failed)|data 52e|user lookup|users? (is |are )?not (syncing|found in)/,'📇 The user lookup (LDAP) fails','Usually the bind account (locked, expired, wrong password) or the LDAPS certificate.','ldap','bind|Port'],
[/account.{0,15}lock|lock(ed)? out|lockout|\b4740\b|\b4625\b/,'🔒 The account keeps locking','Something still uses the old password: a service, a scheduled task, a mapped drive or a phone.','windows','Account|Log'],
[/rotat(e|ion|ing)|password vault|\bpam\b/,'🔐 The password rotation fails','Check that the tool can reach the machine, then that its account is allowed to change the password.','pam-rotation','Reach|Port|Scope'],
// 📜 Certificates, before the plain network clues
[/cert(ificate)?.{0,25}expir|expir.{0,15}cert|err_cert_date/,'⏰ The certificate has expired','Nothing else is wrong yet. Renew the certificate and install it on the server.','tls','Expiry'],
[/name.?mismatch|common_name_invalid|(cert|ssl|tls).*(wrong|different) name|doesn.?t match.*(cert|host)/,'📛 The certificate is for another name','The name you typed isn\'t in the certificate\'s SAN list.','tls','CN vs SAN'],
[/self.?signed|untrusted|unable to get (local )?issuer|authority_invalid|not trusted/,'🔗 The certificate isn\'t trusted','It comes from an internal CA, an intermediate is missing, or a proxy is re-signing the traffic.','tls','Issuer|chain'],
[/\bssl\b|\btls\b|certificate|handshake|not (secure|private)/,'📜 The secure connection fails','The port is open, but the certificate or the handshake has a problem.','tls','chain|Reproduce'],
// 🧭 Names
[/(can.?t|cannot|could ?n.?t|could not|not) (be )?(resolve|find.{0,12}(host|server.{0,6}(ip|name)))|nxdomain|name.?not.?resolved|getaddrinfo|unknown host|by ip but not by name|not by name/,'🧭 The name doesn\'t turn into an IP address','This is DNS. Until the name resolves, nothing after it can work.','dns','Forward lookup'],
[/\bdns\b|nslookup|cname|a record|wrong ip/,'🧭 DNS gives a wrong or missing answer','Look at what the name resolves to, which server answered, and whether an old answer is cached.','dns','Forward lookup'],
// 🐳 Containers
[/imagepullbackoff|errimagepull/,'🐳 The image can\'t be pulled','The image name or tag is wrong, or the registry login is missing.','containers','Image'],
[/crashloopbackoff|oomkilled|(pod|container).{0,20}(crash|restart)/,'🐳 The container starts and dies','Read the logs of the last run. The cause is usually the config, a missing secret or the memory limit.','containers','Crash|Logs|Resources'],
[/\bpods?\b|kubernetes|\bk8s\b|kubectl|docker|container/,'☸️ A container or pod has a problem','Its status tells you which stage broke: image, config, resources, network or access.','containers','Status|Scope'],
// 🤖 AI, ⚙️ SOAR, 🧾 JSON, 🏢 ERP
[/\bmcp\b|too many tokens|out of context|\bllm\b|ai (agent|app|model|assistant)|\bagent\b.{0,30}(tool|model|token|prompt)|prompt injection|hallucinat|context window/,'🤖 The AI agent or app misbehaves','Check in this order: can it reach the model, is the login right, do the tools work, is there too much context, is a guard blocking it.','ai','Symptom'],
[/\bsoar\b|playbook run|workflow.{0,30}(fail|stuck|not (run|start|trigger)|did ?n.?t (run|start|trigger)|wrong)|webhook/,'⚙️ The workflow doesn\'t do what it should','The run log tells you which: a failed step, a wrong branch, or no run at all.','soar','Log|Run|Trigger'],
[/\bjson\b|unexpected token|parse error|parsing error|malformed|invalid payload/,'🧾 The JSON is broken','Validate it first: a missing quote or comma, a wrong type or a wrong path.','json','Validate|Syntax'],
[/\berp\b|\bsap\b|netsuite|dynamics 365|invoice|purchase order|payment run/,'🏢 The ERP blocks someone or something','Check who it hits, then their role, then the payment or export itself.','erp','Scope|Role'],
// 🚪 Ports and services
[/permission denied \(publickey|publickey|authorized_keys|host key/,'🐧 SSH refuses the key','The machine and SSH are fine. The key, its permissions or the user name is wrong.','linux','key|Key'],
[/winrm|\brdp\b|remote desktop|enter-pssession|\bmstsc\b/,'🪟 The remote connection to Windows fails','Check the port first (3389 for Remote Desktop, 5985 for WinRM), then the service, then the account.','windows','Port|WinRM|Reach'],
[/\bssh\b|\bsftp\b|sudo/,'🐧 The Linux login fails','Check in this order: reach it, SSH running, account OK, keys right, logs.','linux','Network'],
[/\bplc\b|\bscada\b|\bhmi\b|modbus|purdue|\biot\b|\bot (network|device)|vlan/,'🏭 A plant or IoT device can\'t be reached','Work up from the cable: link, VLAN, IP, route, firewall, port.','ot-network','Link|VLAN'],
// 🌍 Websites
[/old version|not updat|still shows|\bcached?\b|stale/,'🗄️ The page shows an old version','A cache is holding the old file: the browser, a CDN or the ?v= number on the script.','website','Cache'],
[/\b50[0234]\b|bad gateway|service unavailable|internal server error|gateway time/,'🖥️ The server has a problem (5xx)','Your request got through. The fault is on the server\'s side, so its logs have the answer.','website','Status'],
[/\b404\b|page not found/,'📍 The page or path doesn\'t exist (404)','The server is fine. The address is wrong, or the file moved.','website','Status'],
[/blank page|white screen|broken layout|looks wrong|\bcors\b|console error/,'🧰 The page loads but breaks','Open the browser\'s DevTools: a red line in Console or Network names the file that fails.','website','DevTools'],
[/web ?site|web ?page|browser|site (is )?(down|slow)/,'🌍 The website doesn\'t work as it should','Try a private window first. If it works there, it\'s the cache or an extension.','website','Reproduce'],
// 📶 Plain network, last because many issues also say "can't connect"
[/connection refused|refused to connect|actively refused/,'🚪 The machine is up, but the port is closed','Something answered "no". The service is stopped or listens on another port.','ot-network','Port|Firewall'],
[/timed? ?out|no response|unreachable|can.?t (reach|ping|connect)|cannot (reach|ping|connect)|packet loss|dropping|drops|slow network|no internet|\bvpn\b|firewall/,'📶 The machine can\'t be reached','No answer at all means a firewall, a wrong network or VPN, or a machine that is off.','ot-network','IP|Route|Firewall']
];
// 🔤 Plain words for a topic, when no clue fits
var WORDS={kerberos:'ticket domain controller tgt ntlm',dns:'domain resolve name record',linux:'linux ubuntu redhat centos rhel root bash systemd',windows:'windows server gpo powershell event service pc login',
'pam-rotation':'rotation vault privileged',"ad-bridging":'bridging join',ldap:'ldap directory lookup sync',cloud:'cloud aws azure gcp google s3 iam ec2 bucket entra',tls:'cert https padlock',sso:'mfa login sign saml',
api:'api rest endpoint token integration script postman curl request webhook',soar:'automation workflow playbook',containers:'container image cluster',json:'payload field',erp:'finance vendor export',website:'site page url browser load html css',
'ot-network':'network ip switch router wifi cable device ping factory sensor camera printer',ai:'ai agent claude chatgpt copilot prompt model'};
var plain=function(t){return String(t).toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g,' ')};

/* text -> {clues:[{title,why,topic,step}], topics:[slug, best first]}. Both are empty when nothing fits. */
window.diagnose=function(text){
 var t=plain(text),score={},clues=[];
 var add=function(s,n){score[s]=(score[s]||0)+n};
 CLUES.forEach(function(c,i){if(!c[0].test(t))return;
  // a broad clue adds nothing once a closer one named the same topic
  if(!clues.some(function(x){return x.topic===c[3]}))clues.push({title:c[1],why:c[2],topic:c[3],step:c[4],n:10-i/100});
 });
 clues.forEach(function(c){add(c.topic,c.n)});
 var words=t.match(/[a-z0-9]+/g)||[];
 for(var s in WORDS){var ws=WORDS[s].split(' ');words.forEach(function(w){if(ws.indexOf(w)>-1||(w.length>4&&ws.indexOf(w.replace(/s$/,''))>-1))add(s,1)})}
 // the kind of system beats the plain symptom: "can't connect with SSH" is Linux, not the network in general
 if(clues.length>1&&score['ot-network'])score['ot-network']-=5;
 var topics=Object.keys(score).filter(function(s){return score[s]>0}).sort(function(a,b){return score[b]-score[a]});
 clues.sort(function(a,b){return topics.indexOf(a.topic)-topics.indexOf(b.topic)});
 return {clues:clues,topics:topics};
};

var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var at=function(slug){for(var i=1;i<window.TOPIC_META.length;i++)if(window.TOPIC_META[i].slug===slug)return i;return 0};
window.topicTitle=function(slug){return window.PLAYBOOK[at(slug)].t};

/* The steps of a topic as [{name, rows:[[stage, do, tool]]}]; topics with § headers (cloud, AI) have several groups */
var groups=function(f){var out=[];f.steps.forEach(function(r){if(r[0]==='§'){out.push({name:r[1],rows:[]});return}if(!out.length)out.push({name:'',rows:[]});out[out.length-1].rows.push(r)});return out};
var closest=function(gs,text){ // the group that shares the most words with the issue
 var w=(plain(text).match(/[a-z0-9]{2,}/g)||[]).filter(function(x){return !/^(the|and|for|not|can|with|when|from|this|that|have|has|are|was|you|but|get|got|its|it|is|to|in|on|of|my|an|we|agent|ai)$/.test(x)});
 var best=0,top=0;gs.forEach(function(g,i){var name=plain(g.name),s=plain(JSON.stringify(g.rows)),n=w.reduce(function(a,x){var re=new RegExp('\\b'+x);return a+(re.test(name)?4:0)+(re.test(s)?1:0)},0);
  if(/aws/.test(name)&&/\b(s3|ec2|arn|sts|assumerole|bucket|iam)\b/.test(plain(text)))n+=5;if(/azure/.test(name)&&/aadsts|entra|conditional access|service principal/.test(plain(text)))n+=5;if(/google/.test(name)&&/\bgcp\b|permission_denied|invalid_grant/.test(plain(text)))n+=5;
  if(n>top){top=n;best=i}});return best};

/* 🪟🐧🍎 The issue names one system: its commands come first, then the ones for every system, then the others */
var SYS=[['🐧','Linux',/linux|ubuntu|debian|red ?hat|\brhel\b|centos|fedora/],['🪟','Windows',/windows|powershell/],['🍎','Mac',/\bmac(os|book)?\b(?! ?addr)/]];
var system=function(text){var t=plain(text),hit=SYS.filter(function(s){return s[2].test(t)});return hit.length===1?hit[0]:null};
window.issueSystem=system;window.orderCmd=function(cell,sys){return order(cell,sys)};
/* The words that carry meaning, with the same word for the same thing: flush = clear, certificate = cert */
var STOP=/^(a|an|and|are|as|at|be|but|by|can|cannot|cant|could|did|do|does|doesnt|dont|for|from|get|gets|give|gives|got|has|have|how|i|if|in|is|isnt|it|its|just|me|my|need|no|not|of|off|on|one|or|our|out|please|see|show|so|some|tell|that|the|their|them|then|there|this|to|up|us|use|using|want|was|we|what|when|where|which|who|why|will|with|wont|would|you|your|command|commands|cmd|linux|ubuntu|debian|redhat|rhel|centos|fedora|windows|powershell|mac|macos|macbook|run|running|way|exact|specific|someone|something|all|now|too)$/;
var SAME={flush:'clear',flushes:'clear',empty:'clear',purge:'clear',clean:'clear',delete:'remove',certificate:'cert',certificates:'cert',certs:'cert',address:'ip',addresses:'ip',expiry:'expire',expiration:'expire',expired:'expire',expires:'expire',expiring:'expire',valid:'expire',dir:'folder',directory:'folder',directories:'folder',lookups:'lookup',resolve:'lookup',nslookup:'lookup',dig:'lookup',mail:'email',ssl:'tls',https:'tls',reachable:'reach',view:'show',display:'show',displays:'show',shows:'show',lists:'list',tests:'test',checks:'check',boot:'reboot',ram:'memory',webpage:'website',storage:'disk',latest:'last',newest:'last',clock:'time',ntp:'time',skew:'time',follow:'live',stream:'live',watch:'live',tail:'live',logon:'login',signin:'login',lockout:'lock',doors:'port',door:'port',kill:'stop',end:'stop',operating:'os'};
window.issueWords=function(text,keep){var seen={},t=plain(text).replace(/look(s|ing)? up/g,'lookup').replace(/'/g,'').replace(/\btrace ?route|\btracert\b|\bnetwork path\b/g,'traceroute').replace(/\b(what|which) ports? (is|are) (open|in use|used)|\b(open|used) ports\b|\bports (are )?(open|in use)/g,'listening port').replace(/\bwho ?am ?i\b|\bwho i am\b/g,'whoami').replace(/\b(log|sign)(s|ged|ging|ing)?[ -](in|on)s?\b/g,'login');
 (t.match(/[a-z0-9]+/g)||[]).forEach(function(w){if(STOP.test(w)||(w.length<2&&!/\d/.test(w)))return;
  if(w==='nslookup'||w==='dig')seen.dns=1;if(keep)seen[w]=1;
  w=SAME[w]||w;if(w.length>4)w=w.replace(/(ies)$/,'y').replace(/([^s])s$/,'$1').replace(/(ing|ed)$/,'');seen[SAME[w]||w]=1});
 return Object.keys(seen)};
/* The step of a list that fits the words best, or -1: used when a topic was picked without a clue */
var fits=function(rows,text){var q=window.issueWords(text),best=0,at=-1;
 var sets=rows.map(function(r){return [window.issueWords(r[0]),window.issueWords(r[1]+' '+r[2])]});
 sets.forEach(function(s,i){var n=q.reduce(function(a,x){var many=sets.filter(function(o){return o[0].indexOf(x)>-1||o[1].indexOf(x)>-1}).length;return a+(s[0].indexOf(x)>-1?3/many:s[1].indexOf(x)>-1?1/many:0)},0);if(n>best+.001){best=n;at=i}});
 return at};
var order=function(cell,sys){if(!sys)return cell;
 var rank=function(p){var marks=SYS.filter(function(s){return p.indexOf(s[0])>-1});return !marks.length?1:marks.indexOf(sys)<0?2:marks.length>1?1:0};
 return cell.split(' · ').map(function(p,i){return [rank(p),i,p]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).map(function(x){return x[2]}).join(' · ')};

/* 🧭 The plan, laid out like the Study Path. o: {slug, step (regex text), text (the issue), root (path to the site), ext (open links in a new tab)} */
window.planHTML=function(o){
 var i=at(o.slug),f=window.PLAYBOOK[i],m=window.TOPIC_META[i],gs=groups(f),pick=gs.length>1?closest(gs,o.text||''):0,sys=system(o.text||'');
 var tab=o.ext?' target="_blank" rel="noopener"':'';
 var first=-1;if(o.step){var parts=o.step.split('|');for(var p=0;p<parts.length&&first<0;p++){var re=new RegExp(parts[p],'i');gs[pick].rows.forEach(function(r,j){if(first<0&&re.test(r[0]))first=j})}}
 if(first<0&&i&&o.text)first=fits(gs[pick].rows,o.text);
 var row=function(r,n,hot){return '<div class="item'+(hot?' match':'')+'"><input type="checkbox" aria-label="Done"><div><div class="stp"><span class="num">'+n+'</span> '+esc(r[0])+(hot?' <span class="hot">👉 Start here</span>':'')+'</div><div class="what">'+esc(r[1])+'</div>'+(r[2]?'<div class="tool">'+window.cmdCell(order(r[2],sys),true)+'</div>':'')+'</div></div>'};
 var html=gs.map(function(g,k){return '<details class="stage"'+(k===pick?' open':'')+'><summary><span>'+(g.name?esc(g.name):'🛠️ Step by step')+'</span><span class="cnt">0 / '+g.rows.length+'</span></summary><div class="items">'+g.rows.map(function(r,j){return row(r,j+1,k===pick&&j===first)}).join('')+'</div></details>'}).join('');
 var url=i?'study/troubleshooting/topic.html?t='+o.slug:'study/troubleshooting/';
 var links=[[url,'🛠️ Full '+(i?'topic':'master flow')]];
 ((m&&m.related)||[]).forEach(function(g){if(/Analog|Cheat/.test(g[0]))g[1].slice(0,2).forEach(function(l){links.push([l[0].replace(/^(\.\.\/)+/,''),l[1]])})});
 return '<h2>🛠️ The steps: '+esc(f.t)+'</h2><div class="flow">🧠 '+esc(f.hook)+'</div>'+(sys&&html.indexOf(sys[0])>-1?'<div class="sys">'+sys[0]+' You named '+sys[1]+', so its commands come first.</div>':'')+html+'<div class="pills"><b>🔗 Learn more:</b> '+links.map(function(l){return '<a href="'+o.root+l[0]+'"'+tab+'>'+esc(l[1])+' ➡️</a>'}).join(' ')+'</div>';
};
document.addEventListener('change',function(e){var c=e.target;if(!c.matches||!c.matches('.item input[type=checkbox]'))return;
 c.closest('.item').classList.toggle('done',c.checked);var d=c.closest('details');if(d)d.querySelector('.cnt').textContent=d.querySelectorAll('input:checked').length+' / '+d.querySelectorAll('input[type=checkbox]').length});
})();
