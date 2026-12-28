/* 🙋 Questions in the chat of the Troubleshooting Helper: "what log?", "where is it?", "what does that mean?", "what is an SPN?"
   Order: the log places below, how to run a command, the step itself, then the site's own pages (answer.js). Nothing found: a web search. No live AI. */
(function(){
/* 📜 Which log, and where. {what: name of the log, ask: the question when it depends on the system, list: [[label, /how people name it/, 'where it is', 'command · command']]}
   Checked on 2026-12-27: Okta (support.okta.com, Getting started with the System Log), Entra (learn.microsoft.com, howto-troubleshoot-sign-in-errors), Google (knowledge.workspace.google.com, user and SAML log events),
   Ping (docs.pingidentity.com, p1_reporting), AWS (docs.aws.amazon.com, CloudTrail event history), Google Cloud (docs.cloud.google.com, logging/docs/audit) */
var LOGS={
idp:{what:'the sign-in log of your identity provider, the system that logs people in',ask:'Which sign-in provider do you use?',list:[
 ['🔵 Okta',/\bokta\b/,'In the Okta Admin Console, open Reports > System Log. Search for the user\'s email and set the time to just before the login. Open the line and read Outcome: it says success or failure, and why.'],
 ['🪟 Microsoft Entra',/\bentra\b|azure|microsoft|office ?365|\bm365\b/,'Go to entra.microsoft.com and open Entra ID > Monitoring & health > Sign-in logs. Filter by the user, and set Status to Failure. Open the line: Failure reason says why. You need at least the Reports Reader role.'],
 ['🔴 Google Workspace',/google|gmail|workspace|g ?suite/,'Go to admin.google.com and open Reporting > Audit and investigation > User log events. Filter by the user. For the login to one app, open SAML log events in the same menu.'],
 ['🟣 Ping',/\bping ?(one|id|identity|federate)?\b/,'In the PingOne admin console, open Monitoring > Audit and search for the user.'],
 ['🏢 AD FS',/\bad ?fs\b/,'On the AD FS server, open Event Viewer > Applications and Services Logs > AD FS > Admin. The newest errors are on top.'],
 ['🤷 Another one',/another|other|else|don'?t know|not sure|no idea/,'Open its admin page and look for System log, Audit log or Sign-in logs, often under Reports or Monitoring. Filter by the user and the time of the login. If you can\'t open the admin page, ask the person who runs the logins.']]},
login:{what:'the login log of the server you log in to',ask:'Which system is that server?',list:[
 ['🪟 Windows',/windows|\bwin\b/,'On that server, open Event Viewer (eventvwr.msc) > Windows Logs > Security. Event 4625 is a failed login, 4624 is a good one. You need admin rights.','Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4625} -MaxEvents 5 | Format-List TimeCreated, Message (🪟)'],
 ['🐧 Linux',/linux|ubuntu|debian|red ?hat|rhel|centos/,'It\'s in the file /var/log/secure on Red Hat, or /var/log/auth.log on Ubuntu. This shows the newest lines.','sudo journalctl -u sshd -n 30 --no-pager (🐧 Red Hat) · sudo journalctl -u ssh -n 30 --no-pager (🐧 Ubuntu)'],
 ['🍎 Mac',/\bmac(os)?\b/,'Open the Console app and search for the name of the program, or run this.','log show --last 10m --predicate \'process == "sshd"\' (🍎)']]},
service:{what:'the log of the program or service that has the problem',ask:'Which system does it run on?',list:[
 ['🪟 Windows',/windows|\bwin\b/,'On that server, open Event Viewer (eventvwr.msc) > Windows Logs > Application. If the service doesn\'t start, look in System, right next to it. Many programs also have a logs folder where they are installed.','Get-WinEvent -FilterHashtable @{LogName=\'System\',\'Application\'; Level=1,2} -MaxEvents 10 | Format-List TimeCreated, ProviderName, Message (🪟)'],
 ['🐧 Linux',/linux|ubuntu|debian|red ?hat|rhel|centos/,'On that server, ask the system for the lines of that service. Some programs also write to a file in /var/log.','sudo journalctl -u SERVICE-NAME -n 50 --no-pager (🐧) · ls /var/log (🐧)'],
 ['☁️ An online app',/online|cloud|saas|web ?app|website/,'You only see what the company shows: open the app\'s admin page and look for Audit log, Activity or Login history. For anything deeper, ask its support and give them the time and the user.']]},
web:{what:'the error log of the web server',ask:'Which web server is it?',list:[
 ['🟩 nginx',/nginx/,'The file is /var/log/nginx/error.log. Who asked for what is next to it, in access.log.','sudo tail -n 50 /var/log/nginx/error.log (🐧)'],
 ['🪶 Apache',/apache|httpd/,'The file is /var/log/apache2/error.log on Ubuntu, or /var/log/httpd/error_log on Red Hat.','sudo tail -n 50 /var/log/apache2/error.log (🐧 Ubuntu) · sudo tail -n 50 /var/log/httpd/error_log (🐧 Red Hat)'],
 ['🪟 IIS',/\biis\b|windows/,'The requests are in C:\\inetpub\\logs\\LogFiles. The errors of the app are in Event Viewer > Windows Logs > Application.','Get-ChildItem C:\\inetpub\\logs\\LogFiles -Recurse | Sort-Object LastWriteTime | Select-Object -Last 3 (🪟)'],
 ['🤷 I don\'t know',/don'?t know|not sure|no idea|another|other|else/,'Look at the line that starts with server: in the answer. It often names the web server.','curl -I https://site.com (🪟 + 🐧 + 🍎)']]},
cloud:{what:'the log of who did what in your cloud account',ask:'Which cloud is it?',list:[
 ['🔶 AWS',/\baws\b|amazon/,'In the AWS console, open CloudTrail > Event history. Pick the right region on top. Filter by Event name, for example ConsoleLogin, and open the line: errorCode says why it was refused.'],
 ['🔷 Azure',/azure|microsoft|entra/,'For a login: entra.microsoft.com, then Entra ID > Monitoring & health > Sign-in logs. For a change to a resource: the Azure portal, then Monitor > Activity log, with Status set to Failed.'],
 ['🔴 Google Cloud',/google|gcp/,'In the Google Cloud console, open Logging > Logs Explorer. Type this in the query box and click Run query: logName:"cloudaudit.googleapis.com"']]},
firewall:{what:'the log of the firewall between you and the server',ask:'Which firewall is it?',list:[
 ['🧱 The company\'s network firewall',/network|company|corporate|team|another|other|don'?t know|not sure/,'It\'s in the firewall\'s own admin page, in a menu like Logs or Monitor, under Traffic. Usually only the network team can open it. Give them your IP, the server\'s IP, the port and the time of your test.'],
 ['🪟 Windows Firewall',/windows|\bwin\b/,'The file is C:\\Windows\\System32\\LogFiles\\Firewall\\pfirewall.log. It stays empty until logging is turned on: wf.msc > Properties > Logging.','Get-NetFirewallProfile | Select-Object Name, LogFileName, LogBlocked (🪟)'],
 ['🐧 Linux firewall',/linux|ufw|firewalld|iptables|nftables/,'Blocked packets show up in the kernel log, if the firewall is set to log them.','sudo journalctl -k -n 50 --no-pager (🐧)']]},
sender:{what:'the delivery log of the tool that sends the event',list:[
 ['📤 The sending tool',/./,'Open the sending tool, not the workflow. Go to its settings, find Webhooks or Notifications, and click your webhook. The list of its last tries is there, often called Deliveries, History or Log, with the answer it got each time.']]},
pods:{what:'what the container wrote before it stopped',list:[
 ['🐳 The container',/./,'You read it with kubectl, not in a file. Put in the name of your pod and its namespace. If you don\'t know them, list them first.','kubectl get pods -A · kubectl logs YOUR-POD -n YOUR-NAMESPACE --previous']]},
runs:{what:'the run history of the workflow',list:[
 ['⚙️ The workflow tool',/./,'Open the workflow and look for Runs, Executions or History. Click the run at the time of the problem, then its first red step: you see what went in and what came out.']]},
pam:{what:'the log of the password vault, or the Security log of the target server',ask:'Which one do you want to open?',list:[
 ['🔐 The password vault (PAM tool)',/vault|\bpam\b|tool/,'Open the vault\'s admin page, find the account, and open its history or activity. The last failed change shows the error.'],
 ['🪟 The target is Windows',/windows|\bwin\b/,'On the target server, open Event Viewer (eventvwr.msc) > Windows Logs > Security. Event 4625 is a failed login.','Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4625} -MaxEvents 5 | Format-List TimeCreated, Message (🪟)'],
 ['🐧 The target is Linux',/linux|ubuntu|debian|red ?hat|rhel|centos/,'It\'s in the file /var/log/secure on Red Hat, or /var/log/auth.log on Ubuntu.','sudo journalctl -u sshd -n 30 --no-pager (🐧 Red Hat) · sudo journalctl -u ssh -n 30 --no-pager (🐧 Ubuntu)']]},
agent:{what:'the log of the AI app and its tools',ask:'Which one do you want to open?',list:[
 ['🟠 Claude Desktop',/claude|desktop/,'Every tool has its own file whose name starts with mcp.','Get-Content "$env:APPDATA\\Claude\\logs\\mcp*.log" -Tail 20 (🪟) · tail -n 20 ~/Library/Logs/Claude/mcp*.log (🍎)'],
 ['🤖 Another app, or my own agent',/another|other|own|agent|else|not sure|don'?t know/,'Look in the app\'s settings for Logs, Traces or History. For your own agent, it\'s what the program prints, or the file that it writes to.']]}};
var TOPIC={sso:'idp',cloud:'cloud',windows:'login',linux:'login','ad-bridging':'login','pam-rotation':'pam',containers:'pods',soar:'runs',website:'web',ai:'agent'};
// The words of the person first, then the words of the step, then the topic
var KIND=[[/firewall/,'firewall'],[/sign.?in log|login log of (okta|entra)|identity provider|\bidp\b/,'idp'],[/delivery log|deliveries|webhook/,'sender'],[/\bpods?\b|container/,'pods'],[/login log|security log|failed logins?/,'login'],[/web server|\bnginx\b|apache|\biis\b/,'web'],[/run history/,'runs'],[/(app|service|server|program)(lication)?('s)?( own)? log|log of the (service|app)|application log|system log|event log|read its (log|error)|its own log/,'service']];
var kindOf=function(t){for(var i=0;i<KIND.length;i++)if(KIND[i][0].test(t))return KIND[i][1];return ''};
window.logKind=function(topic,said,step){var k=kindOf(said),s=kindOf(step);
 if(k==='login'&&/^(windows|linux|ad-bridging)$/.test(topic)===false&&s)k=s;
 return k||(/^(pam-rotation|containers|ai)$/.test(topic)&&s!=='firewall'?TOPIC[topic]:s)||TOPIC[topic]||'service'};
window.LOGS=LOGS;
// Which entry was named, or -1. A list with one entry needs no question
window.logPick=function(kind,t){var l=LOGS[kind].list;return l.length===1?0:l.findIndex(function(x){return x[1].test(t)})};
// The topic already says which system it is
window.logSystem=function(topic,kind,step){var i=topic==='windows'?0:/^(linux|ad-bridging)$/.test(topic)?1:-1;
 if(kind==='idp'&&topic==='cloud'&&/aadsts|entra/i.test(step))return 1;
 return kind==='login'||kind==='service'?i:-1};

/* Is it a question, or what the command said? */
window.isAsking=function(raw){var t=raw.toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g,' ').trim();
 if(t.length>220||/continue connecting|\(yes\/no|\[y\/n\]/.test(t))return false;
 // "what if it says 403?" is a result
 if(/^(what|how|and|so).{0,14}\b(if|when)\b|^it (says|shows)\b/.test(t))return false;
 return /\?$/.test(t)||/^((ok(ay)?|so|and|but|wait|hey|um|uh|well)[, ]+)*(how|where|what|what's|whats|where's|which|who|who's|why|when|explain|define|describe|show me|tell me|help)\b/.test(t)||/^((ok(ay)?|so|and|but)[, ]+)*(can|could|should|do|does|did|is|are|will|would|may) (i|you|we|it|this|that|there|the|my|a)\b/.test(t)||/\bi (don'?t|do not) (know|understand|get|see) (what|where|how|which|it|this|that)\b|^i'?m (lost|confused)|^(no idea|not sure) (what|where|how|which)/.test(t)};
window.askWords=function(raw){return raw.toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g,' ').replace(/^((ok(ay)?|so|and|but|wait|hey|um|uh|well)[, ]+)+/,'').replace(/[?!. ]+$/,'').trim()};
/* A question about a log, not about logging in */
window.asksLog=function(t){return /\blogs?\b/.test(t.replace(/\blog(s|ged|ging)? ?(me |him |her |them )?(in|on|out|off|into)\b(?! ?(log|event))/g,''))};
window.asksWhere=function(t){return /^(where|where's|which one)\b( (is|are|do|can|would|should) .{0,30}\b(it|that|this|them|find|look|see|check|open)\b.{0,12})?$|^i (don'?t|do not) (know|see) where\b/.test(t)};
window.asksWhy=function(t){return /^(what|why|how|huh|explain|help|define|sorry)( (this|that|it|me))*$|^(what|why)( do| does| is| are|'s)?( you| it| this| that| i)*( even)?( mean| need| do| do this| do that| for| about)*( by)?( this| that| it)?$|\b(explain|understand|confused|lost)\b.{0,12}$|^(what|which|how|where) (now|next|step|(should|do|can) i (do|start|pick|choose|check)( now| next| first| this| that| it)?)$/.test(t)};
/* The word that is asked about: "what does error 49 mean" -> "49" */
window.askTerm=function(t){return /^what|\bmean/.test(t)?t.replace(/[^a-z0-9]+/g,' ').replace(/\b(what|whats|does|do|is|are|s|the|a|an|if|it|says?|mean|means|error|code|status|data|event|id|number)\b/g,' ').replace(/\s+/g,' ').trim():''};
/* Things that every step takes for granted and that have no page of their own */
var KNOW=[
 [/private (window|browsing|tab|mode)|incognito/,'A private window is a browser window that forgets old logins and saved pages, so it shows if those are the problem. 🌐 Chrome and Edge: Ctrl + Shift + N. 🦊 Firefox: Ctrl + Shift + P. 🧭 Safari: Cmd + Shift + N. On a Mac, press Cmd in place of Ctrl.'],
 [/browser('s)? console|dev(eloper)? ?tools|\bf12\b/,'Press F12 in the browser, or Cmd + Option + I on a Mac. The Console tab shows errors of the page, and the Network tab shows every request with its status code.'],
 [/event ?viewer/,'On Windows, open the Start menu, type Event Viewer and press Enter. On the left, open Windows Logs, then Application, Security or System.'],
 [/browser add-?on|browser extension|saml.?tracer/,'SAML-tracer is a free add-on for Firefox and Chrome. Open it, log in to the app, and click the line marked SAML: you see what the provider sent. Don\'t share it, because it holds a real login.'],
 [/🟠|orange (dot|circle|sign)/,'🟠 means that the step changes something. Ask first if it isn\'t your system.']];
window.askKnow=function(t){for(var i=0;i<KNOW.length;i++)if(KNOW[i][0].test(t))return KNOW[i][1];return ''};
/* The site's own pages. cmd: the commands of the open step */
var NAMES=/\b(okta|entra|azure|aws|amazon|google|gcp|ping ?one|windows|linux|mac|macos|ubuntu|docker|kubernetes|chrome|edge|firefox|safari|slack|teams|jira|servicenow|splunk)\b/g;
window.askSite=function(raw,list){var t=window.askWords(raw),out;
 if(/\blog ?(in|on|out|off)\b/.test(t))return [];
 out=window.exactAnswer(raw,list).filter(function(x){return !x.near});
 // "what does klist do": the command itself
 if(/\bwhat\b.*\b(is|does|do|mean)\b|\bwhat's\b|\bexplain\b/.test(t)&&!(out[0]&&out[0].t)){var w=t.match(/[a-z][a-z0-9-]+/g)||[],r=window.exactRows().filter(function(x){var h=x.bare.split(' ')[0].toLowerCase();return h.length>1&&w.indexOf(h)>-1&&!/^(what|is|does|do|the|a|for|if|in|and|mean|print|find|sort|export|source)$/.test(h)}).sort(function(a,b){return a.bare.length-b.bare.length})[0];if(r)out=[r]}
 // It names a product: an answer about something else is no answer
 var names=t.match(NAMES)||[];
 return out.filter(function(x){var s=[x.t,x.c,x.what,x.fix,x.sheet,x.u].join(' ').toLowerCase().replace(/🪟/g,'windows').replace(/🐧/g,'linux ubuntu').replace(/🍎/g,'mac macos');return names.every(function(n){return s.indexOf(n)>-1})}).slice(0,2).map(function(x){return {t:x.t||'',c:x.t?'':x.c,what:x.what,fix:x.t?x.fix:'',sheet:x.sheet,u:x.u,at:x.bare||x.t}})};
/* 🔎 A Google search for what was typed plus the topic */
window.webSearch=function(raw,topic){var q=Array.from(raw.replace(/\s+/g,' ').trim()).slice(0,240).join(''),low=q.toLowerCase();
 var add=topic.replace(/\p{Extended_Pictographic}|\uFE0F/gu,'').replace(/[()+·:\/,&]/g,' ').split(/\s+/).filter(function(w){return w&&low.indexOf(w.toLowerCase())<0}).join(' ');
 return 'https://www.google.com/search?q='+encodeURIComponent((q+' '+add).trim())};
/* 🎯 The pasted error often holds the answer to our question already. -> the questions it answers, as [[question, number of the result, the words that say so]], or []
   It starts at the first question and goes on as long as the text decides. If the first one stays open, the rest of the topic is searched, but only for clear words such as a code or a phrase */
var WEAK=/^(winrm|remote|forbidden|yes|no|not|none|nothing|empty|ok|okay|good|fine|right|correct|same|different|wrong|old|new|errors?|messages?|codes?|fail(s|ed|ure)?|denied|refused|log ?(in|on)|sign ?in|passwords?|credentials?|accounts?|names?|users?|list(ed)?|loss|some(times)?|slow|pages?|sites?|web|apps?|servers?|services?|start|stops?|true|false|works?|access|roles?|groups?|policy|keys?|tokens?|files?|date|time|data|open|block(ed|s)?|host|port|mail|phone|ip|print|reach|connect|both|there|missing|invalid|disabled|enabled|still|line|status|tools?|end|cut|cert(ificate)?|network|firewall|domain|server|locked|lock|secret|type|value|string|number|object|array|html|update|change[ds]?|running|active|ready|pending|timeout|time ?out|timed out|unknown|warning|yellow|green|red|more|less|different|manual|approval|limit|cannot find|not found|query|database|dns|vpn|mfa|region|clock|unauthorized|forbidden|success|crash(ed)?|hang|wait|stuck|link|cable|wrong|others?|certificates?|connect(ed|ion)?|unable|cannot|can'?t|(can'?t|cannot|won'?t|could not|unable to) (connect|reach|open|log ?in|sign ?in|start)|invalid credentials|the certificate|admin|local|agent|desktop|browser|proxy|script|terminal|cache|load|memory|image|step|loop|branch|format)$/;
var hit=function(r,t){if(typeof r[3]==='function')return /\d{4} gmt|expired|not yet|skew|[+-]\d+\.\d+s|\d seconds/.test(t)&&r[3](t)?' ':'';
 var m=r[3].exec(t);if(!m)return '';var h=m[0].trim(),at=m.index+m[0].indexOf(h);
 // In the middle of a longer name, it says something else
 return /[a-z0-9_]/.test(t[at-1]||' ')&&/^[a-z]/.test(h)&&h.indexOf('nxdomain')<0?'':h};
// The words around the hit that belong to it, as they were typed
var quote=function(raw,h){var i=raw.toLowerCase().indexOf(h),a,b;if(!h||h===' '||i<0)return '';a=i;b=i+h.length;while(a>0&&/[\w.-]/.test(raw[a-1]))a--;while(b<raw.length&&/[\w-]/.test(raw[b]))b++;return raw.slice(a,b)};
var clearHit=function(h){return !WEAK.test(h)&&(/\d{3}|0x/.test(h)||h.length>6)};
var fold=function(x){return ' '+x.toLowerCase().replace(/[^a-z0-9_]+/g,' ').trim()+' '};
/* Codes and names that stand in the text and in the label of a result: 0xC0000064, AADSTS50011, OOMKilled, exit code 137. Three digits mean something else in every topic, so they only count in this one */
var byLabel=function(raw,t,topic){var words=(raw.match(/0x[0-9a-f]{6,}|\baadsts\d+|\b\d{3,6}\b|\b[a-z]+(_[a-z]+)+\b|\b[A-Z]?[a-z]+([A-Z][a-z]+)+\b|\b[A-Z]{3,}[a-z]+\b|\b(ENOENT|EACCES|ECONNREFUSED|NXDOMAIN|SERVFAIL|CredSSP)\b/gi)||[]).filter(function(w){return /\d|_|[a-z][A-Z]|[A-Z]{3,}[a-z]|^(ENOENT|EACCES|ECONNREFUSED|NXDOMAIN|SERVFAIL)$/.test(w)&&!WEAK.test(w.toLowerCase())&&!/^(error|failed|warning|invalid|denied|https?|get|post)$/i.test(w)}),best=null;
 [topic].concat(Object.keys(window.GUIDE)).forEach(function(k,at){if(best||!k&&at)return;
  Object.keys(window.GUIDE[k]).forEach(function(q){if(q!=='start')window.GUIDE[k][q][2].forEach(function(r,i){var L=fold(r[0]);words.forEach(function(w){if(at&&/^\d{3}$/.test(w))return;if(L.indexOf(fold(w))>-1&&(!best||w.length>best.n))best={n:w.length,s:[k+':'+q,i,w]}})})})});
 return best&&best.s};
/* -> {steps: [[question, number of the result, the words that say so]], also: the other results of the last question that could fit too} */
window.readText=function(start,raw){var flat=raw.replace(/[’‘`]/g,"'").replace(/\s+/g,' ').trim(),t=flat.toLowerCase().replace(/https?:\/\/\S+/g,' ').replace(/\bport \d+/g,'port').replace(/([a-z\d]):\d{2,5}\b/g,'$1'),steps=[],id=start,seen={},used='',topic=start.slice(0,start.indexOf(':')),n,i,h,s;
 var end=function(){if(!steps.length)return {steps:[],also:[]};var l=steps[steps.length-1];return {steps:steps,also:window.guideNode(l[0])[2].map(function(r,i){return i!==l[1]&&(/\bno error\b/i.test(r[0])||!/\banother\b|^\W*(just|only)\b/i.test(r[0])&&clearHit(hit(r,t))&&hit(r,t)!==hit(window.guideNode(l[0])[2][l[1]],t))?i:-1}).filter(function(i){return i>-1})}};
 var lab=byLabel(flat.replace(/https?:\/\/\S+/g,' ').replace(/\bport \d+/gi,'port'),t,topic);
 while(id&&!seen[id]){seen[id]=1;n=window.guideNode(id);s=null;
  if(lab&&lab[0]===id)s=lab;
  else for(i=0;i<n[2].length&&!s;i++){h=hit(n[2][i],t);if(h&&(h===' '||clearHit(h)||!steps.length&&!WEAK.test(h)&&h.length>2)&&used.indexOf('|'+h+'|')<0&&!(lab&&/\banother\b/i.test(n[2][i][0])))s=[id,i,quote(flat,h)];if(s)used+='|'+h+'|'}
  if(!s)break;steps.push(s);var to=n[2][s[1]][2];id=typeof to==='string'?window.guideGo(id,to):null}
 if(steps.length&&(!lab||/^\d{3}$/.test(lab[2])||steps.some(function(x){return x===lab||x[2].toLowerCase().indexOf(lab[2].toLowerCase())>-1})))return end();
 if(lab){steps=[lab];return end()}
 var best=null;(topic?[topic]:Object.keys(window.GUIDE)).forEach(function(k){if(k)Object.keys(window.GUIDE[k]).forEach(function(q){if(q!=='start')window.GUIDE[k][q][2].forEach(function(r,i){if(typeof r[3]==='function')return;var h=hit(r,t);if(h&&clearHit(h)&&(topic?typeof r[2]!=='string':h.length>7&&h!=='insufficient')&&(!best||h.length>best.n))best={n:h.length,s:[k+':'+q,i,quote(flat,h)]}})})});
 if(best)steps=[best.s];return end()};
/* "Expected A but received B": what has to change into what */
window.readDiff=function(raw){var m=raw.match(/expected:?\s*["'“‘`<\[]([^"'”’`>\]]{2,200})["'”’`>\]][^"'“‘`<\[]{0,40}(?:received|got|but was|was|actual|found|is)[^"'“‘`<\[]{0,12}["'“‘`<\[]([^"'”’`>\]]{2,200})["'”’`>\]]/i);return m&&m[1]!==m[2]?{want:m[1],got:m[2]}:null};
})();
