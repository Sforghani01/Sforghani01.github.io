#!/usr/bin/env python3
"""Builds agent/troubleshooting-agent-windows.zip, and agent/playbook.json, which running agents read from the website. Run it after changing the agent, diagnose.js or the playbook (needs Node.js)."""
import json
import re
import subprocess
import zipfile
from pathlib import Path

APP = Path(__file__).resolve().parent
AGENT = APP.parent
PLAYBOOK = AGENT.parent / "study" / "troubleshooting"
READ_JS = """global.window={};for(const f of process.argv.slice(1))require(f);
process.stdout.write(JSON.stringify([window.PLAYBOOK,window.TOPIC_META]))"""

# One download for each system. Mac and Linux have their start files here, but aren't offered yet: add them to
# DOWNLOADS once they have been tried on a real machine, and give them a button on both pages.
DOWNLOADS = {"windows": ("Start on Windows.bat", 'Double-click "Start on Windows"')}
# "mac": ("Start on Mac.command", 'Double-click "Start on Mac"')
# "linux": ("start-linux.sh", "Run ./start-linux.sh")


def playbook_json():
    """The playbook for the page, plus each topic as plain text for the AI to read."""
    done = subprocess.run(["node", "-e", READ_JS, str(PLAYBOOK / "playbook-data.js"), str(PLAYBOOK / "topics-meta.js")],
                          capture_output=True, check=True)
    playbook, meta = json.loads(done.stdout)
    topics = []
    for topic, info in zip(playbook, meta):
        lines = [topic["t"], topic["flow"], "", "STEPS (stage | what to do | tool or command)"]
        lines += [f"\n{r[1]}" if r[0] == "§" else " | ".join(r) for r in topic["steps"]]
        lines += ["", "COMMANDS (command | what it does | when to use it)"]
        lines += [f"\n{r[1]}" if r[0] == "§" else " | ".join(r) for r in topic["cmds"]]
        topics.append({"slug": info["slug"] if info else "any-issue", "title": topic["t"], "text": "\n".join(lines)})
    return json.dumps({"playbook": playbook, "meta": meta, "texts": topics}, ensure_ascii=False, separators=(",", ":"))


def pack(system, files):
    """Zip the shared files with the start file for one system. Returns its size."""
    start, how = DOWNLOADS[system]
    files = {**files, start: (APP / start).read_bytes(), "README.txt": (APP / "README.txt").read_text(encoding="utf-8").replace("{START}", how).encode()}
    target = AGENT / f"troubleshooting-agent-{system}.zip"
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, body in files.items():
            script = name.endswith((".sh", ".command"))
            body = body.replace(b"\r\n", b"\n")  # Git may have changed the line endings
            if name.endswith((".bat", ".txt")):
                body = body.replace(b"\n", b"\r\n")  # Windows needs these in a .bat file
            entry = zipfile.ZipInfo(f"troubleshooting-agent/{name}", (2026, 1, 1, 0, 0, 0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            entry.create_system = 3  # so Mac and Linux keep the "can be started" mark
            entry.external_attr = (0o100755 if script else 0o100644) << 16
            archive.writestr(entry, body)
    return f"{target.stat().st_size / 1024:.0f} KB"


def main():
    files = {name: (APP / name).read_bytes() for name in ("agent.py", "ui.html", "requirements.txt")}
    files["diagnose.js"] = (AGENT / "diagnose.js").read_bytes()
    files["playbook-data.js"] = (PLAYBOOK / "playbook-data.js").read_bytes()
    files["playbook.json"] = playbook_json().encode()
    (AGENT / "playbook.json").write_bytes(files["playbook.json"])
    for system in DOWNLOADS:
        size = pack(system, files)
        for page in (AGENT / "index.html", AGENT.parent / "index.html"):  # both show the size on their download buttons
            text = page.read_text(encoding="utf-8")
            text = re.sub(rf"(Download for {system.title()} \()[^)]*", rf"\g<1>{size}", text)
            page.write_text(text, encoding="utf-8", newline="\n")
        print(f"Built the {system} download ({size})")


if __name__ == "__main__":
    main()
