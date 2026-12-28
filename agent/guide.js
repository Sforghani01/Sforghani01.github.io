/* 💬 The conversation on the Troubleshooting Helper: run this, tell me what you got, here is what it means and what to do next.
   No live AI: every question and every result is written here, one block for each playbook topic.

   A question:  id:['What I say','command · command',[ results ], hint]
   A result:    ['What you may see','What it means', where to go next, /what it looks like when it is typed or pasted/]
   Where to go: 'id' (same topic) · 'topic:id' (another topic) · fix('what to do','commands','how to check it worked')
   A hint:      [/output that alone doesn't decide it/,'what to compare before picking']
   Text is matched in lower case with single spaces, first match wins, so put the "no" results before the "yes" ones.
   start: the first question for what the person typed; the last entry, with no pattern, is for everything else. */
(function(){
// 📍 Every step that names a log also says where it is. The long version, for each system, is in ask.js
var IDP='\n📍 Okta: Reports > System Log.\n📍 Entra: Entra ID > Monitoring & health > Sign-in logs.\n📍 Google: Reporting > Audit and investigation > User log events.',ENTRA='\n📍 entra.microsoft.com: Entra ID > Monitoring & health > Sign-in logs.';
// Where the settings of the app are, at the provider. Checked on 2026-12-27 on support.okta.com, learn.microsoft.com and knowledge.workspace.google.com
var SAMLSET=function(okta,entra,google){return '\n📍 Okta: Applications > your app > General > SAML Settings, '+okta+'.\n📍 Entra: Entra ID > Enterprise apps > your app > Single sign-on > Basic SAML Configuration, '+entra+'.\n📍 Google: Apps > Web and mobile apps > your app > Service provider details, '+google+'.'};
var SERVICE='\n📍 Windows: Event Viewer > Windows Logs > Application.\n📍 Linux: sudo journalctl -u SERVICE-NAME -n 50.';
var fix=function(text,cmd,ok){return {fix:text,cmd:cmd||'',ok:ok||''}};
// 📅 Dates and clock differences that can be read straight from the pasted output
var date=function(t,name){var m=t.match(new RegExp(name+'\\s*[=:]\\s*([a-z]{3} +\\d+ [\\d:]+ \\d{4})'));return m?Date.parse(m[1]+' GMT'):NaN};
var offset=function(t){var all=(t.match(/[+-]\d+\.\d+s/g)||[]).map(parseFloat),c=t.match(/system time\s*:\s*([\d.]+) seconds/);if(c)all.push(parseFloat(c[1]));return all.length?Math.max.apply(null,all.map(Math.abs)):NaN};
var OPEN=/tcptestsucceeded ?: ?true|succeeded|\bopen\b|\bconnected to\b|^(true|yes|it works|works)\b/,REFUSED=/refused/,SHUT=/tcptestsucceeded ?: ?false|timed? ?out|no route|unreachable|\bclosed\b|not open|^(false|no|nothing|fails?|failed)\b/;
var NONAME=/nxdomain|non-?existent|can'?t find|cannot find|not found|could not (find|resolve)|name or service not known|name resolution|doesn'?t (exist|resolve)/,NODNS=/no servers? could be reached|timed? ?out|no response from server/;

window.GUIDE={
// 👑 Nothing pointed to a topic
'':{start:[['what']],
what:['Let\'s find where it breaks. Which of these is closest?','',[
 ['📶 I can\'t reach it at all','No answer means the network, the name or the firewall. We work from the bottom up.','ot-network:name',/reach|connect|time ?out|ping|offline|down\b/],
 ['🔐 It answers, but my login fails','Then the network is fine. Next: which kind of login.','login',/log ?in|sign ?in|password|denied|credential|account/],
 ['🌍 A website or page looks wrong','We start with your browser, because that splits your computer from the site.','website:priv',/web|page|site|browser/],
 ['🧾 I have an error message','Good, that\'s the fastest way in.','message',/error|message|code|exception/],
 ['🐢 It works, but it\'s slow or drops','We count how much gets lost.','ot-network:loss',/slow|drop|lag|unstable|sometimes/]]],
login:['Where do you log in?','',[
 ['🪟 A Windows computer or server','We ask Active Directory how the account is doing.','windows:acct',/windows|rdp|remote desktop|\bpc\b|domain/],
 ['🐧 A Linux server','SSH tells us exactly where it stops.','linux:ssh',/linux|ssh|unix/],
 ['🌐 An API, with a key or token','The status code names the problem.','api:code',/\bapi\b|\bkey\b|token|script/],
 ['☁️ AWS, Azure or Google Cloud','First we check which identity is really used.','cloud:which',/cloud|aws|azure|google|gcp/],
 ['🌍 A website or app, with single sign-on','One user or everyone splits this in half.','sso:who',/sso|web|app|okta|entra|saml|site|single/]]],
message:['Paste the exact error here, but take out passwords and keys first. If you don\'t have it, these show the newest errors on that machine.','Get-WinEvent -FilterHashtable @{LogName=\'System\',\'Application\'; Level=1,2} -MaxEvents 10 | Format-List TimeCreated, ProviderName, Message (🪟) · journalctl -p err -n 20 --no-pager (🐧)',[
 ['🤷 There is no error, it just doesn\'t work','Then we look for what changed.','changed',/^(no|none|nothing)\b|no error/],
 ['🧾 There is an error, but it says nothing useful','Then the time of the error is the clue: find what changed just before it.','changed',/useful|useless|generic|unknown error|says nothing/]]],
changed:['Did it ever work? If it did, what changed right before it stopped: an update, a password, a certificate, a firewall rule, a new server?','',[
 ['🆕 It never worked','Then nothing broke. A setting is missing or wrong.',fix('Compare it, setting by setting, with one that works or with the setup guide. The first difference is your suspect.','','Test again after each single change, so you know which one did it.'),/never/],
 ['🤷 It worked, and nobody changed anything','Then something changed by itself: an expired password or certificate, a full disk, or the clock.','quiet',/^no\b|nobody|nothing|don'?t know|not sure/],
 ['🔄 Something changed just before','That change is the suspect until you prove otherwise.',fix('Undo that one change on a test system, or for one user, and try again. If it works, you have the cause.','','Ask the person who had the problem to try it, not just you.'),/^yes|updat|upgrad|patch|password|cert|firewall|new|chang|moved|deploy/]]],
quiet:['Check two quiet causes on that machine: a full disk and a wrong clock.','Get-PSDrive -PSProvider FileSystem (🪟) · w32tm /query /status (🪟) · df -h (🐧) · timedatectl (🐧)',[
 ['💽 A disk is full, or almost','A full disk stops logs, logins, databases and updates.',fix('Free some space: old logs and temp files first. Ask before you delete anything you don\'t recognize.','df -h (🐧) · Get-PSDrive -PSProvider FileSystem (🪟)','Start the service that failed and try again.'),/100%|9[5-9]%|\bfull\b|no space/],
 ['⏱️ The clock is wrong or not in sync','A wrong clock breaks logins and certificates.',fix('Sync the clock.','w32tm /resync (🪟) · sudo timedatectl set-ntp true (🐧)','Log in again.'),/synchronized: no|not in sync|wrong|unsynchronized|leap indicator: 3/],
 ['✅ Both are fine','Then check expiry dates: the password of the service account, the certificate and the API key.',fix('Look up those three dates. If none has passed, hand it over with the exact time of the first failure and the results from this chat.','','The failing action works again.'),/fine|\bok\b|good|synchronized: yes/]]]},

'ot-network':{start:[[/\bvpn\b/,'vpn'],[/sensor|\bspan\b|mirror/,'sensor'],[/refused/,'listen'],[/\bplc\b|\bscada\b|\bhmi\b|modbus|\biot\b|\bot (network|device)|vlan|cable|link light/,'link'],[/packet loss|dropping|drops|slow/,'loss'],[/no internet/,'ip'],['name']],
name:['Let\'s start at the bottom: does the name turn into an address? Put your server\'s name in place of host.','nslookup host (🪟 + 🐧 + 🍎)',[
 ['⏭️ I use an IP address, not a name','Then DNS can\'t be the cause. Does the machine answer?','ping',/^skip|i use an ip|by ip|no name/],
 ['🚫 It can\'t find the name','The network isn\'t the problem yet. The name is.','dns:kind',NONAME],
 ['⏳ The DNS server doesn\'t answer','Your computer can\'t ask for any name right now.','dns:resolver',/doesn'?t answer|no servers? could be reached|timed? ?out|no response from server/],
 ['❌ An address, but the wrong one','You\'re being sent to the wrong machine.','dns:cache',/wrong|old (ip|address)|different/],
 ['✅ The right address','The name is good. Now see if the machine answers.','ping',/right|correct|^(yes|ok|good)\b/]],
 [/address(es)?: ?[\d.]+/,'You got an address back. I can\'t know if it\'s the right one, so compare it with the server\'s real address and pick below.']],
ping:['Does the machine answer?','ping host (🪟 + 🐧 + 🍎)',[
 ['🧱 Destination host unreachable','There is no way to that network from here. That\'s your own network settings or a missing route.','ip',/unreachable|no route|general failure/],
 ['🐢 Some replies, some lost','The path works, but badly.','loss',/\b([1-9]|[1-9]\d)(\.\d+)?% (packet )?loss|some|sometimes/],
 ['⏳ Request timed out','That alone proves nothing: many machines block ping. Test the port before you call it down.','port',/timed? ?out|100(\.0)?% (packet )?loss|no (reply|answer|response)|^(no|nothing)\b/],
 ['✅ It replies','The machine is up and you can reach it. Next: the door of the service.','port',/ttl|\b0(\.0)?% (packet )?loss|repl(y|ies)|bytes from|^(yes|works|ok)\b/]]],
port:['Now the port, the door of the service. Change 443 to yours: 22 SSH, 3389 Remote Desktop, 5985 WinRM, 636 LDAPS.','Test-NetConnection host -Port 443 (🪟) · nc -zv host 443 (🐧 + 🍎)',[
 ['🚪 Connection refused','The machine answers "no". Nothing listens on that port.','listen',REFUSED],
 ['⏳ False, or timed out','Something drops it, or nothing listens. Windows shows False for both, so we look from the server\'s side.','listen',SHUT],
 ['✅ True, open or succeeded','The network is fine all the way to the service. The problem is higher up.','app',OPEN]]],
listen:['On the server itself: is the service listening? Look for your port in the list.','Get-NetTCPConnection -State Listen | Sort-Object LocalPort (🪟) · sudo ss -tulpn (🐧)',[
 ['🙅 I can\'t get on the server','Then we look from your side at where the path stops.','path',/can'?t (get|log|access)|no access/],
 ['🚫 My port isn\'t in the list','The service is stopped, crashed, or uses another port.',fix('Start the service, and read its own log if it stops again. If it runs, look in its settings for the port it really uses.'+SERVICE,'Get-Service (🪟) · systemctl --failed (🐧)','Run the port test again: it should say True or succeeded.'),/not (there|in|listed|listening)|isn'?t|missing|^(no|nothing|none|empty)\b/],
 ['🏠 It\'s there, but only on 127.0.0.1','The service only talks to its own machine.',fix('🟠 Change the listen address of the service to the server\'s IP, or to 0.0.0.0 for every network card, and restart it. Only open what needs to be reached.','','Run the port test from your computer again.'),/only on|only local|^127\.0\.0\.1$|localhost/],
 ['✅ It\'s there, on 0.0.0.0, :: or the server\'s IP','The service is ready. So something between you and it says no.','fw',/on 0\.0\.0\.0|^(yes|there)\b|it'?s there/]],
 [/listen|0\.0\.0\.0|127\.0\.0\.1|\[::\]/,'I see a list of open ports. Find the line with your port and look at the address in front of it, then pick below.']],
fw:['Check the firewall on that server. Is your port allowed?','Get-NetFirewallProfile | Select-Object Name, Enabled (🪟) · sudo ufw status (🐧 Ubuntu) · sudo firewall-cmd --list-all (🐧 Red Hat)',[
 ['🧱 It\'s on, and my port isn\'t allowed','That\'s the block.',fix('🟠 This changes something, so get approval first. Allow only that port, and only from the network that needs it.','New-NetFirewallRule -DisplayName "Allow 443" -Direction Inbound -Protocol TCP -LocalPort 443 -Action Allow (🪟) · sudo ufw allow 443/tcp (🐧 Ubuntu) · sudo firewall-cmd --permanent --add-port=443/tcp && sudo firewall-cmd --reload (🐧 Red Hat)','Run the port test from your computer again.'),/not (allowed|there|listed)|isn'?t|missing|block|^no\b/],
 ['✅ My port is allowed, or the firewall is off','The server lets you in, so the block is somewhere on the way.','path',/is allowed|status: inactive|not running|\boff\b|^yes\b/]],
 [/enabled|true|false|status: active|ports:|allow/,'Now compare that with your port: is the firewall on, and is your port in its list? Pick below.']],
path:['See where the path stops.','tracert host (🪟) · traceroute host (🐧 + 🍎)',[
 ['🏠 It stops at the first line','You don\'t get out of your own network.','ip',/first|own network|gateway/],
 ['🧱 It stops somewhere on the way','The last address that answered is next to the block. Single lines with * are normal, many routers stay silent.',fix('Send the network team four things: your IP, the server\'s IP, the port, and the last address that answered. Ask them to check the log of the firewall at that time.\n📍 It\'s in the firewall\'s own admin page, under Logs or Traffic. Usually only the network team can open it.','','The port test says True or succeeded.'),/stops|on the way|middle|(\* ){9}/],
 ['✅ It reaches the server','The route is good, so a firewall blocks just this port.',fix('Ask the firewall team to allow your IP to the server\'s IP on that port. Give them the time of your last test, so they can find it in the firewall\'s log.\n📍 It\'s in the firewall\'s own admin page, under Logs or Traffic. Usually only their team can open it.','','The port test says True or succeeded.'),/reach|trace complete|arriv|^yes\b/]]],
ip:['Look at your own network card.','ipconfig /all (🪟) · ip a (🐧) · ifconfig (🍎)',[
 ['🤷 The address starts with 169.254','Your computer asked for an address and nobody answered (no DHCP).',fix('Ask for a new address. If it stays 169.254, the cable, the Wi-Fi or the VLAN is wrong, or the DHCP server is down.','ipconfig /release (🪟) · ipconfig /renew (🪟)','ipconfig shows an address from your network.'),/169\.254/],
 ['🔌 No address at all, or it says disconnected','There is no link.','link',/no address|no-carrier|^(no|none|disconnected)\b/],
 ['❌ An address from another network','You\'re on the wrong Wi-Fi, port, VLAN or VPN.',fix('Join the right network, or ask the network team which VLAN your port is in.','','Your address and the gateway start with the same numbers.'),/wrong|another|other network/],
 ['✅ A normal address and a gateway','Your side looks right. Try the first door out.','gw',/normal|looks (ok|good|fine|right)|^(yes|ok|right)\b/]],
 [/gateway|inet |ipv4/,'I see your settings. Is that the network you should be on? Pick below.']],
gw:['Ping your gateway, the address from the line Default Gateway.','ping GATEWAY-IP (🪟 + 🐧 + 🍎)',[
 ['⏳ No reply','You can\'t reach the first door of your own network. That\'s the cable, the switch port or the VLAN.','link',/timed? ?out|unreachable|100(\.0)?% (packet )?loss|^(no|nothing)\b/],
 ['✅ It replies','Your own network is fine. The path breaks after it.','path',/ttl|repl(y|ies)|bytes from|\b0(\.0)?% (packet )?loss|^(yes|works)\b/]]],
link:['Look at the cable and the switch port. In a plant, only look: don\'t scan or restart a live controller. Is the link light on?','',[
 ['⚫ No light','There is no link: cable, plug, power or a switched-off port.',fix('Try a known good cable, then another port. If the switch turned the port off by itself, ask the network team why before they turn it on again.','','The light comes on and the device answers.'),/^(no|off)\b|no light|dark|\bdown\b/],
 ['🟢 The light is on','The cable is fine. Next: is it in the right network, and is its address used twice?','dup',/^(yes|on)\b|green|blink|\bup\b|light is on/]]],
dup:['From a computer in the same network, ping the device and then look up its hardware address (MAC).','ping DEVICE-IP (🪟 + 🐧) · arp -a (🪟 + 🐧)',[
 ['👯 The MAC belongs to another device','Two devices use the same IP address.',fix('🟠 Give one of them another address, and write it in the inventory. In a plant, plan it with the plant team.','','The device answers every time, not every second time.'),/another|other device|different|twice|duplicate|wrong mac/],
 ['🚫 No MAC address, or incomplete','They aren\'t in the same network. That is usually the wrong VLAN or the wrong mask.',fix('Ask the network team which VLAN the device\'s port is in, and compare it with a device that works. Check the mask on the device too.','','arp -a shows the MAC of the device.'),/incomplete|no (mac|entry|arp)|not (there|listed|found)|^(no|none|nothing)\b/],
 ['✅ The right MAC address','The device is there and answers in its own network. Something between the networks blocks it.','path',/right|correct|^(yes|ok)\b/]],
 [/dynamic|([0-9a-f]{2}[:-]){5}/,'You got a MAC address. Compare it with the label on the device, then pick below.']],
loss:['Let\'s count what gets lost. Run it to the server first, and then to your gateway.','ping -n 50 host (🪟) · ping -c 50 host (🐧 + 🍎)',[
 ['📶 Loss to my own gateway too','The problem is close to you: Wi-Fi, cable or switch port.',fix('Use a cable in place of Wi-Fi, or another cable and port.','','50 pings to the gateway, 0% loss.'),/gateway|both|\btoo\b|wi-?fi/],
 ['🌐 Loss only to the server','Your side is fine. The loss is on the way or at the server.',fix('Run it at a quiet time and at a busy time. Loss only when it\'s busy means a full line. Send both results to the network team or the internet provider.','','50 pings to the server, 0% loss.'),/only|to the server/],
 ['✅ No loss at all','The network isn\'t dropping anything, so the slow part is the server or the app.','app',/\b0(\.0)?% (packet )?loss|no loss|none|^no\b/]],
 [/\d% (packet )?loss/,'So something gets lost. Did you see it to your own gateway too, or only to the server? Pick below.']],
vpn:['Turn the VPN off for a moment. Does a normal website open?','',[
 ['❌ No, nothing opens','It isn\'t the VPN. Your internet is down.','ip',/^no\b|nothing|doesn'?t/],
 ['✅ Yes, the internet works','Good, so it\'s the VPN itself.','vpn2',/^yes\b|works|opens/]]],
vpn2:['Turn the VPN on again. What does it say?','',[
 ['🔑 Login failed, or MFA','The VPN server answers, so the network is fine. It\'s the account.','windows:acct',/log ?in|password|credential|mfa|authent|denied/],
 ['📜 A certificate warning','The VPN server\'s certificate, or the one on your computer, isn\'t accepted.','tls:dates',/cert|trust|secure/],
 ['⏳ It can\'t reach the VPN server','The network you\'re on may block VPN. Hotels and guest Wi-Fi often do.',fix('Try your phone\'s hotspot. If it works there, the first network blocks the VPN. If it fails there too, ask IT if the VPN server is up.','Test-NetConnection VPN-SERVER -Port 443 (🪟) · nc -zv VPN-SERVER 443 (🐧 + 🍎)','The VPN says connected.'),/time ?out|timed out|reach|respond|not connect|can'?t connect|gateway/],
 ['✅ It connects, but nothing inside opens','You\'re in, but names or routes for the company network are missing.','name',/connect(s|ed)|inside|works but/]]],
app:['So the network is good. What do you see now?','',[
 ['🔐 The login is refused','Then we look at the login.',':login',/log ?in|password|denied|401|403|credential/],
 ['📜 A certificate warning','Then we look at the certificate.','tls:curl',/cert|secure|trust|ssl|tls/],
 ['🌍 A page with an error, or a blank one','Then we ask the web server for its status code.','website:code',/page|error|blank|50\d|404/],
 ['🐢 It\'s just slow','The server itself is busy, or its database is.',fix('On the server, see what uses the processor and the memory. Send that and the time to the team that owns the app.','Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 Name, Id, CPU (🪟) · top (🐧)','The same action is quick again.'),/slow|hang|lag/]]],
sensor:['The sensor sees nothing. On its listening network card, does the number of received packets (RX) go up? Run it twice.','ip -s link (🐧)',[
 ['⏸️ It stays the same','No traffic arrives at the sensor.',fix('Check the SPAN session on the switch: the right source ports, and the sensor\'s port as the destination. With a TAP, check that the cables sit in the monitor ports.','','The RX number goes up each time you look.'),/same|\bnot\b|zero|^(no|0)\b/],
 ['📈 It goes up','Traffic arrives. So it watches the wrong part of the network, or it can\'t read or send what it sees.',fix('Compare what it sees with the network diagram: is it the segment where the controllers talk? Then check that the sensor can reach its console, and that it isn\'t still in learning mode.','Test-NetConnection CONSOLE -Port 443 (🪟) · nc -zv CONSOLE 443 (🐧)','A known device shows up in the console.'),/goes up|more|grow|^yes\b/]]]},

dns:{start:[[/alias|cname/,'alias'],[/\bsrv\b|domain controller/,'srv'],[/old (ip|address|version)|wrong ip|cached?/,'cache'],[/reverse|\bptr\b/,'ptr'],['fwd']],
fwd:['Ask DNS for the name. Put your server\'s name in place of servername.','nslookup servername (🪟 + 🐧 + 🍎) · Resolve-DnsName servername (🪟) · dig servername (🐧)',[
 ['🚫 It can\'t find the name (NXDOMAIN)','DNS works, but it doesn\'t know this name.','kind',NONAME],
 ['⏳ No servers could be reached, or timed out','Your computer can\'t reach its DNS server at all.','resolver',NODNS],
 ['❌ An address, but the wrong one','Either an old answer is saved, or the record itself is wrong.','cache',/wrong|old|different/],
 ['✅ The right address','DNS does its job. Let\'s see if your computer really uses that answer.','local',/right|correct|^(yes|ok|good)\b/]],
 [/address(es)?: ?[\d.]+|ipaddress|\bin a\b/,'You got an address back. I can\'t know if it\'s the right one, so compare it with the server\'s real address and pick below.']],
local:['Ping the name. Is the address that ping shows the same one?','ping servername (🪟 + 🐧 + 🍎)',[
 ['❌ No, another address','Your computer uses its own saved answer: the cache or the hosts file.',fix('Look for the name in the hosts file and remove an old line, then clear the cache.','Get-Content C:\\Windows\\System32\\drivers\\etc\\hosts (🪟) · ipconfig /flushdns (🪟) · cat /etc/hosts (🐧) · resolvectl flush-caches (🐧)','ping shows the right address.'),/^no\b|another|different|other|wrong/],
 ['✅ Yes, the same address','Then it isn\'t DNS. Next is the port of the service.','ot-network:port',/^yes\b|same/]],
 [/pinging|bytes from|ping /,'Compare the address in that output with the one nslookup gave you, then pick below.']],
kind:['Is it a name inside your company, or one on the internet?','',[
 ['🏢 Inside the company','Only the company\'s DNS servers know that name.','inside',/inside|company|intern(al)?\b|office/],
 ['🌍 On the internet','Let\'s ask another DNS server.','public',/internet|public|website|outside/]]],
inside:['Which DNS servers does your computer use? They should be the company\'s, not your home router.','ipconfig /all (🪟) · resolvectl status (🐧) · scutil --dns (🍎)',[
 ['🏠 My router, or a public one like 8.8.8.8','Those don\'t know company names.',fix('Connect the VPN. If you\'re in the office, let the computer get its DNS servers from the network (DHCP) again.','','nslookup servername gives an address.'),/8\.8\.8\.8|1\.1\.1\.1|8\.8\.4\.4|router|public|home/],
 ['✅ The company\'s DNS servers','You ask the right server, and it has no such record. Try the full name.','full',/company|right|correct|^yes\b/]],
 [/dns/,'I see your settings. Are the DNS servers in that list your company\'s? Pick below.']],
full:['Now with the full name, the domain included.','nslookup servername.company.com (🪟 + 🐧)',[
 ['🚫 Still not found','The record is missing.',fix('🟠 Add the A record in DNS Manager, or ask the DNS team. Give them the name and the right IP address.','','nslookup gives the right address, from two computers.'),NONAME],
 ['✅ That works','Only the short name fails: your computer doesn\'t add the domain by itself.',fix('Use the full name, or have the domain added to the DNS search list of the computers (DHCP or group policy).','ipconfig /all (🪟) · resolvectl status (🐧)','The short name works too.'),/address(es)?: ?[\d.]+|works|^yes\b|found/]]],
'public':['Ask a public DNS server for the same name.','nslookup site.com 1.1.1.1 (🪟 + 🐧 + 🍎)',[
 ['🚫 Not found there either','The name has no record on the whole internet: a typing mistake, a missing record or an expired domain.',fix('Check the spelling. If it\'s your domain, log in at the company where it\'s registered and check that it hasn\'t expired and that the record is there.','','nslookup site.com 1.1.1.1 gives an address.'),NONAME],
 ['⏳ Timed out','Your network doesn\'t let you ask other DNS servers. That\'s common in companies.',fix('Try from your phone, without Wi-Fi. If the site opens there, send the name to the team that runs your DNS: they may block it or have an old answer.','','nslookup site.com works without 1.1.1.1.'),/timed? ?out|no servers|refused/],
 ['✅ It works there','The record is fine. Your own DNS server blocks it or has an old answer.',fix('Clear your cache and try again. If it still fails, ask the team that runs your DNS server to clear theirs or to check their block list.','ipconfig /flushdns (🪟) · resolvectl flush-caches (🐧)','nslookup site.com works without 1.1.1.1.'),/address(es)?: ?[\d.]+|works|^yes\b|found/]]],
resolver:['Which DNS server do you have, and does it answer? Ping the address from the list.','ipconfig /all (🪟) · resolvectl status (🐧) · ping DNS-SERVER-IP (🪟 + 🐧)',[
 ['🚫 There is no DNS server in the list','Your computer never got one.','ot-network:ip',/no dns|none|empty|missing/],
 ['⏳ It doesn\'t reply','You can\'t reach the DNS server, so it\'s the network or the VPN.','ot-network:ip',/doesn'?t reply|timed? ?out|unreachable|100(\.0)?% (packet )?loss|^(no|nothing)\b/],
 ['✅ It replies to ping','The machine is up, but its DNS service doesn\'t answer.',fix('Test port 53. If it\'s closed, the DNS service is stopped or a firewall blocks it: tell the team that runs it. Until then, use the second DNS server.','Test-NetConnection DNS-SERVER-IP -Port 53 (🪟) · nc -zv DNS-SERVER-IP 53 (🐧)','nslookup gives an answer.'),/ttl|repl(y|ies)|bytes from|^yes\b/]]],
cache:['Clear the saved answers, then ask again.','ipconfig /flushdns (🪟) · resolvectl flush-caches (🐧) · sudo killall -HUP mDNSResponder (🍎) · nslookup servername (🪟 + 🐧 + 🍎)',[
 ['❌ Still the wrong address','It isn\'t your computer. Let\'s ask the server that owns the record.','auth',/still|wrong|same|\bold\b|^no\b/],
 ['✅ Now it\'s right','Your computer had an old answer saved.',fix('Nothing more to do here. Others get the new answer when their saved one runs out (the TTL), or when they clear it too.','','The app connects.'),/right|works|fixed|\bnew\b|correct|^yes\b/]],
 [/address(es)?: ?[\d.]+|flushed/,'Is the address the right one now? Pick below.']],
auth:['Ask the DNS server that owns the record. In a company that\'s usually a domain controller.','nslookup servername DNS-SERVER-IP (🪟 + 🐧)',[
 ['❌ Wrong there too','The record itself is wrong.',fix('🟠 Change the A record in DNS Manager to the right IP address, or ask the DNS team. Then clear your cache.','ipconfig /flushdns (🪟)','nslookup gives the new address, from two computers.'),/wrong|same|\bold\b|^no\b/],
 ['✅ Right there','The record is good, and another DNS server still gives out the old answer.',fix('Wait for the TTL to run out, or ask the DNS team to clear the cache of the server you use. With more than one domain controller, check that they all have the same record.','','nslookup without the extra IP gives the right address.'),/right|correct|\bnew\b|^yes\b/]],
 [/address(es)?: ?[\d.]+/,'Is that the right address? Pick below.']],
alias:['Where does the alias point to?','nslookup -type=CNAME alias (🪟 + 🐧) · dig alias CNAME (🐧)',[
 ['🚫 Nothing, or not found','There is no CNAME with that name.',fix('🟠 Add the CNAME, or an A record. An alias points to a name, never to an IP address.','','nslookup alias gives the server\'s address.'),/nxdomain|non-?existent|can'?t find|not found|^(no|nothing|none)\b/],
 ['❌ To the wrong name','The alias sends people to the old server.',fix('🟠 Point the CNAME to the new server\'s name, then clear your cache.','ipconfig /flushdns (🪟)','nslookup alias gives the new server\'s address.'),/wrong|\bold\b/],
 ['✅ To the right name','The alias is fine. If the login fails only through the alias, Kerberos doesn\'t know that name.','kerberos:spn',/right|correct|^yes\b/]],
 [/canonical name|cname/,'The alias has a target. Is it the server you expect? Pick below.']],
srv:['Can this machine find the domain controllers? Put in your own domain.','nslookup -type=SRV _kerberos._tcp.company.com (🪟 + 🐧) · nltest /dsgetdc:company.com (🪟)',[
 ['🚫 No records, or an error','This machine asks a DNS server that doesn\'t know the domain.','inside',/no_such_domain|1355|no answer|no records|nxdomain|non-?existent|can'?t find|not found|^(no|nothing|none)\b/],
 ['✅ A list of domain controllers','DNS is fine for the domain. Next: the clock, because Kerberos needs it.','kerberos:time',/svr hostname|service =|dc: \\\\|completed success|^yes\b|list/]]],
ptr:['Ask for the name that belongs to the IP address.','nslookup 10.0.0.5 (🪟 + 🐧) · dig -x 10.0.0.5 (🐧)',[
 ['🚫 Not found','There is no reverse record (PTR).',fix('🟠 Add the PTR record in the reverse zone. In DNS Manager you can tick "Create associated pointer record" when you make the A record.','','nslookup with the IP gives the server\'s name.'),NONAME],
 ['❌ Another name','The PTR still belongs to an old machine.',fix('🟠 Delete the old PTR record and make one with the right name.','','nslookup with the IP gives the server\'s name.'),/another|\bold\b|wrong|different/],
 ['✅ The right name','Forward and reverse agree, so DNS is fine.','ot-network:port',/right|same|correct|^yes\b/]],
 [/name: ?\S+|name = /,'You got a name back. Is it the right one? Pick below.']]},

tls:{start:[[/expir|err_cert_date/,'dates'],[/mismatch|common_name|(wrong|different|another|other) name|doesn.?t match/,'names'],[/self.?signed|untrusted|issuer|authority|not trusted/,'issuer'],['curl']],
curl:['Let the computer tell us why. Look for the line that starts with curl: or SSL.','curl.exe -v https://host (🪟) · curl -v https://host (🐧 + 🍎)',[
 ['⏰ Certificate has expired','That names the problem.','dates',/expired|0x80090328/],
 ['📛 The name doesn\'t match','The certificate belongs to another name.','names',/no alternative certificate|does not match|doesn'?t match|wrong_principal|0x80090322|mismatch/],
 ['🔗 Self-signed, or unable to get local issuer','Your computer doesn\'t trust who signed it.','issuer',/self.?signed|local issuer|untrusted|0x80090325|unknown ca|not trusted/],
 ['🤝 Handshake failure, or wrong version','The two sides don\'t agree on a TLS version.','ver',/handshake failure|protocol version|wrong version|unsupported protocol|no protocols/],
 ['⏳ Timed out, refused or not found','It doesn\'t get as far as the certificate.','ot-network:name',/timed? ?out|refused|could not (resolve|connect)|failed to connect/],
 ['✅ An HTTP line, no certificate error','The certificate is fine from here. So the difference is on the machine or in the app that fails.',fix('Run the same command on the machine that fails. If it fails only in one app, that app has its own list of trusted CAs (Java, Python and Firefox do): add the CA there.','','The app connects without a warning.'),/http\/[\d.]+ \d{3}|certificate verify ok|no certificate error|^(no error|works|ok)\b/]]],
dates:['Let\'s read the dates. Paste the two lines here, I can read them.','openssl s_client -connect host:443 -servername host </dev/null | openssl x509 -noout -dates (🐧 + 🍎) · [Net.HttpWebRequest]::Create("https://host").GetResponse() (🪟)',[
 ['⏰ notAfter is in the past','The certificate has expired.',fix('🟠 Renew it, install it on the server together with the intermediate certificate, and reload the web service. Then put the next date in a calendar.','sudo systemctl reload nginx (🐧)','Run the same command again: notAfter is in the future.'),function(t){return date(t,'notafter')<Date.now()||/in the past|expired/.test(t)}],
 ['🕐 notBefore is in the future','The certificate isn\'t valid yet, or a clock is wrong.','clock',function(t){return date(t,'notbefore')>Date.now()||/not yet|notbefore is in the future/.test(t)}],
 ['✅ Both dates are fine','The certificate on the server is good. Is your own clock right?','clock',function(t){return date(t,'notafter')>Date.now()||/fine|valid|good|\bok\b/.test(t)}]]],
clock:['What time does the computer that shows the error have?','Get-Date (🪟) · date (🐧 + 🍎)',[
 ['❌ The date or time is wrong','Then every certificate looks expired or too new.',fix('Sync the clock.','w32tm /resync (🪟) · sudo timedatectl set-ntp true (🐧)','Open the page again.'),/wrong|\boff\b|behind|ahead|^no\b/],
 ['✅ It\'s right','The clock is fine. Something else shows you an old certificate.',fix('The service still holds the old certificate, or a load balancer or CDN in front has its own copy. Reload the service, then check each machine behind the name.','openssl s_client -connect SERVER-IP:443 -servername host </dev/null | openssl x509 -noout -dates (🐧 + 🍎)','Every machine shows the new date.'),/right|correct|fine|^yes\b/]],
 [/\d{4}/,'Compare that with a phone. Is it right? Pick below.']],
names:['Which names are in the certificate? Look at Subject Alternative Name.','openssl s_client -connect host:443 -servername host </dev/null | openssl x509 -noout -subject -ext subjectAltName (🐧 + 🍎)',[
 ['🔢 I connect by IP address','A certificate is made for names, so an IP address almost never fits.',fix('Use the server\'s name.','','No warning when you use the name.'),/by ip|ip address/],
 ['📛 My name isn\'t in the list','That\'s the mismatch. A * covers one level only: *.site.com fits www.site.com, but not a.b.site.com.',fix('Use a name that is in the list, or 🟠 get a new certificate with your name in the SAN.','','curl -v shows no name error.'),/\bnot\b|isn'?t|missing|^no\b|other/],
 ['✅ My name is in the list','So this certificate fits. Then you reach another server than you think.','dns:fwd',/^yes\b|is in|listed/]],
 [/dns:/,'I see the names. Is the one you type in the list? Pick below.']],
issuer:['Who signed it? Look at the issuer line.','openssl s_client -connect host:443 -servername host </dev/null | openssl x509 -noout -subject -issuer (🐧 + 🍎)',[
 ['🏢 Our company\'s own CA','That\'s fine inside the company, but this machine doesn\'t know that CA.',fix('🟠 Add the company\'s root certificate to the trusted roots of the machine. Don\'t turn certificate checks off.','certlm.msc (🪟) · sudo update-ca-certificates (🐧 Ubuntu) · sudo update-ca-trust (🐧 Red Hat)','curl -v shows no certificate error.'),/company|internal|\bour\b/],
 ['🕵️ A proxy or security product','It opens the traffic and signs it again (SSL inspection).',fix('Add the proxy\'s root certificate to the machine or the app, or ask the proxy team not to inspect this address.','','curl -v shows the site\'s real issuer, or no error.'),/proxy|zscaler|palo alto|forti|netskope|inspect/],
 ['🪞 The same as the subject','It\'s self-signed: it signed itself.',fix('🟠 Replace it with one from a public CA or from your company\'s CA. For a test system you can trust this one certificate.','','curl -v shows no certificate error.'),/same|itself|self/],
 ['🌍 A public CA I know','The CA is fine, so the server probably doesn\'t send the certificate in between.',fix('🟠 Install the full chain on the server: its own certificate and the intermediate. Count the certificates it sends now, one alone is too few.','openssl s_client -connect host:443 -servername host -showcerts </dev/null (🐧 + 🍎)','The output ends with Verify return code: 0 (ok).'),/let'?s encrypt|digicert|sectigo|globalsign|godaddy|amazon|google trust|public|entrust/]],
 [/issuer ?=/,'I see the issuer. Is it your company, a proxy, a public CA, or the same as the subject? Pick below.']],
ver:['Try it with TLS 1.2 only.','openssl s_client -connect host:443 -servername host -tls1_2 </dev/null (🐧 + 🍎) · curl.exe -v --tlsv1.2 --tls-max 1.2 https://host (🪟)',[
 ['❌ That fails too','The server only offers old versions, or it asks for a client certificate.',fix('🟠 Turn on TLS 1.2 and 1.3 on the server. If the output says Acceptable client certificate CA names, the app must send its own certificate.','','The same command prints a cipher.'),/fail|alert|cipher is \(none\)|error|^no\b/],
 ['✅ That works','The server speaks TLS 1.2, so your app asks for something else.',fix('Update the app or its runtime, so that it uses TLS 1.2 or 1.3.','','The app connects.'),/new, tlsv1|cipher is|http\/[\d.]+ \d{3}|works|^yes\b/]]]},

api:{start:[[/\b401\b|unauthori[sz]ed|(token|key).{0,20}expired|invalid (api )?(key|token)/,'k401'],[/\b403\b|forbidden/,'k403'],[/\b404\b|\b405\b/,'k404'],[/\b429\b|rate.?limit|too many requests/,'k429'],[/\b5\d\d\b/,'k5'],[/\b400\b|\b415\b|\b422\b/,'k400'],['code']],
code:['Make the same call outside your script. That shows if it\'s the script or the API. Tell me the first line you get.','curl -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🐧 + 🍎) · curl.exe -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🪟)',[
 ['🔐 401','The API doesn\'t accept who you are.','k401',/\b401\b|unauthori[sz]ed/],
 ['🚫 403','It knows you, but you may not do this.','k403',/\b403\b|forbidden/],
 ['📍 404 or 405','The address or the method is wrong.','k404',/\b40[45]\b|not found|not allowed/],
 ['🧾 400, 415 or 422','It doesn\'t like what you send.','k400',/\b(400|415|422)\b|bad request/],
 ['🚦 429','You call too often.','k429',/\b429\b|too many/],
 ['🖥️ 500 to 504','Their side has the problem.','k5',/\b5\d\d\b/],
 ['↪️ 301, 302 or 308','It sends you to another address.',fix('Look at the Location line and use that address in your script. If it leads to a login page, your token wasn\'t sent.','curl -iL https://api.example.com/v1/items (🐧 + 🍎)','The first line says 200.'),/\b30[1278]\b/],
 ['📜 A certificate error','The secure connection fails before the API is asked.','tls:curl',/certificate|\bssl\b|\btls\b/],
 ['⏳ Timed out, refused or not resolved','You don\'t reach the API at all.','ot-network:name',/timed? ?out|refused|could not|resolve/],
 ['✅ 200, 201 or 204','The API and your key are fine. So it\'s the script.',fix('Print what the script really sends: the address, the headers and the body, with the key hidden. Compare it with this call, line by line. The usual causes: a space or line break in the key, a missing header, or a proxy setting.','','The script gets the same 200.'),/\b20[0-4]\b|works|^ok\b/]]],
k401:['401 means the API doesn\'t know who you are. Run the call and read the message under the code, and the line WWW-Authenticate if there is one. What does it say?','curl -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🐧 + 🍎) · curl.exe -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🪟)',[
 ['⏰ The token has expired','It was good, and its time ran out.',fix('Get a new token. Then let the script renew it before it runs out, or put the key\'s end date in a calendar.','','The first line says 200.'),/expired|\bexp\b/],
 ['📭 No key, or missing credentials','Your key never arrived. The header has another name than this API wants, or the key is empty.',fix('Look up the exact header in the API docs: it can be Authorization: Bearer, X-API-Key or something else. Then check that the variable with the key isn\'t empty.','printenv API_KEY | wc -c (🐧 + 🍎) · Test-Path Env:API_KEY (🪟)','The first line says 200.'),/missing|no (api )?(key|token|auth|credential)|not provided|required|empty/],
 ['🎯 Wrong audience, issuer or signature','The token is real, but it\'s for another system.',fix('Ask for a token for this API. Check the audience and the tenant, and use test keys with the test system and live keys with the live one.','','The first line says 200.'),/audience|issuer|signature/],
 ['❌ Invalid key or token','The key arrived, and the API doesn\'t accept it.','key',/invalid|incorrect|\bbad\b|wrong|unknown/],
 ['✅ 200, it works here','Your key is fine, so the script sends something else.',fix('Print what the script really sends, with the key hidden, and compare it with this call. Look for a space or line break in the key.','','The script gets the same 200.'),/\b20[0-4]\b|works/],
 ['🤷 Just 401, no reason','Then we test with a new key.','key',/just|nothing|no (reason|message)|\b401\b|unauthori[sz]ed/]]],
key:['Make a new key or token in the API\'s own console, and run the same call with it. Never paste the key here.','curl -i -H "Authorization: Bearer YOUR-NEW-TOKEN" https://api.example.com/v1/items (🐧 + 🍎) · curl.exe -i -H "Authorization: Bearer YOUR-NEW-TOKEN" https://api.example.com/v1/items (🪟)',[
 ['❌ Still 401','Then it isn\'t the key, it\'s how you send it, or where.',fix('Check three things in the API docs: the header name, the word in front of the key (Bearer, Basic, Token or none), and the address of the right region or test system. If all three are right, send the vendor the request ID and the time.','','The first line says 200.'),/still|same|\b401\b|^no\b|fail/],
 ['✅ The new key works','The old one was wrong, expired or turned off.',fix('🟠 Put the new key where the script reads it, best in a vault, and turn the old one off. Restart the job, so it doesn\'t keep the old one.','','The script runs with no 401.'),/works|\b20\d\b|^yes\b/]]],
k403:['403 means it knows you, but you aren\'t allowed. Run the call and read the message under the code. What does it say?','curl -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🐧 + 🍎) · curl.exe -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🪟)',[
 ['🧱 A web page, not an API answer','A firewall or proxy in between blocks you, not the API.',fix('Note the ID and the time on that page and send them to the team that runs the firewall or proxy.','','You get JSON back in place of a page.'),/<html|web page|cloudflare|proxy|blocked/],
 ['🎫 A scope, role or permission is missing','The account works, but it lacks one right.',fix('🟠 Give the account only the right that\'s named in the message. Then get a new token, because the old one doesn\'t have it yet.','','The first line says 200.'),/scope|role|permission|privilege|not authorized|insufficient/],
 ['📍 My IP address isn\'t allowed','The API only takes calls from a list of addresses.',fix('Find the public IP address of the machine that makes the call, and have it added to the allowlist.','curl https://checkip.amazonaws.com (🐧 + 🍎) · curl.exe https://checkip.amazonaws.com (🪟)','The first line says 200, from that machine.'),/\bip\b|allow ?list|white ?list/],
 ['🤷 Just Forbidden','Then we ask for something simpler with the same key.','simple',/\b403\b|just|forbidden|nothing|no reason/]]],
simple:['Try a call that everyone with a key may make, like the one for your own profile. Many APIs call it /me or /user.','curl -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/me (🐧 + 🍎) · curl.exe -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/me (🪟)',[
 ['❌ Also 403','The whole account is blocked or limited, not this one call.',fix('Look in the vendor\'s console: is the account active, is the plan right, is there an IP allowlist? If all is well, send the vendor the request ID and the time.','','The simple call says 200.'),/\b403\b|also|same|^no\b/],
 ['✅ 200','The key is good. It just may not do the first call.',fix('Look up in the API docs which scope or role the first call needs, and add only that one. Then get a new token.','','The first call says 200.'),/\b200\b|works|^yes\b/]]],
k404:['The server is there, but it doesn\'t know that address. What fits?','',[
 ['🔀 405, method not allowed','The address is right, but GET, POST, PUT or DELETE is the wrong one.',fix('Look in the docs, or at the Allow line in the answer: it lists what you can use. A redirect from http to https can also turn a POST into a GET.','','The call says 200 or 201.'),/405|method/],
 ['📍 404 on every call','The base address or the version is wrong.',fix('Compare the start of the address with the API docs: the host, the version like /v1 or /v2, and the region.','','A simple call says 200.'),/every|\ball\b/],
 ['🔎 404 on one item only','That item doesn\'t exist, or your account can\'t see it. Some APIs say 404 where others say 403.',fix('Ask for the list first and copy the ID from there. If it isn\'t in the list, your account has no access to it.','curl -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🐧 + 🍎)','The call with the ID from the list says 200.'),/\bone\b|item|\bid\b|only/]]],
k400:['It doesn\'t like what you send. Which code is it?','',[
 ['📨 415','The API doesn\'t know what kind of data it is.','json:hdr',/415|media type|content.type/],
 ['📋 422, or 400 with the name of a field','The JSON is fine, but one value isn\'t.',fix('The message names the field. Check its spelling, its type (12 is a number, "12" is text), and whether it is required.','','The code changes to 200 or 201.'),/422|field|required|unprocessable/],
 ['🧾 400','Often the JSON itself is broken.','json:valid',/400|bad request|json|parse/]]],
k429:['Too many calls. Look at the headers and the message: is there a Retry-After or a RateLimit line?','curl -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🐧 + 🍎) · curl.exe -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🪟)',[
 ['💳 It talks about quota, credits or billing','You didn\'t go too fast, your budget is used up.',fix('Look at the usage page in the vendor\'s console. Raise the limit or wait for the next period.','','The call says 200.'),/quota|credit|billing|budget/],
 ['🚫 No such line','Then slow down by yourself.',fix('Wait 1 second, then 2, then 4, and so on after each 429. Ask for more items per page, so you need fewer calls.','','The job finishes with no 429.'),/^no\b|none|not there|nothing/],
 ['⏲️ Yes, there is one','It tells you how long to wait.',fix('Let the script wait for that many seconds, then try again. Check that no second copy of the job is running.','','The job finishes with no 429.'),/retry.?after|ratelimit|^yes\b/]]],
k5:['The fault is on their side. Run the same call three times, a minute apart. What do you get?','curl -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🐧 + 🍎) · curl.exe -i -H "Authorization: Bearer YOUR-TOKEN" https://api.example.com/v1/items (🪟)',[
 ['🎲 Sometimes it works','They are overloaded or restarting.',fix('Try again with longer waits in between, and look at the vendor\'s status page.','','Ten calls in a row work.'),/sometimes|works|\b200\b/],
 ['📦 Only one call or one item fails','Something in that request makes their server fall over.',fix('Send a smaller or simpler version until it works. The part you took out last is the cause. Report it with the request ID.','','The call works with the simple version.'),/only|\bone\b/],
 ['❌ Every time','It\'s down, or broken for you.',fix('Look at the vendor\'s status page. If it says all is well, open a ticket with the request ID, the exact time and the call, without the key.','','The call says 200.'),/every|always|same|\b50\d\b|^yes\b/]]]},

json:{start:[[/unexpected token.{0,6}<|<html|<!doctype/,'html'],[/\b415\b|content.type/,'hdr'],[/null|undefined|wrong path|not found|empty|keyerror/,'path'],['valid']],
valid:['Save what was really sent or received as body.json, and let a tool read it.','python3 -m json.tool body.json (🐧 + 🍎) · Get-Content body.json -Raw | ConvertFrom-Json (🪟) · jq . body.json (🐧)',[
 ['🌍 It starts with <','That isn\'t JSON, it\'s a web page.','html',/<html|<!doctype|starts with <|unexpected token.{0,6}<|^<$/],
 ['📭 It\'s empty','There is nothing to read.',fix('An empty answer can be right: 204 means done, nothing to send. Let the script check for an empty answer before it reads it.','','The script runs through with an empty answer too.'),/empty|line 1 column 1 |unexpected end/],
 ['❌ An error with a line number','The mistake is on that line, or at the end of the line before.','syn',/line \d+|error|invalid|expecting|unexpected|parse/],
 ['✅ It prints my data','The JSON is good. So the value has another type or sits in another place.','path',/print|works|fine|^\{|^(ok|yes)\b/]]],
syn:['Look at that line. What\'s there?','',[
 ['💬 Single quotes','JSON only takes double quotes. This happens when Python prints a dictionary.',fix('Use double quotes. In Python, write it with json.dumps() and not with str().','','The tool prints your data.'),/single|^'|quote/],
 ['➕ A comma too many, or one missing','One comma between two items, none after the last.',fix('Fix the comma.','','The tool prints your data.'),/comma|^,/],
 ['🔤 True, None or NaN','Those are Python words. JSON knows true, false and null.',fix('Write it with json.dumps(), and replace NaN with null.','','The tool prints your data.'),/true|none|\bnan\b|false/],
 ['↩️ A line break or a \\ inside a text','They have to be escaped.',fix('Write a line break as \\n and a backslash as \\\\. A Windows path becomes C:\\\\Temp.','','The tool prints your data.'),/line ?break|backslash|\\|control character|escape/],
 ['✂️ It just stops','The text was cut off.',fix('Something limits the length: a log, a field or a request size. Get the whole text from the source.','','The last character is } or ].'),/stops|\bcut\b|\bend\b/]]],
html:['You got a web page in place of JSON. What does the page say?','curl -i https://api.example.com/v1/items (🐧 + 🍎) · curl.exe -i https://api.example.com/v1/items (🪟)',[
 ['🔐 A login page','Your key wasn\'t sent or isn\'t accepted.','api:k401',/log ?in|sign ?in|password/],
 ['📍 Not found','The address is wrong.','api:k404',/404|not found/],
 ['🧱 Blocked, or a proxy page','Something in between answers for the API.',fix('Send the ID and the time on that page to the team that runs the proxy or firewall.','','The first character is { or [.'),/block|proxy|denied|firewall/],
 ['🖥️ A server error','The API is down behind its web server.','api:k5',/50\d|error|gateway/]]],
path:['Print only the names at the top level. Is your field there?','jq keys body.json (🐧 + 🍎) · Get-Content body.json -Raw | ConvertFrom-Json | Get-Member -MemberType NoteProperty (🪟)',[
 ['📦 No, but I see data, value, items or results','Your field is one level deeper.',fix('Add that name to the path. If it\'s a list, take one item with [0], or loop over all.','jq \'.data[0]\' body.json (🐧 + 🍎)','jq prints the value you want.'),/data|"value"|items|results|deeper/],
 ['🔤 No, it has another name','The field was renamed, or it\'s written with other capitals.',fix('Use the new name. Capitals count: userId and userid are two fields.','','jq prints the value you want.'),/another|renamed|capital|^no\b/],
 ['⭕ Yes, but it\'s null','The field is there and has no value.',fix('Decide what should happen with an empty value, and give it a default.','jq \'.name // "none"\' body.json (🐧 + 🍎)','It works with a full and with an empty value.'),/null|empty/],
 ['🔢 Yes, with a value, and it still fails','Then the type is wrong: "12" is text, 12 is a number.',fix('Look at the type and turn it into the right one.','jq \'.score | type\' body.json (🐧 + 🍎) · jq \'.score | tonumber\' body.json (🐧 + 🍎)','The next step takes the value.'),/^yes\b|type|value/]],
 [/^\[|noteproperty/,'I see the names. Is your field one of them? Pick below.']],
hdr:['415 means the server doesn\'t know it\'s JSON. Try it with this header. What do you get?','curl -i -X POST -H "Content-Type: application/json" -d @body.json https://api.example.com/v1/items (🐧 + 🍎) · curl.exe -i -X POST -H "Content-Type: application/json" -d "@body.json" https://api.example.com/v1/items (🪟)',[
 ['❌ Still 415','This API wants another format.',fix('Look in the docs for the type it takes: some want application/x-www-form-urlencoded, or their own type like application/vnd.api+json.','','No more 415.'),/415|still|^no\b/],
 ['🧾 Now it says 400','The header is right, and now it reads your JSON.','valid',/400/],
 ['✅ With it, it works','The script forgot the header.',fix('Add Content-Type: application/json to the script or to the workflow step.','','No more 415.'),/works|\b20[01]\b|^yes\b/]]]},

cloud:{start:[[/aadsts|azure|entra|conditional access|service principal|client secret/,'az'],[/permission_denied|invalid_grant|\bgcp\b|google|service account/,'gcp'],[/assumerole|\bsts\b|trust/,'trust'],[/aws|\bs3\b|bucket|\barn\b|\biam\b|access ?denied|ec2|not authorized to perform/,'aws'],['which']],
which:['Which cloud is it?','',[
 ['🔶 AWS','First we check who you really are there.','aws',/aws|amazon/],
 ['🔷 Azure','Azure puts a code in the error, and that code names the cause.','az',/azure|entra|microsoft/],
 ['🟡 Google Cloud','First we check who you really are there.','gcp',/google|gcp/]]],
aws:['Who is really making the call? Run it on the machine that gets the error.','aws sts get-caller-identity',[
 ['📭 Unable to locate credentials','There is no login on this machine.',fix('Log in, or give the machine a role. On a server in AWS use a role, not a key.','aws configure list · aws sso login','get-caller-identity shows your role.'),/unable to locate|no credentials/],
 ['⏰ Expired token','The login was good, and its time ran out.',fix('Log in again. A script should use a role, which renews itself.','aws sso login','get-caller-identity shows your role.'),/expired/],
 ['❌ Invalid token or key','The access key is wrong, turned off or deleted.',fix('Check in IAM that the key is active. Better: replace it with a role.','aws configure list','get-caller-identity shows your role.'),/invalid|signaturedoesnotmatch/],
 ['🎭 Another account, user or role than I expected','That\'s the cause: the right rights are on someone else.',fix('Use the right profile or role. An old AWS_ACCESS_KEY_ID in the environment wins over your profile, so look for that first.','aws configure list · aws sts get-caller-identity --profile YOUR-PROFILE','get-caller-identity shows the right one.'),/another|wrong|different|unexpected/],
 ['✅ The right one','Good. So this identity lacks a permission, or a rule blocks it.','awswhy',/right|correct|expected|^yes\b/]],
 [/arn:aws/,'I see the identity. Is that the account and role you expect? Pick below.']],
awswhy:['Read the full AccessDenied message. AWS often says why. Which words are in it?','',[
 ['🚫 Explicit deny in a service control policy','A rule for the whole organization blocks it. No permission on your role can change that.',fix('Ask the team that runs AWS Organizations. Send them the action, the Region and the role.','','The same action works.'),/service control|\bscp\b/],
 ['🧱 A permissions boundary','The role has a ceiling, and this action is above it.',fix('🟠 Have the action added to the boundary too, not only to the role.','','The same action works.'),/boundary/],
 ['🤝 Not authorized to perform: sts:AssumeRole','You can\'t become that role. That\'s about trust.','trust',/assumerole/],
 ['🪣 A resource-based policy','The bucket, key or queue itself says no.',fix('🟠 Look at the policy on that resource. For S3 that\'s the bucket policy, and for an encrypted bucket also the KMS key.','aws s3api get-bucket-policy --bucket YOUR-BUCKET --query Policy --output text','The same action works.'),/resource-based|bucket policy|\bkms\b/],
 ['🕳️ No identity-based policy allows it','Nobody gave the role this action.',fix('🟠 Add only this action, on only this resource, to the role.','aws iam list-attached-role-policies --role-name YOUR-ROLE','The same action works.'),/identity-based/],
 ['🤷 Only Access Denied','Then we let AWS test it.','sim',/only|just|access ?denied|nothing/]]],
sim:['Ask AWS if the role may do it. Put in the role, the action and the resource.','aws iam simulate-principal-policy --policy-source-arn YOUR-ROLE-ARN --action-names s3:GetObject --resource-arns YOUR-RESOURCE-ARN --query "EvaluationResults[].EvalDecision"',[
 ['🕳️ implicitDeny','Nobody gave this permission.',fix('🟠 Add only this action, on only this resource, to the role.','','The same action works.'),/implicitdeny/],
 ['🚫 explicitDeny','A rule forbids it, and a Deny always wins.',fix('Look for "Effect": "Deny" in the policies of the role and its groups. If there is none, it comes from the organization.','aws iam list-attached-role-policies --role-name YOUR-ROLE','The same action works.'),/explicitdeny/],
 ['✅ allowed','The role is fine, so the resource says no.',fix('Look at the policy on the resource itself: the bucket policy, and the KMS key if it\'s encrypted. For a bucket in another account, both sides must allow it.','aws s3api get-bucket-policy --bucket YOUR-BUCKET --query Policy --output text','The same action works.'),/allowed/]]],
trust:['Look at who may use the role: the trust policy.','aws iam get-role --role-name YOUR-ROLE --query Role.AssumeRolePolicyDocument',[
 ['🚫 My identity isn\'t in it','The role doesn\'t trust you.',fix('🟠 Add the ARN of the caller as Principal in the trust policy.','aws sts get-caller-identity','aws sts assume-role gives you credentials.'),/\bnot\b|isn'?t|missing|^no\b/],
 ['🎫 It asks for an ExternalId','A vendor\'s tool must send the exact same external ID.',fix('Compare the external ID in the trust policy with the one in the tool. Every character counts.','','The tool connects.'),/external ?id/],
 ['✅ My identity is in it','The role trusts you. Now your own side has to allow it too.',fix('🟠 Give the caller the permission sts:AssumeRole on the ARN of that role.','','aws sts assume-role gives you credentials.'),/^yes\b|is in|listed/]],
 [/principal/,'I see the trust policy. Is your identity under Principal? Pick below.']],
az:['Azure puts a code in the message. Which one do you see? You can paste the whole error.','',[
 ['⏰ AADSTS7000222','The client secret has expired.',fix('🟠 Make a new secret in the app registration, put it in the tool, and set a reminder before its end date.','az ad app credential list --id YOUR-APP-ID --query "[].{name:displayName, expires:endDateTime}" --output table','The sign-in log in Entra shows success.'+ENTRA),/7000222|secret.*expired/],
 ['❌ AADSTS7000215','The client secret is wrong. Often the secret\'s ID was copied in place of its value.',fix('Copy the Value of the secret, not its ID. Azure shows it only once, so make a new one if it\'s gone.','','The sign-in log in Entra shows success.'+ENTRA),/7000215|invalid client secret/],
 ['🔎 AADSTS700016 or 90002','The app or the tenant isn\'t found.',fix('Compare the client ID and the tenant ID in the tool with the app registration.','az account show','The sign-in log in Entra shows success.'+ENTRA),/700016|90002/],
 ['✋ AADSTS65001','Nobody agreed to the app\'s permissions yet.',fix('🟠 An admin opens the app, API permissions, and clicks Grant admin consent.','','The sign-in log in Entra shows success.'+ENTRA),/65001|consent/],
 ['🚫 AADSTS53003','A Conditional Access policy blocks the sign-in.',fix('Open the failed sign-in in the Entra sign-in logs and look at the Conditional Access tab: it names the policy. Ask its owner before anyone changes it.','','The sign-in log in Entra shows success.'+ENTRA),/53003|conditional access/],
 ['📱 AADSTS50076 or 50079','It asks for MFA, and a script can\'t do that.',fix('Use a managed identity or an app registration for scripts, not a person\'s account.','','The script signs in by itself.'),/50076|50079|\bmfa\b|multi-?factor/],
 ['🔒 AADSTS50126 or 50053','The password is wrong (50126), or the account is locked (50053).','windows:acct',/50126|50053/],
 ['🛡️ AuthorizationFailed, or 403','You\'re signed in, but the role is missing.','rbac',/authorizationfailed|\b403\b|does not have authorization/],
 ['🔢 Another AADSTS code','Microsoft explains every code.',fix('Look the number up on login.microsoftonline.com/error, then find the same sign-in in the sign-in logs of Entra.','','The sign-in log in Entra shows success.'+ENTRA),/aadsts/]]],
rbac:['Which roles does the app or user have?','az role assignment list --assignee YOUR-APP-ID --all --output table',[
 ['📭 Empty','It has no role at all.',fix('🟠 Give it the smallest role that fits, on the smallest scope: the resource first, then the resource group. It can take some minutes.','','The same action works.'),/empty|none|nothing|^no\b|^\[\]/],
 ['📍 A role, but on another resource','It\'s allowed somewhere else.',fix('🟠 Add the role on the right subscription, resource group or resource.','','The same action works.'),/another|elsewhere|wrong/],
 ['✅ The right role in the right place','Then it needs a data role, or the role is brand new.',fix('Owner and Contributor don\'t read the data in storage or a key vault: for that you need a role like Storage Blob Data Reader or Key Vault Secrets User. A new role needs some minutes, then sign in again.','','The same action works.'),/right|correct|^yes\b/]],
 [/principal|contributor|owner|reader|scope/,'I see roles. Look at the scope: is it the resource you need? Pick below.']],
gcp:['Who is really making the call? Look at the account with the star, and at the project.','gcloud auth list · gcloud config list',[
 ['📭 No account','There is no login on this machine.',fix('Log in. On a server in Google Cloud, attach a service account to the machine.','gcloud auth login','gcloud auth list shows your account with a star.'),/no credentialed|none|nothing|^no\b/],
 ['🎭 The wrong account or project','That\'s the cause: the rights are on another account or project.',fix('Switch to the right one.','gcloud config set account YOUR-ACCOUNT · gcloud config set project YOUR-PROJECT','The same action works.'),/wrong|another|different/],
 ['✅ The right one','Then we read the error.','gcpwhy',/right|correct|^yes\b/]],
 [/active|\*|project/,'I see the active account. Is it the right one, in the right project? Pick below.']],
gcpwhy:['Which words are in the error?','',[
 ['🔌 The API has not been used, or is disabled','The API is turned off in that project.',fix('🟠 Turn it on, and wait a few minutes.','gcloud services list --enabled · gcloud services enable SERVICE.googleapis.com','The same action works.'),/not been used|disabled/],
 ['⏰ invalid_grant','The key is deleted or turned off, or the clock is wrong.',fix('See if the key is still in the list. If not, make a new one, or better: use workload identity with no key at all. Check the clock too.','gcloud iam service-accounts keys list --iam-account SA-EMAIL · date (🐧 + 🍎)','The same action works.'),/invalid_grant|\bjwt\b|signature/],
 ['🚫 Organization policy, or constraint','A rule for the whole organization blocks it.',fix('Send the name of the constraint to the team that runs the organization.','gcloud org-policies list --project YOUR-PROJECT','The same action works.'),/organization policy|org policy|constraint/],
 ['🛡️ PERMISSION_DENIED, or 403','A role is missing. The message names the permission.',fix('🟠 Add the smallest role that has that permission, on that project.','gcloud projects get-iam-policy YOUR-PROJECT --flatten="bindings[].members" --filter="bindings.members:YOUR-ACCOUNT" --format="table(bindings.role)"','The same action works.'),/permission|\b403\b|denied/]]]},

kerberos:{start:[[/skew|clock|time/,'time'],[/\bspn\b|principal/,'spn'],['tick']],
tick:['Try the login once, then look at your tickets.','klist (🪟 + 🐧 + 🍎)',[
 ['📭 No tickets','You didn\'t get a ticket at all. The first suspect is always the clock.','time',/cached tickets: \(0\)|no (tickets|credentials)|empty|^(no|none|nothing)\b/],
 ['⏰ The tickets have expired','Old tickets are refused.',fix('Get a new one.','klist purge (🪟) · kinit user@COMPANY.COM (🐧 + 🍎)','klist shows a ticket with an end time in the future.'),/expired/],
 ['✅ A ticket for my service','Kerberos did its part. The service refuses you for another reason.',fix('Clear the tickets and log in again, in case your groups changed. If it still fails, look in the log of the service itself: it\'s about rights, not about Kerberos.'+SERVICE,'klist purge (🪟) · kdestroy (🐧 + 🍎)','The login works with a fresh ticket.'),/^yes\b|a ticket for my service|http\/|cifs\/|host\/|mssqlsvc\//],
 ['🎟️ Only krbtgt, no ticket for my service','You\'re logged in to the domain, but the service has no ticket. That\'s the SPN.','spn',/krbtgt/]]],
time:['Compare your clock with the domain controller. More than 5 minutes apart, and every ticket is refused.','w32tm /stripchart /computer:YOUR-DC /samples:3 /dataonly (🪟) · chronyc tracking (🐧)',[
 ['❌ More than 5 minutes (300 seconds) off','That\'s the cause.',fix('Sync the clock. On a virtual machine, also check that the host doesn\'t set its own time.','w32tm /resync /rediscover (🪟) · sudo chronyc makestep (🐧)','The difference is under a second, and the login works.'),function(t){return offset(t)>300||/skew too great|ap_err_skew/.test(t)||/^(yes|more)\b|minutes.* off|too (big|much)/.test(t)}],
 ['🚫 An error, or no time source','The time service is stopped or can\'t reach the domain controller (UDP port 123).',fix('Start the time service and sync again.','Start-Service w32time (🪟) · w32tm /resync (🪟) · sudo systemctl restart chronyd (🐧)','The command shows a small difference.'),/error|0x800|not running|not synchronised|cannot|refused|stopped/],
 ['✅ Only seconds, or less','The clock is fine. Next: can you find the domain controller?','kdc',function(t){return offset(t)<=300||/^no\b|seconds|fine|same|small|less/.test(t)}]]],
kdc:['Can this machine find the domain controllers? Put in your own domain.','nslookup -type=SRV _kerberos._tcp.company.com (🪟 + 🐧)',[
 ['🚫 Not found','This machine asks the wrong DNS server.','dns:inside',NONAME],
 ['⏳ Timed out','The DNS server doesn\'t answer.','dns:resolver',NODNS],
 ['✅ A list of servers','Good. Next: the account.','acct',/svr hostname|service =|list|^yes\b/]]],
acct:['How is the account doing?','Get-ADUser USERNAME -Properties LockedOut,Enabled,PasswordExpired | Format-List Enabled,LockedOut,PasswordExpired (🪟) · net user USERNAME /domain (🪟)',[
 ['🔒 LockedOut: True','The account is locked. First find out what locks it.','windows:lock',/lockedout ?: ?true|^locked|is locked/],
 ['🚫 Enabled: False','The account is turned off.',fix('Ask why before you turn it on. A leaver\'s account stays off.','Enable-ADAccount USERNAME (🪟)','The login works.'),/enabled ?: ?false|account active +no|disabled/],
 ['⏰ PasswordExpired: True','The password has run out.',fix('Set a new password, and change it in everything that uses this account.','','The login works with the new password.'),/passwordexpired ?: ?true|^expired|has expired/],
 ['✅ All good','The account is fine. So the service\'s name (SPN) is next.','spn',/enabled ?: ?true|account active +yes|good|fine|^(ok|yes)\b/]]],
spn:['Who owns the name of the service? Use the exact name that people type.','setspn -Q HTTP/webserver.company.com (🪟)',[
 ['🚫 No such SPN found','Nobody has that name, so nobody gets a ticket for it.',fix('🟠 Add it to the account that runs the service. An alias may need its own SPN too.','setspn -S HTTP/webserver.company.com DOMAIN\\SERVICE-ACCOUNT (🪟)','Clear the tickets, log in again: klist shows a ticket for the service.'),/no such spn|not found|nobody|^no\b/],
 ['👯 Two accounts, or the wrong one','The ticket is made for the wrong account, and the service can\'t open it.',fix('🟠 Remove it from the wrong account, and keep it on the one that runs the service.','setspn -X (🪟) · setspn -D HTTP/webserver.company.com DOMAIN\\WRONG-ACCOUNT (🪟)','setspn -X finds 0 groups of duplicate SPNs.'),/two|duplicate|wrong|another/],
 ['✅ One account, the right one','The name is fine. Then the service itself can\'t open the ticket.',fix('On Linux, the keytab may have an old password: make a new one and compare the version number (KVNO). On Windows, restart the service after a password change.','sudo klist -kte /etc/krb5.keytab (🐧) · kvno HTTP/webserver.company.com (🐧)','The numbers are the same, and the login works.'),/right|one account|correct|^yes\b/]],
 [/existing spn found|cn=/,'The SPN exists. Is that the account that runs the service, and the only one? Pick below.']]},

windows:{start:[[/lock|4740/,'lock'],[/4625|0xc0000/,'log'],[/winrm|enter-pssession|5985/,'winrm'],[/\brdp\b|remote desktop|mstsc|3389/,'rdp'],[/password|disabled|expired|account/,'acct'],['ask']],
ask:['What fails on Windows?','',[
 ['🖥️ Remote Desktop','We start with its port.','rdp',/remote desktop|rdp/],
 ['⚙️ PowerShell remoting or a tool (WinRM)','We ask WinRM if it\'s there.','winrm',/winrm|powershell|\btool\b/],
 ['🔒 The account keeps locking','We look for the computer that uses the old password.','lock',/lock/],
 ['🔐 The login is refused','We ask Active Directory how the account is doing.','acct',/log ?in|password|refused|denied/],
 ['🛠️ A service doesn\'t start','The System log of Windows says why.','svc',/service|start/]]],
lock:['Run this on the domain controller. Caller Computer Name tells you where the wrong password comes from.','Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4740} -MaxEvents 10 | Format-List TimeCreated, Message (🪟)',[
 ['🚫 No events were found','You\'re on the wrong domain controller. The one with the PDC role has them all.',fix('Find the PDC and run the same command there.','netdom query fsmo (🪟) · Get-ADDomain | Select-Object PDCEmulator (🪟)','You see events with number 4740.'),/no events|^(no|none|nothing)\b/],
 ['🙅 Access is denied','Reading the Security log needs admin rights.',fix('Open PowerShell with Run as administrator, or ask a domain admin to run it.','','You see events with number 4740.'),/denied|unauthorized/],
 ['📧 A mail, VPN or web server, or it\'s empty','The password comes from outside: a phone, a mail app or a saved Wi-Fi login.',fix('On the phone and the tablet, delete the old password in Mail, Wi-Fi and VPN and type the new one. Look in the login log of that mail, VPN or web server for the address of the device.\n📍 Exchange and other Windows servers: Event Viewer > Windows Logs > Security, event 4625. VPN: its admin page, under Logs.','','No new 4740 for an hour.'),/mail|exchange|\bvpn\b|empty|blank|web server|phone/],
 ['💻 The name of a computer','That computer still uses the old password.','src',/caller computer name: ?\S+|name|computer|^yes\b/]]],
src:['On that computer, look for the account in services, tasks and saved passwords. Where is it?','Get-CimInstance Win32_Service | Where-Object StartName -like "*USERNAME*" | Select-Object Name, StartName (🪟) · schtasks /query /v /fo csv | Select-String USERNAME (🪟) · cmdkey /list (🪟)',[
 ['🤷 None of them','Then it\'s an old session or a mapped drive.',fix('Log off old sessions of that user and reconnect mapped drives. Then unlock the account.','quser (🪟) · net use (🪟) · Unlock-ADAccount USERNAME (🪟)','No new 4740 for an hour.'),/^(no|none|nothing)\b/],
 ['⚙️ A service','It starts with the old password.',fix('🟠 Open services.msc, put the new password on the Log On tab and restart the service. Then unlock the account.','Unlock-ADAccount USERNAME (🪟)','No new 4740 for an hour.'),/service|startname/],
 ['🗓️ A scheduled task','It runs with the old password.',fix('🟠 Open Task Scheduler, open the task, save it with the new password, and unlock the account.','Unlock-ADAccount USERNAME (🪟)','No new 4740 for an hour.'),/task/],
 ['🔑 A saved password','Windows sends the old one by itself.',fix('Delete the saved password, and unlock the account.','cmdkey /delete:TARGET (🪟) · Unlock-ADAccount USERNAME (🪟)','No new 4740 for an hour.'),/saved|target|cmdkey|credential/]]],
rdp:['Can you reach the Remote Desktop port?','Test-NetConnection server -Port 3389 (🪟) · nc -zv server 3389 (🐧 + 🍎)',[
 ['🧭 Name resolution failed','The name is the problem, not Remote Desktop.','dns:fwd',/resolution|not resolve|unknown host/],
 ['🚪 Refused','The server is up, but Remote Desktop isn\'t listening.','rdpon',REFUSED],
 ['❌ False, or timed out','Remote Desktop is off, or a firewall blocks it.','rdpon',SHUT],
 ['✅ True, or open','The door is open, so read the message in the window.','rdpmsg',OPEN]]],
rdpon:['On the server, or through its console: is Remote Desktop running and turned on? For the second command, 0 means on and 1 means off.','Get-Service TermService (🪟) · Get-ItemProperty "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name fDenyTSConnections (🪟)',[
 ['⏹️ TermService is Stopped','The service is off.',fix('🟠 Start it.','Start-Service TermService (🪟)','The port test says True.'),/stopped/],
 ['🚫 fDenyTSConnections is 1','Remote Desktop is turned off.',fix('🟠 Turn it on in Settings, System, Remote Desktop. If it turns off again by itself, a group policy does it.','gpresult /h report.html (🪟)','The port test says True.'),/fdenytsconnections (is|:) ?1|^1$|\boff\b/],
 ['✅ Running, and 0','It\'s on, so the firewall is next.','rdpfw',/fdenytsconnections (is|:) ?0|running|^0$|^yes\b/]]],
rdpfw:['Are the Remote Desktop firewall rules on?','Get-NetFirewallRule -DisplayGroup "Remote Desktop" | Select-Object DisplayName, Enabled, Profile (🪟)',[
 ['❌ False','Windows itself blocks it.',fix('🟠 Turn the rules on. Never open Remote Desktop to the whole internet.','Enable-NetFirewallRule -DisplayGroup "Remote Desktop" (🪟)','The port test says True.'),/false|^no\b/],
 ['✅ True','The server lets you in. So a firewall on the way blocks it.','ot-network:path',/true|^yes\b/]]],
rdpmsg:['Connect again. What does the window say?','mstsc /v:server (🪟)',[
 ['🔑 The logon attempt failed, or your credentials did not work','The server is fine, it\'s the login. First write the user as DOMAIN\\name.','acct',/credentials did not|logon attempt|password/],
 ['🚫 Not authorized for remote login','The account is good, but it isn\'t allowed on this server.',fix('🟠 Add the user to the group Remote Desktop Users on that server.','Add-LocalGroupMember -Group "Remote Desktop Users" -Member DOMAIN\\USERNAME (🪟)','The desktop opens.'),/not authorized|right to sign in|denied/],
 ['🔐 Network Level Authentication, or CredSSP','The two computers don\'t agree on the login method. Often one misses updates, or the domain can\'t be reached.',fix('Install the Windows updates on both. Then check that the server can reach a domain controller.','nltest /sc_verify:company.com (🪟)','The desktop opens.'),/network level|\bnla\b|credssp|encryption oracle/],
 ['🎫 No license servers','The server\'s Remote Desktop licenses ran out or can\'t be reached.',fix('Get in once with /admin, and check the license server.','mstsc /v:server /admin (🪟)','A normal login works.'),/licen[sc]e/],
 ['⚫ A black screen','You\'re in, but the desktop hangs.',fix('Press Ctrl + Alt + End and open Task Manager, then run explorer.exe. If that doesn\'t help, log the old session off.','quser /server:server (🪟)','The desktop shows.'),/black|blank|hang/]]],
winrm:['Does WinRM answer?','Test-WSMan server (🪟) · Test-NetConnection server -Port 5985 (🪟)',[
 ['🙅 Access is denied','WinRM works, but the account may not use it.','admin',/denied/],
 ['❌ It can\'t connect','WinRM is off, or the port is blocked.','wsvc',/cannot|can'?t|false|failed|unable|timed? ?out|refused|^no\b/],
 ['✅ ProductVendor : Microsoft','WinRM answers, so it\'s about the account.','admin',/productvendor|wsmid|true|^yes\b/]]],
wsvc:['On the server: is the service running?','Get-Service WinRM (🪟)',[
 ['⏹️ Stopped','That\'s the cause.',fix('🟠 Turn it on. This also makes the firewall rule. For many servers, use a group policy.','winrm quickconfig (🪟)','Test-WSMan server shows ProductVendor.'),/stopped|^no\b/],
 ['✅ Running','The service is there, so the port is blocked.',fix('🟠 Allow port 5985 (or 5986 with HTTPS) from the machine that connects, on this server and on the firewall in between.','Enable-NetFirewallRule -DisplayGroup "Windows Remote Management" (🪟)','Test-NetConnection server -Port 5985 says True.'),/running|^yes\b/]]],
acct:['How is the account doing in Active Directory?','Get-ADUser USERNAME -Properties LockedOut,Enabled,PasswordExpired | Format-List Enabled,LockedOut,PasswordExpired (🪟) · net user USERNAME /domain (🪟)',[
 ['🔒 LockedOut: True','Unlocking helps for a minute. First find out what locks it.','lock',/lockedout ?: ?true|^locked|is locked/],
 ['🚫 Enabled: False','The account is turned off.',fix('Ask why before you turn it on. A leaver\'s account stays off.','Enable-ADAccount USERNAME (🪟)','The login works.'),/enabled ?: ?false|account active +no|disabled/],
 ['⏰ PasswordExpired: True','The password has run out.',fix('Set a new password, and change it in everything that uses this account.','','The login works with the new password.'),/passwordexpired ?: ?true|^expired|has expired/],
 ['🔎 Cannot find an object','There is no user with that name in this domain.',fix('Check the spelling and the domain. Search by the real name.','Get-ADUser -Filter "Name -like \'*LASTNAME*\'" (🪟)','You find the user, and the login works with that name.'),/cannot find|could not be found|not found/],
 ['✅ All good','The account is fine. So the Security log of the server has the reason.','log',/enabled ?: ?true|account active +yes|good|fine|^(ok|yes)\b/]]],
admin:['Is the account an administrator on that server?','net localgroup administrators (🪟)',[
 ['🚫 It isn\'t in the list','That\'s why it\'s refused.',fix('🟠 Add the account, or better a group it\'s in. For WinRM alone, the group Remote Management Users is enough.','Add-LocalGroupMember -Group "Remote Management Users" -Member DOMAIN\\USERNAME (🪟)','The action works.'),/\bnot\b|isn'?t|^no\b|missing/],
 ['✅ It\'s in the list','The rights are there. The Security log of that server knows more.','log',/^yes\b|in the list|listed/]],
 [/members|alias name/,'I see the members. Is your account, or a group it\'s in, one of them? Pick below.']],
log:['On the server you log in to: the last failed logins, from its Security log. Look for Sub Status.\n📍 Without a command: Event Viewer > Windows Logs > Security, event 4625.','Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4625} -MaxEvents 5 | Format-List TimeCreated, Message (🪟)',[
 ['🔑 0xC000006A','The user is right, the password is wrong.',fix('Type it once by hand. If that works, the tool has an old password saved: change it there.','','Event 4624 (success) shows up.'),/0xc000006a/],
 ['👤 0xC0000064','That user doesn\'t exist there.',fix('Check the spelling, and write DOMAIN\\ in front. Without it, Windows may look for a local user.','','Event 4624 (success) shows up.'),/0xc0000064/],
 ['🔒 0xC0000234','The account is locked.','lock',/0xc0000234/],
 ['🚫 0xC0000072','The account is turned off.',fix('Ask why before you turn it on.','Enable-ADAccount USERNAME (🪟)','Event 4624 (success) shows up.'),/0xc0000072/],
 ['⏰ 0xC0000071 or 0xC0000193','The password (71) or the account (193) has expired.',fix('Set a new password or a new end date.','','Event 4624 (success) shows up.'),/0xc0000071|0xc0000193/],
 ['🎫 0xC000015B','The account may not log in this way on this server.',fix('🟠 A policy decides that. For a service, give it "Log on as a service". For Remote Desktop, "Allow log on through Remote Desktop Services".','secpol.msc (🪟)','Event 4624 (success) shows up.'),/0xc000015b/],
 ['⏱️ 0xC0000133','The clocks are too far apart.','kerberos:time',/0xc0000133/],
 ['🚫 No events were found','The login never arrived at this server.','ot-network:port',/no events|^(no|none|nothing)\b/]]],
svc:['What did it write when it stopped?','Get-WinEvent -FilterHashtable @{LogName=\'System\'; ProviderName=\'Service Control Manager\'} -MaxEvents 10 | Format-List TimeCreated, Id, Message (🪟)',[
 ['🔑 A logon failure (1069 or 7038)','The password of its account is wrong or expired.',fix('🟠 Open services.msc, put the right password on the Log On tab, and start it.','Start-Service SERVICE-NAME (🪟)','Get-Service says Running.'),/logon failure|1069|7038|7041|password/],
 ['🔗 It depends on another service (7001)','That other service is down.',fix('Start that one first. The event names it.','Get-Service SERVICE-NAME -RequiredServices (🪟)','Both say Running.'),/depend|7001/],
 ['💥 It ended unexpectedly (7031 or 7034)','The program crashed.',fix('Read its error in the Application log (📍 Event Viewer > Windows Logs > Application), and send it to the vendor with the time and the version.','Get-WinEvent -FilterHashtable @{LogName=\'Application\'; Level=2} -MaxEvents 5 | Format-List TimeCreated, ProviderName, Message (🪟)','It still runs after an hour.'),/unexpected|7031|7034|crash/],
 ['⏳ It didn\'t respond in time (7000 or 7009)','It needs too long to start, or a file is missing.',fix('Start it by hand and watch. If it starts now, set it to Automatic (Delayed Start).','Start-Service SERVICE-NAME (🪟)','It runs after a restart.'),/in time|7000|7009|timely/]]]},

linux:{start:[[/publickey|authorized_keys|ssh key/,'key'],[/host key|identification has changed/,'host'],[/refused/,'svc'],[/sudo/,'sudo'],[/time[sd]? ?out|reach|\b22\b/,'port'],[/password|locked|expired|account/,'acct'],['ssh']],
ssh:['Try the login with -v, so SSH tells us where it stops. Look at the last lines.','ssh -v user@server (🐧 + 🍎 + 🪟)',[
 ['🧭 Could not resolve hostname','The name is the problem.','dns:fwd',/could not resolve|not known/],
 ['⏳ Connection timed out','You don\'t reach the server.','port',/timed? ?out|no route/],
 ['🚪 Connection refused','The server is up, but SSH doesn\'t answer.','svc',REFUSED],
 ['🪪 Host identification has changed','The server isn\'t the one your computer remembers.','host',/identification|host key verification/],
 ['🔐 Permission denied, please try again','SSH works. It\'s the password or the account.','acct',/try again|denied \([^)]*password/],
 ['🔑 Permission denied (publickey)','SSH works. It doesn\'t like your key.','key',/denied|publickey/],
 ['✂️ Connection closed or reset','The server ends it by itself, so its login log knows why.','log',/closed|reset/]]],
port:['Can you reach port 22?','nc -zv server 22 (🐧 + 🍎) · Test-NetConnection server -Port 22 (🪟)',[
 ['🚪 Refused','The server is up, but SSH doesn\'t listen there.','svc',REFUSED],
 ['⏳ Timed out, or False','Something blocks the way.','ot-network:path',SHUT],
 ['✅ Open, or True','The way is free, so we look at the login itself.','ssh',OPEN]]],
svc:['On the server, through its console: is SSH running? On Ubuntu the service is called ssh.','systemctl status sshd (🐧 Red Hat) · systemctl status ssh (🐧 Ubuntu)',[
 ['💥 Failed, or inactive','It\'s off. Let\'s see if its settings are the reason.','conf',/inactive|failed|dead|could not be found|^no\b|stopped/],
 ['✅ Active (running)','It runs, so maybe it listens on another port.','lis',/running|^yes\b/]]],
conf:['Let SSH check its own settings file.','sudo sshd -t (🐧)',[
 ['✅ Nothing, no error','The settings are fine. It just isn\'t running.',fix('🟠 Start it, and let it start with the server.','sudo systemctl enable --now sshd (🐧 Red Hat) · sudo systemctl enable --now ssh (🐧 Ubuntu)','The port test says open.'),/nothing|no error|^(no|ok|empty|none)\b/],
 ['❌ An error with a line number','One line in the settings is wrong.',fix('🟠 Fix that line, check again, and start SSH. Keep your current session open until a second one works.','sudo nano /etc/ssh/sshd_config (🐧) · sudo sshd -t (🐧) · sudo systemctl start sshd (🐧)','A second login works.'),/line \d+|error|\bbad\b|unsupported|no hostkeys/]]],
lis:['On which port does it listen?','sudo ss -tlnp | grep ssh (🐧)',[
 ['🔢 Not 22','You knock on the wrong door.',fix('Use the port you see there.','ssh -p 2222 user@server (🐧 + 🍎 + 🪟)','The login works.'),/\bnot\b|another|other|:(?!22\b)\d{3,5} .*sshd/],
 ['✅ 22','SSH is ready, so the server\'s firewall blocks you.','ot-network:fw',/\b22\b|^yes\b/]]],
host:['Was the server rebuilt, or did it get another IP address?','',[
 ['⚠️ No, nobody changed it','Stop here: someone could sit in between.',fix('Don\'t log in and don\'t type a password. Ask the owner of the server for its fingerprint, and tell the security team if it doesn\'t match.','','The owner\'s fingerprint and the one you see are the same.'),/^no\b|nobody|don'?t know/],
 ['✅ Yes, I know about it','Then the warning is right and harmless.',fix('Remove the old fingerprint and connect again. Compare the new one with the server\'s before you say yes.','ssh-keygen -R server (🐧 + 🍎 + 🪟)','The login works with no warning.'),/^yes\b|rebuilt|\bnew\b/]]],
key:['On the server, log in another way as that user and look at the rights of the key files.','ls -la ~/.ssh (🐧)',[
 ['🚫 No such file, or no authorized_keys','Your key was never put there.',fix('Copy your public key (the file that ends in .pub) to the server.','ssh-copy-id user@server (🐧 + 🍎)','The login works with no password.'),/no such file|not there|missing|^(no|none|empty)\b/],
 ['⚠️ Not drwx------ and -rw-------','SSH ignores key files that others can change.',fix('Set the rights: 700 for the folder, 600 for the file. The home folder must not be writable for others.','chmod 700 ~/.ssh (🐧) · chmod 600 ~/.ssh/authorized_keys (🐧) · chmod go-w ~ (🐧)','The login works with no password.'),/^not\b|-rw-rw-|777|666|wrong|different|others/],
 ['✅ They look like that','The files are fine. Then we compare the keys.','which',/look like|-rw------- .*authorized_keys|^(yes|ok|right)\b/]],
 [/authorized_keys|drwx/,'I see the files. Is the first line drwx------ and the one with authorized_keys -rw-------? Pick below.']],
which:['Which key does your computer send? Look for Offering public key.','ssh -v user@server (🐧 + 🍎 + 🪟)',[
 ['🎭 Another key than the one on the server','You send the wrong key.',fix('Name the right one, and write it in ~/.ssh/config so you don\'t have to type it.','ssh -i ~/.ssh/RIGHT-KEY user@server (🐧 + 🍎 + 🪟)','The login works.'),/another|wrong|different/],
 ['📭 No key is offered','Your computer has no key ready.',fix('Name the key, or load it.','ssh -i ~/.ssh/YOUR-KEY user@server (🐧 + 🍎 + 🪟) · ssh-add ~/.ssh/YOUR-KEY (🐧 + 🍎)','The login works.'),/^(no|none|nothing)\b|not offered/],
 ['✅ The right key, and still denied','The user name may be wrong. If not, the login log of the server knows why.','log',/right|same|correct|^yes\b/]],
 [/offering public key/,'I see the key it sends. Is it the one that is in authorized_keys on the server? Pick below.']],
acct:['On the server: does the user exist, and is the account open?','id USERNAME (🐧) · sudo passwd -S USERNAME (🐧) · sudo chage -l USERNAME (🐧)',[
 ['🔎 No such user','The server doesn\'t know that user. If it\'s a domain user, the link to Active Directory is broken.','ad-bridging:sssd',/no such user|unknown user|doesn'?t exist/],
 ['🔒 L or LK after the name','The account is locked.',fix('Find out why first. Then unlock it.','sudo passwd -u USERNAME (🐧)','passwd -S shows P or PS, and the login works.'),/ (l|lk) (\d|after)|locked/],
 ['⏰ The password or the account has expired','Its time ran out.',fix('Set a new password, or a new end date for the account.','sudo passwd USERNAME (🐧) · sudo chage -E -1 USERNAME (🐧)','The login works.'),/expired|must be changed/],
 ['✅ All fine','The account is good. The login log of the server has the reason.','log',/ (p|ps) \d|fine|good|^(ok|yes)\b/]],
 [/expires|uid=/,'I see the account. Is an end date in the past, or is all of it fine? Pick below.']],
log:['On the server, look at the last lines of the login log.\n📍 As a file: /var/log/secure on Red Hat, /var/log/auth.log on Ubuntu.','sudo journalctl -u sshd -n 30 --no-pager (🐧 Red Hat) · sudo journalctl -u ssh -n 30 --no-pager (🐧 Ubuntu)',[
 ['🚫 Not allowed because not listed in AllowUsers','SSH has its own guest list.',fix('🟠 Add the user or the group to AllowUsers or AllowGroups in the settings, check them, and reload.','sudo sshd -t (🐧) · sudo systemctl reload sshd (🐧)','The login works.'),/allowusers|allowgroups|not allowed because/],
 ['⚠️ Bad ownership or modes','The rights on the key files or the home folder are too open.',fix('Set the rights: 700 for the folder, 600 for the file. The home folder must not be writable for others.','chmod 700 ~/.ssh (🐧) · chmod 600 ~/.ssh/authorized_keys (🐧) · chmod go-w ~ (🐧)','The login works.'),/bad ownership|modes/],
 ['👤 Invalid user','The name is spelled wrong or doesn\'t exist there.','acct',/invalid user/],
 ['🌉 pam_sss, or something about SSSD','It\'s a domain user, and the link to Active Directory has a problem.','ad-bridging:sssd',/pam_sss|sssd/],
 ['🔑 Failed password','The user is right, the password isn\'t.',fix('Type it once by hand and check the keyboard layout. If a tool logs in, its saved password is old.','sudo passwd USERNAME (🐧)','The login log of the server says Accepted password.'),/failed password|authentication failure/],
 ['🚫 Nothing new in the login log','Your login never arrives at this server.','port',/^(no|none|nothing|empty)\b|no entries/]]],
sudo:['Log in as that user. What may it do?','sudo -l (🐧)',[
 ['🚫 Not in the sudoers file, or may not run sudo','The user has no sudo rights.',fix('🟠 Add the user to the right group, then log out and in again.','sudo usermod -aG sudo USERNAME (🐧 Ubuntu) · sudo usermod -aG wheel USERNAME (🐧 Red Hat)','sudo -l shows a list.'),/not in the sudoers|may not run|not allowed/],
 ['🔐 It doesn\'t take my password','sudo wants your own password, not the one of root.','acct',/password|sorry|try again/],
 ['📃 A list, but my command isn\'t in it','The user may do some things, but not this.',fix('🟠 Add only this one command, with its full path. Always use visudo, because it checks for mistakes.','sudo visudo (🐧)','The command works with sudo.'),/isn'?t|not in it|missing/],
 ['✅ (ALL) ALL','The rights are there, so the command itself fails.',fix('Run it with its full path, and read its own error message.','','The command works.'),/\(all|^all all/]]]},

'ad-bridging':{start:[[/time|clock/,'time'],[/join/,'join'],['sssd']],
sssd:['On the Linux server: is SSSD running? It asks Active Directory about users. A vendor\'s agent has its own name.','systemctl status sssd (🐧) · adinfo (🐧)',[
 ['💥 Failed, inactive or not found','Without it, Linux knows no domain users.','why',/inactive|failed|dead|could not be found|not found|disconnected|^no\b|stopped/],
 ['✅ Active (running), or connected','It runs. Does it know the user?','user',/running|connected|^yes\b/]]],
why:['Why did it stop? Look at its last lines.','sudo journalctl -u sssd -n 30 --no-pager (🐧)',[
 ['📝 An error about the config or its rights','sssd.conf is wrong, or others can read it.',fix('🟠 The file must belong to root with rights 600. Fix it and start SSSD.','sudo chmod 600 /etc/sssd/sssd.conf (🐧) · sudo sssctl config-check (🐧) · sudo systemctl restart sssd (🐧)','id shows a domain user.'),/config|permission|parse|sssd\.conf/],
 ['🔌 It can\'t reach the domain','The network or DNS is the problem.','dc',/offline|cannot|can'?t|unable|contact|resolve/],
 ['🤷 Nothing special','Then just start it.',fix('🟠 Start it, and let it start with the server.','sudo systemctl enable --now sssd (🐧)','id shows a domain user.'),/^(no|none|nothing)\b|stopped/]]],
user:['Does Linux know the user?','id USERNAME@company.com (🐧)',[
 ['🚫 No such user','SSSD runs, but it gets no answer from the domain.','join',/no such user|^no\b/],
 ['✅ A list of groups','Linux knows the user. Then the user may not be allowed on this server.','permit',/uid=|groups|list|^yes\b/]]],
permit:['Who may log in here? Look at login-policy and permitted-groups.','realm list (🐧)',[
 ['🚫 Only some groups or users, and mine isn\'t there','That\'s why.',fix('🟠 Allow the group.','sudo realm permit -g "GROUP@company.com" (🐧)','The user can log in.'),/isn'?t|not there|only some|deny/],
 ['✅ My group is there, or everyone may','Then the server\'s login log has the reason.','linux:log',/allow-realm-logins|everyone|is there|^yes\b/]],
 [/allow-permitted-logins|permitted/,'Only some may log in here. Is the user\'s group in that list? Pick below.']],
join:['Is the server still a member of the domain?','realm list (🐧) · sudo klist -k /etc/krb5.keytab (🐧)',[
 ['📭 Nothing comes back','It isn\'t joined, or it lost its membership.',fix('🟠 Join it again. You need an account that may join computers.','sudo realm join company.com -U ADMIN-USER (🐧)','realm list shows configured: kerberos-member.'),/^(no|none|nothing|empty)\b|not found|not joined/],
 ['✅ It shows my domain','It\'s joined. Next: the clock.','time',/configured|domain|kerberos-member|^yes\b/]]],
time:['Is the clock right? More than 5 minutes off, and the domain refuses everything.','chronyc tracking (🐧) · timedatectl (🐧)',[
 ['❌ More than 5 minutes off, or not in sync','That\'s the cause.',fix('Sync the clock.','sudo chronyc makestep (🐧) · sudo timedatectl set-ntp true (🐧)','The user can log in.'),function(t){return offset(t)>300||/skew too great|ap_err_skew/.test(t)||/synchronized: no|not synchronised|not in sync|^(yes|more)\b|wrong/.test(t)}],
 ['✅ It\'s right','Then we look at the way to the domain controller.','dc',function(t){return offset(t)<=300||/synchronized: yes|right|fine|^(no|ok)\b/.test(t)}]]],
dc:['Can the server find and reach a domain controller?','nslookup -type=SRV _ldap._tcp.company.com (🐧) · nc -zv YOUR-DC 88 (🐧) · nc -zv YOUR-DC 389 (🐧)',[
 ['🧭 It finds no domain controller','The server uses the wrong DNS server.',fix('🟠 Let it use the domain\'s DNS servers.','resolvectl status (🐧) · cat /etc/resolv.conf (🐧)','The first command shows your domain controllers.'),/finds no|nxdomain|non-?existent|can'?t find|not found/],
 ['⏳ Port 88 or 389 doesn\'t answer','A firewall blocks Kerberos or LDAP.',fix('Ask the network team to open 88, 389, 445 and 464 from this server to the domain controllers.','','nc says succeeded for both.'),/timed? ?out|refused|closed|fail|doesn'?t answer/],
 ['✅ All of them work','The way is free, so SSSD holds an old answer.',fix('Clear its memory and restart it. If that doesn\'t help, leave the domain and join it again.','sudo sss_cache -E (🐧) · sudo systemctl restart sssd (🐧)','id shows the domain user with its groups.'),/succeeded|open|connected|work|^yes\b/]]]},

ldap:{start:[[/port|636|389|can.?t contact|timed? ?out/,'port'],[/cert|ldaps|ssl|tls/,'cert'],[/user (lookup|not)|users?.*(sync|missing)|getent/,'user'],['bind']],
bind:['Log in to LDAP with the same account that the app uses. It asks for the password by itself.','ldapsearch -H ldap://YOUR-DC -D "BIND-USER@company.com" -W -b "dc=company,dc=com" "(sAMAccountName=TESTUSER)" cn (🐧 + 🍎) · ldp.exe (🪟)',[
 ['🔑 Invalid credentials (49), data 52e','The bind account exists, and the password is wrong.',fix('Put the right password in the app. If someone changed it, find the other apps that use the same account.','','The same command shows result: 0 Success.'),/52e/],
 ['🔎 Data 525','That bind account doesn\'t exist.',fix('Write it as user@company.com or as the full DN, and check the spelling.','','The same command shows result: 0 Success.'),/\b525\b/],
 ['🔒 Data 775','The bind account is locked.','windows:lock',/\b775\b/],
 ['⏰ Data 532, 701 or 773','The password (532) or the account (701) has expired, or the password must be changed (773).',fix('🟠 Set a new password and put it in the app. Plan that change for a service account, so nothing else breaks.','','The same command shows result: 0 Success.'),/\b(532|701|773)\b/],
 ['🚫 Data 533','The bind account is turned off.',fix('Ask why before you turn it on.','Enable-ADAccount BIND-USER (🪟)','The same command shows result: 0 Success.'),/\b533\b/],
 ['🔐 Strong(er) authentication required (8)','The domain controller wants a secure connection.',fix('Use LDAPS on port 636, or StartTLS. In the app, change ldap:// to ldaps://.','ldapsearch -H ldaps://YOUR-DC -D "BIND-USER@company.com" -W -b "dc=company,dc=com" -s base (🐧 + 🍎)','The same command shows result: 0 Success.'),/strong/],
 ['📶 Can\'t contact LDAP server (-1)','You don\'t reach it, or the certificate isn\'t accepted.','port',/can'?t contact|server down/],
 ['✅ Result: 0 Success','The bind account is fine. Did it find the user?','user',/result: 0|success|works|^yes\b/]],
 [/invalid credentials|\(49\)/,'Login refused. Behind the word data is a short code that names the reason. Which one is it? Pick below.']],
port:['Test the port: 389 for LDAP, 636 for LDAPS.','nc -zv YOUR-DC 636 (🐧 + 🍎) · Test-NetConnection YOUR-DC -Port 636 (🪟)',[
 ['🚪 Refused','The domain controller doesn\'t offer that port. LDAPS only starts when it has a certificate.',fix('Try 389 with StartTLS, or 🟠 install a certificate on the domain controller.','','The port test says open.'),REFUSED],
 ['⏳ Timed out, or False','Something blocks the way.','ot-network:path',SHUT],
 ['✅ Open, or True','The way is free. With LDAPS, the certificate is next.','cert',OPEN]]],
cert:['Look at the certificate of the domain controller. The last lines say if it\'s trusted.','openssl s_client -connect YOUR-DC:636 </dev/null (🐧 + 🍎)',[
 ['⏰ Expired','That\'s the cause.','tls:dates',/expired/],
 ['🔗 Unable to verify, or self-signed','The machine doesn\'t know the CA that signed it.',fix('🟠 Add your company\'s root certificate to the machine or the app that connects. Use the name of the domain controller, not its IP address.','sudo update-ca-certificates (🐧 Ubuntu) · sudo update-ca-trust (🐧 Red Hat)','The output says Verify return code: 0 (ok).'),/unable|self.?signed|return code: [1-9]|not trusted/],
 ['✅ Verify return code: 0 (ok)','The certificate is fine. So it\'s the login.','bind',/code: 0|^(yes|ok)\b/]]],
user:['Does Active Directory find the user itself?','Get-ADUser USERNAME -Properties DistinguishedName,Enabled,mail (🪟) · getent passwd USERNAME (🐧)',[
 ['🔎 Not found','The user doesn\'t exist there, or has another name.',fix('Search by last name, and check that you\'re in the right domain.','Get-ADUser -Filter "Name -like \'*LASTNAME*\'" (🪟)','The app finds the user.'),/not found|cannot find|^(no|nothing|none)\b/],
 ['🚫 Enabled: False','The user is turned off, and many apps skip those.',fix('Ask why before you turn it on.','Enable-ADAccount USERNAME (🪟)','The app finds the user.'),/enabled ?: ?false|disabled/],
 ['✅ Found, and enabled','The user is fine, so the app looks in the wrong place.',fix('Compare the DistinguishedName with the base DN and the filter in the app: the user must sit below that place. Also check that needed fields like mail have a value.','','The app finds the user after the next sync.'),/distinguishedname|enabled ?: ?true|found|:x:|:\*:|^yes\b/]]]},

'pam-rotation':{start:[[/policy|complex|history/,'policy'],[/denied|rights|permission/,'rights'],['err']],
err:['Start the rotation by hand and read the error in the PAM tool. Which is closest?','',[
 ['🖥️ The connector is offline','The part that does the work is down.','conn',/connector|engine|broker|offline/],
 ['🔐 Access denied, or login failed','It reaches the target, but its admin account is refused.','admin',/denied|log ?in|logon|credential|password is incorrect/],
 ['📏 The password doesn\'t meet the policy','The target doesn\'t like the new password.','policy',/policy|complex|length|history|requirement/],
 ['📶 Can\'t connect, or timed out','The tool doesn\'t reach the target.','reach',/connect|time ?out|timed out|reach|network|\brpc\b/],
 ['🧩 It says success, but an app broke','A service still has the old password.','dep',/success|\bapp\b|broke|service/]]],
reach:['Run this on the connector, not on your own computer: that\'s where the rotation starts.','Test-NetConnection TARGET -Port 5985 (🪟) · Test-NetConnection TARGET -Port 445 (🪟) · nc -zv TARGET 22 (🐧)',[
 ['🚪 Refused','The target is up, but the service there is off.',fix('Start the service on the target: WinRM on Windows, SSH on Linux.','Get-Service WinRM (🪟) · systemctl status sshd (🐧)','The test says True, and the rotation works.'),REFUSED],
 ['❌ False, or timed out','The way from the connector to the target is closed.',fix('Ask the network team to open the port from the connector to the target: 5985 or 5986 for WinRM, 445 and 135 for the older way, 22 for Linux, 636 for Active Directory.','','The test says True, and the rotation works.'),SHUT],
 ['✅ True, or open','The way is free. Next: the admin account.','admin',OPEN]]],
conn:['Is its service running, and can it reach the PAM server?','Get-Service (🪟) · Test-NetConnection PAM-SERVER -Port 443 (🪟)',[
 ['✅ Both are fine','Then its version or its certificate may be too old.',fix('Compare its version with the server\'s, and look at the date of its certificate. Then open a case with the vendor and send the log of the connector.\n📍 It\'s on the server where the connector runs: in its install folder, often called logs, or in Event Viewer > Windows Logs > Application.','','The PAM tool shows the connector as online.'),/both|fine|^yes\b/],
 ['❌ It can\'t reach the PAM server','The connection goes out from the connector on 443.',fix('Check the proxy and the firewall for that address.','netsh winhttp show proxy (🪟)','The PAM tool shows the connector as online.'),/tcptestsucceeded ?: ?false|^false|timed? ?out|can'?t reach/],
 ['⏹️ The service is stopped','That\'s the cause.',fix('🟠 Start it, and read the log of the connector if it stops again. Its own account may have an old password.\n📍 It\'s in its install folder, often called logs, or in Event Viewer > Windows Logs > Application.','Start-Service SERVICE-NAME (🪟)','The PAM tool shows the connector as online.'),/service is stopped|^stopped|^no\b/]]],
admin:['How is the admin account that the PAM tool uses?','Get-ADUser PAM-ADMIN -Properties LockedOut,Enabled,PasswordExpired | Format-List Enabled,LockedOut,PasswordExpired (🪟) · sudo passwd -S PAM-ADMIN (🐧)',[
 ['🔒 Locked','Something uses its old password.','windows:lock',/lockedout ?: ?true|^locked|is locked| lk? \d/],
 ['🚫 Disabled or expired','Then it can\'t change anything.',fix('🟠 Turn it on again or set a new password, and store that password in the PAM tool.','','Verify works for this account in the PAM tool.'),/enabled ?: ?false|passwordexpired ?: ?true|disabled|^expired|has expired/],
 ['✅ All good','The account is fine. Does it have the right to change passwords?','rights',/enabled ?: ?true|good|fine| ps? \d|^(ok|yes)\b/]]],
rights:['Is it an administrator on the target? For a domain account it needs the right to reset that password.','net localgroup administrators (🪟) · sudo -l (🐧)',[
 ['🚫 No','That\'s why it\'s refused.',fix('🟠 Give it only the right it needs: local administrator on the target, Reset password on that OU in Active Directory, or sudo for the passwd command on Linux.','','The rotation works.'),/\bnot\b|isn'?t|^no\b|missing/],
 ['✅ Yes','Then a policy may block it: Windows can forbid remote changes by local accounts.',fix('Use a domain account for the change, or ask the Windows team about the policy "Restrict clients allowed to make remote calls to SAM". The Security log of the target server has the denied try.\n📍 On that server: Event Viewer > Windows Logs > Security, event 4625.','Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4625} -MaxEvents 5 | Format-List TimeCreated, Message (🪟)','The rotation works.'),/^yes\b|in the list|listed|\(all/]],
 [/members|alias name/,'I see the members. Is the admin account, or a group it\'s in, one of them? Pick below.']],
policy:['What are the rules on the target? Compare them with the policy in the PAM tool.','net accounts (🪟) · Get-ADDefaultDomainPasswordPolicy (🪟) · cat /etc/security/pwquality.conf (🐧)',[
 ['📅 Minimum password age is 1 day or more','A second change on the same day is refused.',fix('Wait until that time is over, or 🟠 have it set to 0 for this account with its own password policy.','','The rotation works twice in a row.'),/minimum password age (is|\(days\):) ?[1-9]|minpasswordage ?: ?[1-9]/],
 ['📏 Longer, or with other characters, than the PAM policy','The new password doesn\'t fit.',fix('Make the PAM policy at least as strict as the target\'s. Leave out characters that the target doesn\'t take, like quotes.','','The rotation works.'),/^longer|characters|stricter/],
 ['✅ The rules fit','Then it may be a password that was used before.',fix('Let the PAM tool make a new random one and try again.','','The rotation works.'),/\bfit\b|fine|same|^yes\b/]],
 [/password/,'I see the rules. Compare the length and the age with the PAM policy, then pick below.']],
dep:['On that server: what else runs with this account?','Get-CimInstance Win32_Service | Where-Object StartName -like "*USERNAME*" | Select-Object Name, StartName, State (🪟) · schtasks /query /v /fo csv | Select-String USERNAME (🪟)',[
 ['🚫 Nothing on this server','Then the password sits in a config file or on another server.',fix('Look in the Security log of the server that refuses the login for failed logins of this account: the event names the computer that still uses the old password.\n📍 Event Viewer > Windows Logs > Security, event 4625.','Get-WinEvent -FilterHashtable @{LogName=\'Security\'; Id=4625} -MaxEvents 10 | Format-List TimeCreated, Message (🪟)','No new failed logins.'),/^(no|none|nothing|empty)\b/],
 ['⚙️ A service, a task or an app pool','It still has the old password.',fix('🟠 Put the new password there and restart it. Then add it as a dependency in the PAM tool, so the next rotation does it by itself.','','The app works, and it still works after the next rotation.'),/service|task|pool|startname|^yes\b/]]]},

sso:{start:[[/one user|single user|a user\b|some users/,'one'],[/redirect.?uri|\bacs\b|audience|entity|certificate|signature|expired|invalid_client/,'all'],['who']],
who:['Does it hit everyone, or one user?','',[
 ['👤 One user, or a few','The setup works, so it\'s about that person.','one',/\bone\b|few|some|single/],
 ['👥 Everyone','Something in the setup changed or expired.','all',/every|\ball\b/]]],
all:['What does the error say? You find it on the page, or in the sign-in log of the identity provider, the system that logs people in.'+IDP,'',[
 ['✍️ Signature, or certificate','The provider signs with a new certificate, and the app still has the old one.',fix('🟠 Download the current signing certificate from the provider and upload it in the app. Note its end date.\n📍 Okta: Applications > your app > Sign On > SAML Signing Certificates.\n📍 Entra: Entra ID > Enterprise apps > your app > Single sign-on > SAML Certificates.\n📍 Google: Security > Authentication > SSO with SAML applications.\n📍 In the app: its SSO or SAML settings.','','A login in a private window works.'),/signature|certificate|\bcert\b/],
 ['🏷️ Audience, Entity ID or issuer','The app and the provider call the app by different names.',fix('At the provider, set the Entity ID (also called Audience) to exactly the one the app expects, letter by letter: https or http, the end of the address, and the / at the end.'+SAMLSET('Audience URI','Identifier','Entity ID'),'','A login in a private window works.'),/audience|entity|issuer/],
 ['↩️ Redirect URI, reply URL or ACS (AADSTS50011)','The provider doesn\'t know the address it should send people back to.',fix('🟠 Copy the address from the error and add it in the provider, exactly like that.'+SAMLSET('Single sign-on URL','Reply URL','ACS URL')+'\n📍 For an OIDC app in Entra: App registrations > your app > Authentication.','','A login in a private window works.'),/redirect.?uri|reply url|\bacs\b|50011/],
 ['⏱️ NotBefore, NotOnOrAfter or expired','The clock of the app\'s server is off.',fix('Sync that server\'s clock.','w32tm /resync (🪟) · sudo chronyc makestep (🐧)','A login in a private window works.'),/notbefore|notonorafter|not yet valid|clock/],
 ['🔑 Invalid client, or client secret','The client secret is wrong or expired.',fix('🟠 Make a new secret in the provider and put it in the app. Note its end date.','','A login in a private window works.'),/invalid.client|secret/],
 ['🌀 No error, it goes round in circles','The app forgets the login each time: a cookie or a wrong app address.',fix('Try a private window. If it still goes round, compare the app\'s own address setting with the one in the browser: https, and the same name.','','A login in a private window works.'),/loop|circle|round|no error|^no\b/]]],
one:['Find that user\'s last try in the sign-in log of the identity provider, the system that logs people in. What does it say?'+IDP,'',[
 ['🚫 Not assigned to the app (AADSTS50105)','The user has no access to this app.',fix('🟠 Add the user to the group that has the app.','','The user logs in with a private window.'),/not assigned|50105|no access/],
 ['🔐 Wrong password, locked or MFA','It stops before the app.',fix('Help the user with that at the provider: a new password, or a new MFA device.','','The sign-in log of your provider shows success.'+IDP),/password|\block(ed|out)?\b|\bmfa\b|50126|50053/],
 ['🚦 Blocked by a policy','A Conditional Access or sign-on policy says no.',fix('The log names the policy and the rule: place, device or risk. Fix that for the user before you think of an exception.','','The sign-in log of your provider shows success.'+IDP),/policy|conditional|53003|blocked/],
 ['👻 No entry at all','The user never arrives there: an old session or another account in the browser.',fix('Try a private window and pick the right account.','','The user\'s login now shows up in the sign-in log of your provider.'+IDP),/^(no|none|nothing)\b/],
 ['✅ Success','The provider says yes, and the app says no. So the app doesn\'t recognize the user.','claim',/success|^yes\b/]]],
claim:['Compare what the provider sends (NameID, email or UPN) with the user in the app. A browser add-on like SAML-tracer shows it.','',[
 ['👻 There is no such user in the app','The account was never made there.',fix('🟠 Make the user in the app, or turn on automatic creation (SCIM or just-in-time).','','The user logs in.'),/no such user|doesn'?t exist/],
 ['👥 The same, but the group or role is missing','The user gets in without rights, or is refused.',fix('🟠 Add the user to the group, and check that the provider sends groups to this app.','','The user sees the right things.'),/group|role/],
 ['✉️ They are different','The app looks for someone who doesn\'t exist there.',fix('🟠 Make them the same: change the user in the app, or the claim in the provider. After a new last name this is almost always the cause.','','The user logs in.'),/differ|not the same|old name|^no\b/],
 ['✅ All the same','Then the app\'s own log has the reason.',fix('Send the app\'s team the time, the user and the text from the app\'s own log.\n📍 Open the app\'s admin page and look for Audit log or Login history. If the app runs on your own server, its log is there.','','The user logs in.'),/same|^yes\b/]]]},

soar:{start:[[/did ?n.?t (run|start|trigger)|not (run|start|trigger)|no run|never (ran|runs|starts?)|webhook/,'trig'],[/wrong|branch|loop/,'logic'],['run']],
run:['Open the run history of the workflow. What do you see?','',[
 ['🚫 No run at all','The event never arrived, or the workflow is off.','trig',/no run|^(no|none|nothing)\b/],
 ['🔴 A run with a red step','Good, the first red step is where we look.','step',/\bred\b|fail|error/],
 ['🟢 All green, but the result is wrong','Green only means that no step crashed.','logic',/green|wrong|success/],
 ['⏳ It hangs or waits','A step waits for an answer.',fix('Look at the last step: is it a question to a person, or a long call? Set a time limit, and decide what happens when nobody answers.','','The run ends by itself.'),/hang|wait|stuck|running/]]],
trig:['Send a test event to the webhook by hand. Use the exact address from the workflow, but don\'t paste it here: the address is a secret.','curl -i -X POST -H "Content-Type: application/json" -d "{}" https://YOUR-WEBHOOK (🐧 + 🍎) · curl.exe -i -X POST -H "Content-Type: application/json" -d "{}" https://YOUR-WEBHOOK (🪟)',[
 ['🗓️ It has a schedule, not a webhook','Then the time is the suspect.',fix('Check the time zone of the schedule, and that the workflow is on. Start it once by hand.','','It runs at the next planned time.'),/schedule|cron|timer/],
 ['📍 404 or 410','That address isn\'t there anymore.',fix('Copy the new address from the workflow and put it in the tool that sends the event.','','A test event starts a run.'),/\b404\b|\b410\b|not found/],
 ['🔐 401 or 403','It wants a key or a header.',fix('Compare the key or header in the sending tool with the one in the workflow.','','A test event starts a run.'),/\b401\b|\b403\b/],
 ['⏳ Timed out or refused','You don\'t reach it from here.','ot-network:name',/timed? ?out|refused|resolve/],
 ['💤 200, but still no run','It arrives, and the workflow does nothing.',fix('Is the workflow turned on and published? Then look at its filter: a condition may throw this event away.','','A test event starts a run.'),/no run|nothing|still/],
 ['✅ 200 and a new run','The workflow is fine. The other tool doesn\'t send.',fix('Open the delivery log of the sending tool: is the rule on, does it still have the right address, and which errors does it show?\n📍 In the sending tool: its settings, then Webhooks or Notifications, then your webhook. The list is often called Deliveries or History.','','A real event starts a run.'),/new run|^yes\b/]],
 [/\b20\d\b/,'It arrived. Now look at the run history: is there a new run? Pick below.']],
step:['Open the first red step and read its output. What\'s there?','',[
 ['🔐 401 or 403','The login or the rights of that connection.','api:code',/\b401\b|\b403\b/],
 ['🚦 429','Too many calls, often from a loop.','api:k429',/\b429\b/],
 ['📍 404','The thing it looks for is gone, or the ID is wrong.','api:k404',/\b404\b/],
 ['🖥️ 500 or higher','The other tool has the problem.','api:k5',/\b5\d\d\b/],
 ['🧾 Null, undefined or a JSON error','The step before gave something else than expected.','json:path',/null|undefined|json|parse|\bkey\b/],
 ['⏳ A timeout','The other tool didn\'t answer in time.','ot-network:name',/time ?out|timed out/]]],
logic:['Look at the run step by step, with the real values. Where does it go wrong?','',[
 ['🔀 It takes the wrong branch','The condition compares other things than you think.',fix('Look at the two values in the condition: capitals, spaces, and text "5" against number 5. Test with a value on each side.','','Both branches work with a test event.'),/branch|condition|\bif\b/],
 ['👯 It handles the same event twice','The event is sent twice, or the run was started again.',fix('Check for a second rule that sends to the same address. Let the workflow look first if a case for this event is open already.','','One event gives one case.'),/twice|double|duplicate|two cases/],
 ['🔁 It runs once, not for each item (or too often)','A step sits outside the loop, or inside when it shouldn\'t.',fix('Move the step. Then check that it uses the item of the loop, not the whole list.','','A test with three items gives three results.'),/once|each|often|loop/],
 ['📭 A value is empty','A field was renamed, or it\'s missing in this event.','json:path',/empty|null|missing|blank/]]]},

containers:{start:[[/imagepull|errimage/,'img'],[/oomkilled|exit code 137|memory/,'oom'],[/crash|restart/,'crash'],[/pending/,'pend'],[/forbidden|\b403\b|rbac/,'rbac'],[/service|ingress|can.?t reach|unreachable/,'svc'],['pods']],
pods:['What status do your pods have?','kubectl get pods -n YOUR-NAMESPACE',[
 ['🚚 ImagePullBackOff or ErrImagePull','It can\'t get the image.','img',/imagepull/],
 ['⚙️ CreateContainerConfigError','It asks for a ConfigMap or Secret that isn\'t there.','cfg',/configerror/],
 ['🧠 OOMKilled','It used more memory than it may.','oom',/oomkilled/],
 ['💥 CrashLoopBackOff or Error','It starts and dies.','crash',/crashloop|\berror\b/],
 ['⏳ Pending','No machine takes it.','pend',/pending/],
 ['🛡️ Forbidden','You may not even look.','rbac',/forbidden/],
 ['🚫 No resources found','You look in the wrong place.',fix('Look in all namespaces, and check which cluster you\'re talking to.','kubectl config current-context · kubectl get pods -A','You see your pods.'),/no resources|^(no|none|nothing)\b/],
 ['🟡 Running, but 0/1 ready','The app runs, but its readiness check fails.',fix('Read the Events at the end: they name the address and the port of the check. Compare those with the app.','kubectl describe pod YOUR-POD -n YOUR-NAMESPACE','The pod shows 1/1.'),/\b0\/\d+|not ready/],
 ['✅ Running and ready','The pods are fine. Then the way to them isn\'t.','svc',/running|^yes\b/]]],
img:['Read the Events at the end of the output.','kubectl describe pod YOUR-POD -n YOUR-NAMESPACE',[
 ['🚦 Too many requests','The registry limits how often you can pull.',fix('Log in to the registry with an account, or keep a copy of the image in your own registry.','','The pod shows Running.'),/too ?many ?requests|\b429\b|rate limit/],
 ['⏳ Timeout, or no such host','The machines of the cluster can\'t reach the registry.',fix('Check DNS, the proxy and the firewall on the nodes, not on your own computer.','kubectl get nodes -o wide','The pod shows Running.'),/time ?out|no such host|connection refused/],
 ['🧬 No match for platform','The image is made for another type of processor.',fix('Build it for the right one, for example amd64.','docker buildx build --platform linux/amd64 -t IMAGE:TAG --push .','The pod shows Running.'),/no match(ing manifest)? for|platform/],
 ['🔐 Unauthorized, or denied','The registry wants a login. Some also say this when the name is wrong.',fix('Check the name first. Then 🟠 make a pull secret in this namespace and name it in the deployment under imagePullSecrets. An old one may have an expired password.','kubectl get secret -n YOUR-NAMESPACE','The pod shows Running.'),/unauthorized|denied|authentication|no basic auth/],
 ['🏷️ Not found, or manifest unknown','That image or tag doesn\'t exist.',fix('Check the name and the tag, letter by letter, in the registry. Then 🟠 correct the deployment.','kubectl set image deploy/YOUR-APP CONTAINER=IMAGE:TAG -n YOUR-NAMESPACE','The pod shows Running.'),/not found|manifest unknown|does not exist/]]],
crash:['What did it say before it died? --previous shows the last run.','kubectl logs YOUR-POD -n YOUR-NAMESPACE --previous',[
 ['🧬 Exec format error','The image is made for another type of processor.',fix('Build it for the right one, for example amd64.','docker buildx build --platform linux/amd64 -t IMAGE:TAG --push .','The pod shows Running.'),/exec format/],
 ['🚫 Permission denied','The app may not write or open something, often because it doesn\'t run as root.',fix('Give the app a folder it may write to, or build the image with the right owner. Don\'t just run it as root.','','The pod shows Running.'),/permission denied/],
 ['🗄️ It can\'t reach a database or another service','The app is fine, the thing it needs isn\'t.',fix('Check the address and the password in its settings, and test the way from inside the cluster.','kubectl run test --rm -it --image=busybox -n YOUR-NAMESPACE -- nc -zv DB-HOST 5432','The log shows no connection error.'),/refused|database|can'?t reach|could not connect|time ?out|no such host/],
 ['⚙️ A missing variable, file or secret','The app doesn\'t get its settings.','cfg',/missing|not set|no such file|undefined|required|environment/],
 ['📭 Nothing, it wrote no log','It dies before it can write, or something kills it.','exit',/^(no|none|nothing|empty)\b/],
 ['🐞 An error from the app itself','The program has a bug, or the new version broke something.',fix('If it started with a new version, 🟠 go back to the last one. Then send what kubectl logs showed to the developers.','kubectl rollout undo deploy/YOUR-APP -n YOUR-NAMESPACE','The number of restarts stays the same.'),/error|exception|panic|traceback|fatal/]]],
exit:['Look for Last State and Exit Code.','kubectl describe pod YOUR-POD -n YOUR-NAMESPACE',[
 ['❤️ Liveness probe failed','Kubernetes restarts it, because the health check fails.',fix('Check the address and port of the probe. If the app needs long to start, add a startupProbe.','','The number of restarts stays the same.'),/liveness/],
 ['🧠 137, or OOMKilled','It was killed, most likely because of memory.','oom',/\b137\b|oomkilled/],
 ['🔢 126 or 127','The start command isn\'t there or can\'t run.',fix('Check command and args in the deployment against the image.','','The pod shows Running.'),/\b12[67]\b/],
 ['✅ 0, or Completed','It did its work and stopped. That isn\'t a crash.',fix('A program that ends belongs in a Job or CronJob, not in a Deployment.','','The Job shows Complete.'),/exit code: 0|completed|^0\b/],
 ['🔴 1, or another number','The app ended by itself with an error.',fix('Start the same image by hand and watch it.','docker run --rm -it IMAGE:TAG','You see the error on the screen.'),/exit code: \d+|^\d+\b/]]],
cfg:['Is what it asks for really in this namespace?','kubectl get configmap,secret -n YOUR-NAMESPACE',[
 ['🚫 No, it\'s missing','That\'s the cause.',fix('🟠 Create it in this namespace. A Secret from another namespace doesn\'t count.','kubectl create secret generic NAME --from-literal=KEY=VALUE -n YOUR-NAMESPACE','The pod shows Running.'),/^no\b|missing|not there|no resources/],
 ['✅ Yes, it\'s there','Then the key inside has another name, or the pod still has the old values.',fix('Compare the key names with the deployment. After a change, restart the pods.','kubectl describe secret NAME -n YOUR-NAMESPACE · kubectl rollout restart deploy/YOUR-APP -n YOUR-NAMESPACE','The pod shows Running.'),/^yes\b|it'?s there/]],
 [/opaque|configmap\/|secret\//,'I see a list. Is the exact name your app asks for in it? Pick below.']],
oom:['How much memory does it use, and what is its limit?','kubectl top pod YOUR-POD -n YOUR-NAMESPACE · kubectl get pod YOUR-POD -n YOUR-NAMESPACE -o jsonpath="{.spec.containers[*].resources}"',[
 ['📈 It keeps growing until it dies','The app never gives memory back (a leak).',fix('A higher limit only buys time. Send the numbers and the version to the developers, and 🟠 go back to the last good version if there is one.','kubectl rollout undo deploy/YOUR-APP -n YOUR-NAMESPACE','The memory stays flat for a day.'),/grow|climb|leak|more and more/],
 ['📏 It\'s close to the limit right away','The limit is too small for this app.',fix('🟠 Raise the memory limit, with some room on top of what it needs.','kubectl set resources deploy/YOUR-APP --limits=memory=1Gi -n YOUR-NAMESPACE','No new OOMKilled.'),/close|right away|small|near/]],
 [/\d+mi|\d+gi/,'Compare the two numbers, and look again in some minutes. Is it close to the limit right away, or does it keep growing? Pick below.']],
pend:['Read the Events: why does no machine take it?','kubectl describe pod YOUR-POD -n YOUR-NAMESPACE',[
 ['📦 Insufficient cpu or memory','The machines are full.',fix('🟠 Ask for less in requests if it\'s more than the app needs, or add a node.','kubectl describe nodes','The pod shows Running.'),/insufficient/],
 ['💾 Unbound PersistentVolumeClaim','Its disk isn\'t there.',fix('Look at the claim: does the storage class exist, and is there room?','kubectl get pvc -n YOUR-NAMESPACE · kubectl get storageclass','The claim shows Bound.'),/persistentvolumeclaim|unbound|\bpvc\b/],
 ['🏷️ Taint, or node selector','The pod isn\'t allowed on the machines that have room.',fix('Compare the labels and taints of the nodes with the pod\'s nodeSelector and tolerations.','kubectl get nodes --show-labels','The pod shows Running.'),/taint|selector|affinity/]]],
svc:['Does the service know your pods?','kubectl get endpoints YOUR-SERVICE -n YOUR-NAMESPACE · kubectl get pods -n YOUR-NAMESPACE --show-labels',[
 ['🚫 <none>','The service looks for a label that your pods don\'t have, or no pod is ready.',fix('🟠 Make the selector of the service and the labels of the pods the same.','kubectl describe svc YOUR-SERVICE -n YOUR-NAMESPACE','You see IP addresses under ENDPOINTS.'),/<none>|none|empty|^no\b/],
 ['✅ IP addresses','The service finds them. Try it without the way from outside.','fwd',/\d+\.\d+\.\d+\.\d+|ip address|^yes\b/]]],
fwd:['Open a direct way to the service, then open localhost:8080 in your browser.','kubectl port-forward svc/YOUR-SERVICE 8080:80 -n YOUR-NAMESPACE',[
 ['❌ That fails too','The service sends to the wrong port of the app.',fix('🟠 targetPort must be the port the app really listens on, and the app must listen on 0.0.0.0, not on localhost.','kubectl describe svc YOUR-SERVICE -n YOUR-NAMESPACE','The page opens through port-forward.'),/fail|refused|^no\b|lost connection/],
 ['✅ That works','The app is fine, so the Ingress or the load balancer is the problem.',fix('Check the host name and path in the Ingress, and that its address is in DNS.','kubectl describe ingress -n YOUR-NAMESPACE','The app opens with its real address.'),/works|opens|^yes\b/]]],
rbac:['Ask Kubernetes who you are, and if you may do it.','kubectl auth whoami · kubectl auth can-i get pods -n YOUR-NAMESPACE',[
 ['🎭 I\'m another user than I thought','You\'re logged in with the wrong account.',fix('Log in again, and switch to the right context.','kubectl config get-contexts · kubectl config use-context YOUR-CONTEXT','can-i says yes.'),/another|wrong|anonymous|different/],
 ['🚫 It says no','The role is missing.',fix('🟠 Give the smallest role, in this namespace only. In EKS, AKS and GKE the cloud account must be linked to Kubernetes first.','kubectl create rolebinding NAME --clusterrole=view --user=USERNAME -n YOUR-NAMESPACE','can-i says yes.'),/\bno\b|forbidden/],
 ['✅ It says yes','You may do it. Then the app\'s own account may not.',fix('Test it for the ServiceAccount of the pod, and give that one the role.','kubectl auth can-i get pods -n YOUR-NAMESPACE --as=system:serviceaccount:YOUR-NAMESPACE:SA-NAME','can-i says yes for that account.'),/\byes\b/]]]},

erp:{start:[[/payment|invoice|bank|vendor|payroll/,'pay'],[/export|integration|sync|interface|\bapi\b/,'int'],[/log ?in|sign|access|role|permission|block/,'who'],['what']],
what:['What fails in the ERP?','',[
 ['🔌 An export or a connection to another tool','We ask the connection for its error.','int',/export|connection|integration|\btool\b|sync/],
 ['💸 A payment or an invoice is stuck, or looks wrong','First we make sure that the money is safe.','pay',/pay|invoice|money|bank/],
 ['🔐 Someone can\'t log in or can\'t open something','We split the login from the rights.','who',/log ?in|open|access|see/]]],
who:['How far does the user get?','',[
 ['👥 Everyone has it, since today','Then an update or a changed role hit them all.',fix('Look in the change history of the ERP for today, and undo that one change on a test system first.','','A normal user can work again.'),/everyone|\ball\b/],
 ['🚫 Not even past the login','That\'s before the ERP.','sso:who',/log ?in|not even|sign/],
 ['👀 In, but a menu or button is missing','The role doesn\'t have it.',fix('Compare the roles with a colleague who has the same job. 🟠 Have the missing role added by its owner, and check that no one can both create and approve a payment (separation of duties).','','The user sees it after a new login.'),/^in\b|menu|button|missing/]]],
pay:['Was the bank account of the vendor or employee changed lately?','',[
 ['✅ Yes, and it was checked by phone','Good. Then it waits for an approval.','appr',/checked|phone|confirmed/],
 ['⚠️ Yes, and I\'m not sure it was right','Treat it as possible fraud until you know better.',fix('Hold the payment now. Call the vendor on a number you already had, not on one from the email. Then tell finance and security, and keep the emails.','','The vendor confirms the account by phone.'),/not sure|don'?t know|maybe|wrong|suspicious|^yes\b/],
 ['🚫 No change','Then it waits for an approval, or something doesn\'t match.','appr',/^no\b|same/]]],
appr:['Open the payment or invoice and look at its status.','',[
 ['🧮 The amounts don\'t match','The order, the delivery and the invoice say different things.',fix('Compare the three. The one that differs goes back to its owner for a correction.','','The three match, and the invoice is free.'),/match|amount|differ/],
 ['🔒 The period is closed','You can\'t book in a closed month.',fix('Use a date in the open month, or ask finance.','','The booking is saved.'),/period|closed|month/],
 ['❌ An error with a number','The bank file or the interface refused it.','int',/error|number|reject/],
 ['⏳ It waits for an approval','Someone has to click, or that person is away or has left.',fix('Remind the approver, or have a stand-in named by the owner of the process. Never approve it with someone else\'s login.','','The status changes to approved.'),/wait|pending|approv/]]],
int:['Is the ERP reachable from the machine that runs the export?','Test-NetConnection ERP-HOST -Port 443 (🪟) · nc -zv ERP-HOST 443 (🐧)',[
 ['🚪 Refused','It\'s there, but the service is off.','ot-network:listen',REFUSED],
 ['❌ False, or timed out','It doesn\'t get there.','ot-network:path',SHUT],
 ['✅ True, or open','The way is free, so it\'s the login or the data.','api:code',OPEN]]]},

website:{start:[[/\b50[0234]\b|bad gateway|service unavailable|server error|gateway time/,'s5'],[/\b404\b|not found/,'nf'],[/old version|not updat|still shows|cache|stale/,'old'],[/blank|white screen|broken|looks wrong|cors|console/,'dev'],['priv']],
priv:['Open the page in a private window (Ctrl + Shift + N), and then on your phone without Wi-Fi. What happens?','',[
 ['📱 It works on the phone only','The site is fine. Your network blocks it or sends you to the wrong place.','dns:fwd',/phone|mobile|other network/],
 ['🕵️ It works in the private window','The site is fine. Your browser has something old, or an extension gets in the way.',fix('Clear the data of this one site. If that doesn\'t help, turn the extensions off one by one.','','It works in a normal window.'),/private|incognito/],
 ['❌ It fails everywhere','It\'s the site itself. Let\'s ask it for its status code.','code',/everywhere|fail|both|^no\b|same|nowhere/]]],
code:['Ask the site for its status code. Tell me the first line.','curl -I https://site.com (🐧 + 🍎) · curl.exe -I https://site.com (🪟)',[
 ['🖥️ 500, 502, 503 or 504','The server has the problem.','s5',/\b50\d\b/],
 ['📍 404','That page isn\'t there.','nf',/\b404\b/],
 ['🚫 403','The server doesn\'t want to show it to you.',fix('Is there an index file in that folder, and can the web server read it? If only some people get it, a firewall in front of the site blocks them.','ls -la /var/www/html (🐧)','The first line says 200.'),/\b403\b/],
 ['↪️ 301 or 302, again and again','The site sends you round in circles, often between http and https.',fix('Look at each step. If you use a CDN, set it to talk https with your server too.','curl -sIL https://site.com (🐧 + 🍎)','The last line with HTTP says 200.'),/\b30[1278]\b|too many redirects|circle/],
 ['🧭 Could not resolve host','The name doesn\'t work.','dns:kind',/resolve/],
 ['📜 A certificate error','The secure connection fails.','tls:curl',/certificate|\bssl\b|\btls\b/],
 ['⏳ Timed out or refused','The server doesn\'t answer.','ot-network:port',/timed? ?out|refused|failed to connect/],
 ['✅ 200','The server sends the page. So something in the page breaks.','dev',/\b200\b|^(ok|yes)\b/]]],
s5:['Which one is it? Each means something else.','curl -I https://site.com (🐧 + 🍎) · curl.exe -I https://site.com (🪟)',[
 ['💥 500','The program behind the site crashed. Its log has the line.',fix('Read the newest errors in the log of the web server, and in the one of the app. If it started after a deploy, 🟠 go back to the last version.\n📍 nginx: /var/log/nginx/error.log. Apache: /var/log/apache2 or /var/log/httpd. IIS: Event Viewer > Windows Logs > Application.','sudo tail -n 50 /var/log/nginx/error.log (🐧) · sudo journalctl -u YOUR-APP -n 50 --no-pager (🐧)','The first line says 200.'),/\b500\b|internal/],
 ['🌉 502','The web server is up, but the app behind it doesn\'t answer.',fix('Is the app running? 🟠 Start it, and check that the web server sends to the right port.','systemctl status YOUR-APP (🐧) · sudo ss -tlnp (🐧)','The first line says 200.'),/\b502\b|bad gateway/],
 ['🚧 503','It\'s overloaded or in maintenance.',fix('Is maintenance mode on? If not, look at the processor and the memory, and 🟠 restart the app if it\'s stuck.','top (🐧) · free -h (🐧)','The first line says 200, also with many visitors.'),/\b503\b|unavailable|maintenance/],
 ['⏳ 504','The app is too slow, so the web server gives up.',fix('Something takes too long, often the database. Look for slow queries before you raise the time limit.','sudo journalctl -u YOUR-APP -n 50 --no-pager (🐧)','The page opens in a few seconds.'),/\b504\b|time ?out/]]],
nf:['404 means the server is fine, but the address isn\'t. Does the home page open?','',[
 ['✅ Yes, only this page fails','The file moved, or its name is spelled another way.',fix('Capitals count on a Linux server: About.html isn\'t about.html. Correct the link, or send the old address to the new one.','','The page opens from the menu.'),/^yes\b|only this/],
 ['❌ No, everything is 404','The site looks in the wrong folder, or the deploy failed.',fix('Look at the last deploy. Is there an index.html at the top of the folder that the web server shows? On GitHub Pages, check the branch and folder in Settings, Pages.','','The home page opens.'),/^no\b|everything|\ball\b/]]],
old:['Press Ctrl + Shift + R (Mac: Cmd + Shift + R). What do you see?','',[
 ['❌ Still the old one','Then the old one comes from further away.','cdn',/still|\bold\b|^no\b/],
 ['✅ The new version','Your browser kept the old files.',fix('For everyone else: change the number behind the changed file, for example style.css?v=2, so that browsers get the new one.','','A normal reload shows the new version on another device.'),/^yes\b|\bnew\b|works/]]],
cdn:['Look at the lines age, cache and last-modified.','curl -I https://site.com/file.css (🐧 + 🍎) · curl.exe -I https://site.com/file.css (🪟)',[
 ['🗄️ Age is above 0, or cache says HIT','A cache in front of the site still has the old file.',fix('Clear the cache of the CDN, or wait. GitHub Pages keeps files for about 10 minutes.','','age starts at 0, and the new version shows.'),/age: ?[1-9]|\bhit\b/],
 ['📅 Last-modified is an old date','The new file never got to the server.',fix('Look at the last deploy: did it finish, and was the change really pushed?','git status · git log -1','last-modified shows today.'),/old date|not deployed/],
 ['✅ Everything is new','Then the page itself still calls the old file.',fix('Open the source of the page and look at the number behind the file (?v=). Raise it.','','A normal reload shows the new version.'),/everything|\bnew\b|today/]],
 [/last-modified/,'Is last-modified from before or after your change? Pick below.']],
dev:['Press F12 and open Console, then Network, and reload. What\'s red?','',[
 ['🚧 CORS','The page asks another site, and that site doesn\'t allow it.',fix('The other server has to send Access-Control-Allow-Origin with your site\'s address. It can\'t be fixed in the page.','','No red lines after a reload.'),/\bcors\b|access-control|cross-origin/],
 ['📍 A file with 404','A script, style or picture isn\'t there.',fix('Correct the path of that file. Capitals count.','','No red lines after a reload.'),/404|not found/],
 ['🔒 Mixed content','The page is https, and it loads something over http.',fix('Change that address to https.','','No red lines after a reload.'),/mixed content/],
 ['🐞 A script error with a line number','The script stops there, and the rest doesn\'t run.',fix('Click on the line number: it opens the code. If it came with the last change, take that change back.','','No red lines after a reload.'),/uncaught|error/],
 ['✅ Nothing red','Then it\'s the style or old files.','old',/^(no|none|nothing)\b/]]]},

ai:{start:[[/tool|\bmcp\b|connector/,'tool'],[/\b401\b|\b403\b|\b429\b|api key|too many requests/,'call'],[/too many tokens|out of context|context (window|length)/,'ctx'],[/hallucinat|made.?up|wrong answer|\bwrong\b/,'wrong'],[/injection|deleted|shouldn.?t|leak|too much access/,'stop'],[/connect|timed? ?out|could not resolve|won.?t start/,'net'],['what']],
what:['What does the AI agent or app do?','',[
 ['🛑 It did something it shouldn\'t','Then we stop it first.','stop',/shouldn'?t|deleted|\bsent\b|did something/],
 ['🔐 It shows a code, like 401 or 429','We make one small call with the same key.','call',/\bcode\b|401|403|429|\b5\d\d\b|\bkey\b/],
 ['🔧 It can\'t use its tool','We look at the settings of the tool first.','tool',/tool|mcp|connector/],
 ['🌀 It gives wrong answers','We check what it got to read.','wrong',/wrong|answer|made/],
 ['🔌 It doesn\'t start or can\'t connect','We test the way to the AI service.','net',/start|connect|reach/]]],
net:['Can this computer reach the AI service? Use the real address of your provider.','curl -I https://YOUR-AI-HOST (🐧 + 🍎) · curl.exe -I https://YOUR-AI-HOST (🪟)',[
 ['✅ Any line with HTTP, even 401 or 404','The way is free. Next: the key.','call',/http|\b(200|401|403|404|405)\b|^yes\b/],
 ['🧭 Could not resolve host','The name doesn\'t work.','dns:kind',/resolve/],
 ['📜 A certificate error','A company proxy may open the traffic, and the AI app doesn\'t trust its certificate.','tls:issuer',/certificate|\bssl\b|\btls\b/],
 ['⏳ Timed out or refused','A firewall or proxy blocks it.',fix('Ask the network team to allow that exact address on port 443. If you need a proxy, the app must know it too.','netsh winhttp show proxy (🪟) · printenv HTTPS_PROXY (🐧 + 🍎)','curl shows a line with HTTP.'),/timed? ?out|refused|failed|^(no|nothing)\b/]]],
call:['Make one small call with the same key: ask for the list of models. The key stays on your computer, so don\'t paste it here.','curl -sS -i -H "Authorization: Bearer $API_KEY" https://YOUR-AI-HOST/v1/models (🐧 + 🍎) · Invoke-RestMethod https://YOUR-AI-HOST/v1/models -Headers @{Authorization="Bearer $env:API_KEY"} (🪟)',[
 ['🔐 401','The key is missing, wrong or turned off.','akey',/\b401\b|unauthorized|invalid.*key/],
 ['🚫 403','The key works, but it may not use this.',fix('Look in the provider\'s console: does the project have access to this model, and is your country or IP address allowed?','','The call says 200.'),/\b403\b|forbidden|permission/],
 ['💳 429, with quota, credit or billing','The budget is used up.',fix('Add credit or raise the limit in the provider\'s console.','','The call says 200.'),/quota|credit|billing/],
 ['🚦 429','Too many calls at once.',fix('Let the app wait as long as the Retry-After line says, and run fewer things at the same time.','','The job finishes with no 429.'),/\b429\b|too many/],
 ['🖥️ 500, 503 or 529','The provider has a problem or is overloaded.',fix('Look at its status page, and try again with longer waits.','','The call says 200.'),/\b5\d\d\b|overloaded/],
 ['✅ 200 and a list','The key and the way are fine. Is the model your app uses in the list?','model',/\b200\b|"data"|list|^yes\b/]]],
akey:['Does the app really get the key? This shows if it\'s set, not the key itself.','Test-Path Env:API_KEY (🪟) · printenv API_KEY | wc -c (🐧 + 🍎)',[
 ['🚫 False, or 0','There is no key in this window or for this service.',fix('Set the key for the account that runs the app, and start the app again. An app reads it only at the start.','','The small call says 200.'),/false|^0\b|^no\b|empty/],
 ['✅ True, or a number above 1','There is a key, but not a good one.',fix('Make a new key in the provider\'s console, store it in a vault, and turn the old one off. Check for a space at the end.','','The small call says 200.'),/true|\d+|^yes\b/]]],
model:['Is the exact name of your model in the list?','',[
 ['🚫 No','The name is wrong, or the model was retired.',fix('Copy a name from the list into the app.','','The app answers.'),/^no\b|\bnot\b|missing/],
 ['✅ Yes','Then the request itself is the problem.','ctx',/^yes\b|there/]]],
ctx:['What does the full error say?','',[
 ['📚 Too long, too many tokens or context','You send more text than the model can read at once.',fix('Start a new chat, send only the pages it needs, or let it work on one part at a time.','','The app answers.'),/token|context|too long|length|maximum/],
 ['🛡️ Blocked, refused or filtered','A safety filter stopped it.',fix('Look at which rule it was. Say clearly what the task is for, or ask the owner of the filter.','','The app answers.'),/block|refus|filter|policy|guard/],
 ['⏳ A timeout','The answer takes longer than the app waits.',fix('Let the app show the answer while it\'s written (streaming), or give it more time.','','The app answers.'),/time ?out|timed out/],
 ['🧾 400, with the name of a setting','The model doesn\'t know that setting.',fix('Take the setting out, or look in the provider\'s docs for its new name. This happens a lot after a change of model.','','The app answers.'),/\b400\b|parameter|unsupported|invalid|setting/]]],
tool:['First the settings file of the tools. Is it written correctly?','python3 -m json.tool /PATH/config.json (🐧 + 🍎) · Get-Content "C:\\PATH\\config.json" -Raw | ConvertFrom-Json (🪟)',[
 ['🔎 No such file','You look in another place than the app does.',fix('Look in the app\'s docs for the right place of the file. It differs for Windows, Mac and Linux.','','The tool shows up in the app\'s list.'),/no such file|cannot find|not exist/],
 ['❌ An error with a line number','One comma or quote is wrong, so no tool loads.',fix('🟠 Fix that line, then close the app completely and open it again.','','The tool shows up in the app\'s list.'),/line \d+|error|expecting|invalid|extra data/],
 ['✅ It prints the settings','The file is fine. Does the tool\'s server start?','srv',/print|\{|mcpservers|fine|^(ok|yes)\b/]]],
srv:['Read the log of the tool\'s server. This is Claude Desktop as an example.','Get-Content "$env:APPDATA\\Claude\\logs\\mcp*.log" -Tail 20 (🪟) · tail -n 20 ~/Library/Logs/Claude/mcp*.log (🍎)',[
 ['🔎 ENOENT, or command not found','The app can\'t find the program that starts the tool.',fix('Write its full path in the settings, and restart the app.','Get-Command npx (🪟) · which npx (🐧 + 🍎)','The tool shows up in the app\'s list.'),/enoent|not found|not recognized/],
 ['🔐 401 or 403','The tool starts, but its own login fails.',fix('Sign in to the tool again, or give it a new token. Give it only the rights it needs.','','The tool answers a simple question.'),/\b401\b|\b403\b|unauthorized|denied/],
 ['💥 It closes right away','The tool crashes at the start.',fix('Run the same command from the settings in a terminal. There you see the real error, often a missing variable or package.','','It keeps running in the terminal.'),/clos|disconnect|crash|exit/],
 ['✅ It\'s connected and lists its tools','The tool is there. Then the agent may not use it, or doesn\'t know when.',fix('Look in the app if the tool is turned on and allowed for this chat. Then ask for it by name. If it works now, its description is too vague.','','The agent uses the tool.'),/connected|list|tools|^yes\b/]]],
wrong:['Ask the same thing in a new chat, and paste the right document into it. Is the answer right now?','',[
 ['❌ No, still wrong','The question is unclear, or it\'s too hard for this model.',fix('Ask one thing at a time, say how the answer should look, and tell it to say "I don\'t know". Then try a stronger model.','','Five test questions with known answers are right.'),/^no\b|still|wrong/],
 ['✅ Yes, now it\'s right','The model can do it. Your app gives it the wrong or old text.',fix('Look at what the app found for that question: is it the right file, with a recent date? Update the documents and let the app read them again.','ls -lt /PATH/knowledge-folder (🐧 + 🍎) · Get-ChildItem "C:\\PATH\\knowledge-folder" | Sort-Object LastWriteTime -Descending | Select-Object -First 10 Name, LastWriteTime (🪟)','The app gives the right answer and names its source.'),/^yes\b|right|correct/]]],
stop:['Stop the agent now, and turn off its key or token. Then tell me: did it read an email, a file or a web page right before?','',[
 ['💉 Yes, it read something','That text may have told it what to do (prompt injection).',fix('Tell the security team. Keep the text as evidence, and the log of every tool call after that point (📍 in the agent\'s settings or its admin page: Logs, Traces or History). Before it runs again: fewer tools, and a person approves risky steps.','','That log shows no more actions, and security has the evidence.'),/^yes\b|email|page|file/],
 ['🔑 No, nothing','Then it had more rights than it needs.',fix('Undo what you can. 🟠 Give it its own account with small rights, and let a person approve deletes, sends and payments.','','A test shows that it now asks first.'),/^no\b|nothing/]]]}
};

/* What the person typed or pasted -> the number of the result it fits, or -1 */
window.guideMatch=function(node,text){
 var low=function(s){return String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g,' ').trim()},t=low(text),plain=function(s){return low(s).replace(/[^a-z0-9<]+/g,' ').trim()};
 var same=node[2].findIndex(function(r){return plain(r[0])&&plain(r[0])===plain(t)});if(same>-1)return same;
 return node[2].findIndex(function(r){return typeof r[3]==='function'?r[3](t):r[3].test(t)})};
/* The first question for an issue, as 'topic:id' */
window.guideStart=function(slug,text){var list=window.GUIDE[slug].start,t=String(text).toLowerCase().replace(/[’‘`]/g,"'");
 for(var i=0;i<list.length;i++){var s=list[i];if(s.length===1)return slug+':'+s[0];if(s[0].test(t))return slug+':'+s[1]}};
window.guideNode=function(id){var at=id.indexOf(':');return window.GUIDE[id.slice(0,at)][id.slice(at+1)]};
/* 'id' in the topic of the question that leads there -> 'topic:id' */
window.guideGo=function(from,to){return to.indexOf(':')>-1?to:from.slice(0,from.indexOf(':')+1)+to};
})();
