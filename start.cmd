@echo off
cd /d "%~dp0"
python -X utf8 frontier.pyz
if errorlevel 1 pause
