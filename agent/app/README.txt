🤖 TROUBLESHOOTING AGENT
Made by Sol Forghani · https://sforghani01.github.io/agent/

START IT
1. Install Python 3.10 or newer: https://www.python.org/downloads/
   On Windows, tick "Add python.exe to PATH".
2. Unzip this folder.
3. {START}.
4. Its page opens in your browser. Type the issue and what to test.

WHAT IT DOES
It looks up the name, pings, tries the port, reads the certificate and sends a
GET or HEAD request. It changes nothing, and every check waits for your click.
Only test systems you are allowed to test.

Each time it opens, it reads the newest steps from the website. It sends nothing
there. To skip that, start it with --offline.

THE AI (OPTIONAL)
Paste your own key from Claude, ChatGPT or Gemini under "Keys" and pick a model.
The AI uses the website's steps first, then what it already knows, then an
internet search if the model has one. You can turn the search off.
The company charges that key for use, and maybe extra for searches. Your issue, the address and the results then
go to that company, with keys and passwords taken out. The agent forgets the key
when you close it. To skip pasting, set AGENT_AI_KEY on your computer.

REMOVE IT
Close the window and delete this folder.
