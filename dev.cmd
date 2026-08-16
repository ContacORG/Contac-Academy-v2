@echo off
set "PATH=%ProgramFiles%\nodejs;%PATH%"
cd /d %~dp0
npm run dev
