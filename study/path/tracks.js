window.TRACKS=[
{id:"networking",t:"🌐 Networking",k:"network networking osi tcp ip dns dhcp nat subnet ports port routing switching vlan firewall vpn packet layer",
 steps:[
 ["🧩 1. Learn the basics",[["🌐 OSI cheat sheet: Networking Basics","cheatsheets/osi/#tab=🧩 Networking Basics","The words you need first: IP, MAC, subnet, gateway"],["🌐 OSI cheat sheet: the 7 layers","cheatsheets/osi/","What each layer does, bottom to top"],["🔌 OSI cheat sheet: Ports","cheatsheets/osi/#tab=🔌 Important Ports","The ports that come up every day"]]],
 ["🏠 2. Picture it",[["🏢 OSI Building analogy","study/osi-house/","7 floors = 7 layers, with attacks by floor and TCP/IP"],["🏎️ OSI Car analogy","study/osi-car/","The same layers as an F1 car"]]],
 ["🗺️ 3. See the diagrams",[["🌐 Network fundamentals","study/diagrams/topic.html?t=net","Layers, OSI vs TCP/IP, hardware, tools"],["🧮 IP, subnetting, DNS, DHCP and NAT","study/diagrams/topic.html?t=dns","How devices get an address and find each other"],["🔌 Ports, protocols and commands","study/diagrams/topic.html?t=ports","Which port does what, and how to test it"],["🔀 Routing and switching","study/diagrams/topic.html?t=routing","How traffic finds its way"],["🔥 Firewalls","study/diagrams/topic.html?t=fw","Types, rules, DMZ, troubleshooting"],["🔐 VPN and tunnels","study/diagrams/topic.html?t=vpn","Site-to-site and remote access"]]],
 ["🛠️ 4. Troubleshoot it",[["👑 Master troubleshooting flow","study/troubleshooting/","The one flow for any issue"],["🧭 DNS","study/troubleshooting/topic.html?t=dns","Name → IP problems"],["🏭 Network + OT / IoT","study/troubleshooting/topic.html?t=ot-network","Link → VLAN → IP → Route → Firewall → Port"],["📜 TLS / Certificates","study/troubleshooting/topic.html?t=tls","When the connection works but the handshake fails"]]],
 ["⌨️ 5. Practice the commands",[["🪟 Windows cheat sheet: Commands","cheatsheets/windows/#tab=⌨️ Commands","ipconfig, nslookup, Test-NetConnection"],["🐧 Linux cheat sheet: Commands","cheatsheets/linux/#tab=⌨️ Commands","ip, dig, ss, curl"]]]],
 rel:["ot","security","web"]},
{id:"ot",t:"🏭 OT and IoT",k:"ot iot iiot ics scada plc hmi purdue modbus dnp3 industrial factory operational technology",
 steps:[
 ["🧩 1. Learn the basics",[["🏭 OT / IoT cheat sheet: OT Basics","cheatsheets/ot-iot/#tab=🏭 OT Basics","PLC, HMI, SCADA, historian, Purdue"],["🏢 OT / IoT cheat sheet: Purdue Model","cheatsheets/ot-iot/#tab=🏢 Purdue Model","Levels 0–5 and the DMZ"],["📡 OT / IoT cheat sheet: Protocols","cheatsheets/ot-iot/#tab=📡 OT + IoT Protocols","Modbus, DNP3, S7, MQTT and their ports"]]],
 ["🏠 2. Picture it",[["🏠 OT / IoT House analogy","study/ot-house/","The Purdue levels as floors of a house"],["🏎️ OT / IoT Car analogy","study/ot-car/","The same levels as an F1 car"]]],
 ["🗺️ 3. See the diagrams",[["🏭 OT and IoT networks","study/diagrams/topic.html?t=ot","Purdue, IT vs OT, passive monitoring, securing OT"]]],
 ["🛠️ 4. Troubleshoot it",[["🏭 Network + OT / IoT","study/troubleshooting/topic.html?t=ot-network","Device unreachable, slow or dropping"]]],
 ["🛡️ 5. Secure it",[["📶 IoT Devices + Risks","cheatsheets/ot-iot/#tab=📶 IoT Devices + Risks","Cameras, badge readers, BMS"],["🛡️ OT Security","cheatsheets/ot-iot/#tab=🛡️ OT Security","Inventory, segment, monitor, remote access"]]]],
 rel:["networking","security"]},
{id:"security",t:"🛡️ Security fundamentals",k:"security cyber fundamentals cia attack threat vulnerability risk mitre att&ck owasp phishing malware ransomware",
 steps:[
 ["🧩 1. Learn the basics",[["🛡️ Security fundamentals diagrams","study/diagrams/topic.html?t=fund","Terms, attacks and testing, under the hood"],["🧱 Controls, frameworks and governance","study/diagrams/topic.html?t=gov","NIST, ISO, controls"]]],
 ["🏠 2. Picture it",[["🏠 MITRE ATT&CK House","study/mitre-house/","The 14 tactics as a burglary"],["🏎️ MITRE ATT&CK Car","study/mitre-car/","The same tactics as an F1 car"],["🏠 OWASP Top 10 House","study/owasp-house/","Ten ways a burglar gets in"],["🏢 OSI Building: Attacks by floor","study/osi-house/","Which attack hits which layer"]]],
 ["📚 3. Cheat sheets",[["🛡️ MITRE ATT&CK cheat sheet","cheatsheets/mitre/","Tactics and techniques"],["🔐 OWASP Top 10 cheat sheet","cheatsheets/owasp/","The 2025 web app risks"]]],
 ["🗺️ 4. See the diagrams",[["🧰 Security tools","study/diagrams/topic.html?t=tools","Which tool does what"],["🚨 SOC, SIEM and SOAR","study/diagrams/topic.html?t=soc","How alerts become action"],["🤖 AI in security","study/diagrams/topic.html?t=ai","Where AI helps and where it hurts"]]]],
 rel:["identity","soc","networking"]},
{id:"identity",t:"🔑 Identity and access",k:"identity iam access sso saml oidc oauth kerberos ldap active directory ad pam password mfa entra",
 steps:[
 ["🗺️ 1. See the big picture",[["🔑 Identity and access diagrams","study/diagrams/topic.html?t=iam","Authentication vs authorization, SSO, PAM"]]],
 ["📚 2. Cheat sheets",[["🪟 Windows cheat sheet: Basics","cheatsheets/windows/#tab=🧩 Basics","AD, domain controllers, accounts"],["🐧 Linux cheat sheet: Basics","cheatsheets/linux/#tab=🧩 Basics","Users, SSH, sudo"]]],
 ["🛠️ 3. Troubleshoot it",[["🔑 SSO (SAML + OIDC)","study/troubleshooting/topic.html?t=sso","Everyone = config, one user = claim"],["🎟️ Kerberos","study/troubleshooting/topic.html?t=kerberos","Time, DNS, SPN, Account"],["📇 LDAP / User Lookup","study/troubleshooting/topic.html?t=ldap","Bind account and certificate"],["🔐 PAM Password Rotation","study/troubleshooting/topic.html?t=pam-rotation","Same flow for every vendor"],["🌉 AD Bridging","study/troubleshooting/topic.html?t=ad-bridging","AD user can't log in to Linux"]]]],
 rel:["security","cloud"]},
{id:"soc",t:"🚨 SOC, SIEM and SOAR",k:"soc siem soar automation playbook workflow alert incident detection response",
 steps:[
 ["🗺️ 1. See the big picture",[["🚨 SOC, SIEM and SOAR diagrams","study/diagrams/topic.html?t=soc","How alerts flow"]]],
 ["🏠 2. Picture it",[["🏠 SOAR House","study/soar-house/","12 steps of a playbook"],["🏎️ SOAR Car","study/soar-car/","The same steps in an F1 garage"]]],
 ["📚 3. Cheat sheet",[["⚙️ SOAR cheat sheet","cheatsheets/soar/","Triggers, loops, branches"]]],
 ["🛠️ 4. Troubleshoot it",[["⚙️ SOAR","study/troubleshooting/topic.html?t=soar","Failed run, wrong branch, or no run"]]]],
 rel:["security","web"]},
{id:"cloud",t:"☁️ Cloud and containers",k:"cloud aws azure gcp google iam s3 kubernetes k8s docker container ci cd pipeline devops",
 steps:[
 ["📚 1. Learn the basics",[["☁️ Cloud cheat sheet","cheatsheets/cloud/","AWS, Azure, Google Cloud side by side"],["🐳 Containers cheat sheet","cheatsheets/containers/","Docker and Kubernetes"]]],
 ["🏠 2. Picture it",[["☁️ Cloud Buildings","study/cloud-buildings/","Cloud as an apartment building"],["🏢 Containers + Kubernetes Building","study/k8s-building/","Pods, nodes, services"],["🏠 CI/CD House","study/cicd-house/","Code to production"],["🏎️ CI/CD Car","study/cicd-car/","The same pipeline as a car factory"]]],
 ["🛠️ 3. Troubleshoot it",[["☁️ Cloud Access / API","study/troubleshooting/topic.html?t=cloud","Which identity is making the call"],["🐳 Containers + Kubernetes","study/troubleshooting/topic.html?t=containers","Image → Config → Resources → Network → Access"]]]],
 rel:["identity","web"]},
{id:"web",t:"🌍 Web, APIs and JSON",k:"web website api rest http https json jq curl status code tls certificate browser html integration",
 steps:[
 ["📚 1. Learn the basics",[["🌍 Websites cheat sheet","cheatsheets/web/","How a page loads"],["🌐 API cheat sheet","cheatsheets/api/","Status codes, auth, curl"]]],
 ["🛡️ 2. The risks",[["🔐 OWASP Top 10 cheat sheet","cheatsheets/owasp/","The 2025 web app risks"],["🏠 OWASP House","study/owasp-house/","Ten ways in"],["🏎️ OWASP Car","study/owasp-car/","Ten ways a rival gets at the car"]]],
 ["🛠️ 3. Troubleshoot it",[["🌍 Website","study/troubleshooting/topic.html?t=website","Won't load, looks wrong, old version"],["🌐 API","study/troubleshooting/topic.html?t=api","401 who, 403 what, 4xx me, 5xx them"],["🧾 JSON","study/troubleshooting/topic.html?t=json","Validate → Syntax → Types → Path"],["📜 TLS / Certificates","study/troubleshooting/topic.html?t=tls","curl = THAT · openssl = WHY"]]]],
 rel:["security","cloud"]},
{id:"os",t:"💻 Windows and Linux",k:"windows linux powershell bash ssh winrm event log admin server os operating system",
 steps:[
 ["📚 1. Cheat sheets",[["🪟 Windows cheat sheet","cheatsheets/windows/","Basics, commands, PowerShell"],["🐧 Linux cheat sheet","cheatsheets/linux/","Basics and commands"],["🐍 Python cheat sheet","cheatsheets/python/","Scripting basics"]]],
 ["🛠️ 2. Troubleshoot it",[["🪟 Windows","study/troubleshooting/topic.html?t=windows","Login, remote access or rotation fails"],["🐧 Linux","study/troubleshooting/topic.html?t=linux","Reach it? SSH running? Keys right?"]]]],
 rel:["identity","networking"]},
{id:"ai",t:"🤖 AI tools and agents",k:"ai artificial intelligence llm agent chatgpt claude copilot gemini prompt mcp",
 steps:[
 ["🗺️ 1. Diagrams",[["🧠 AI tools and assistants","study/diagrams/topic.html?t=aitools","Choosing an assistant, building agents, AI at work"],["🤖 AI in security","study/diagrams/topic.html?t=ai","Where AI fits in security"]]]],
 rel:["security"]},
{id:"career",t:"🎓 Careers and the market",k:"career job certification cert interview market company vendor hiring",
 steps:[
 ["🗺️ 1. Diagrams",[["🎓 Careers and certifications","study/diagrams/topic.html?t=career","Paths, certs, getting hired"],["🏢 Security market","study/diagrams/topic.html?t=market","Deals, leaders, startups"]]]],
 rel:["security","ai"]},
{id:"erp",t:"🏢 ERP",k:"erp sap netsuite oracle finance payment invoice",
 steps:[["📚 1. Cheat sheet",[["🏢 ERP cheat sheet","cheatsheets/erp/","Modules and terms"]]],["🛠️ 2. Troubleshoot it",[["🏢 ERP","study/troubleshooting/topic.html?t=erp","Who → Roles → Money → Data → Keys"]]]],
 rel:["web","identity"]}
];
