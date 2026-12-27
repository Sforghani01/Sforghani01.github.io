#!/bin/sh
# Starts the Troubleshooting Agent on Linux and Mac
cd "$(dirname "$0")" || exit 1

if ! python3 -c 'import sys; sys.exit(sys.version_info < (3, 10))' 2>/dev/null; then
  echo "This needs Python 3.10 or newer. Get it from https://www.python.org/downloads/"
  exit 1
fi
if [ ! -x .venv/bin/pip ]; then
  echo "Setting up. This happens once and takes about a minute..."
  python3 -m venv --clear .venv || { echo "The setup did not work. On Ubuntu or Debian, run: sudo apt install python3-venv"; exit 1; }
fi
.venv/bin/python -c 'import anthropic, certifi' 2>/dev/null ||
  .venv/bin/python -m pip install --quiet --disable-pip-version-check -r requirements.txt ||
  echo "The AI part could not be installed. Everything else still works."

exec .venv/bin/python agent.py "$@"
