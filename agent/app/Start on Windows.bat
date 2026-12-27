@echo off
chcp 65001 >nul
title Troubleshooting Agent
cd /d "%~dp0"

if not exist agent.py (
  echo Please unzip the download first: right-click the zip file, then Extract All.
  pause
  exit /b 1
)

set "PY="
py -3 -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>&1 && set "PY=py -3"
if not defined PY python -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>&1 && set "PY=python"
if not defined PY (
  echo This needs Python 3.10 or newer. Get it from https://www.python.org/downloads/
  echo Tick "Add python.exe to PATH" when you install it, then start this again.
  pause
  exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
  echo Setting up. This happens once and takes about a minute...
  %PY% -m venv .venv
)
if not exist ".venv\Scripts\python.exe" (
  echo The setup did not work. Move this folder somewhere you can write to, like Documents, and try again.
  pause
  exit /b 1
)
".venv\Scripts\python.exe" -c "import anthropic, certifi" >nul 2>&1
if errorlevel 1 ".venv\Scripts\python.exe" -m pip install --quiet --disable-pip-version-check -r requirements.txt
if errorlevel 1 echo The AI part could not be installed. Everything else still works.

".venv\Scripts\python.exe" agent.py
pause
