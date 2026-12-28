@echo off
rem Parsomen Deniz: guclu ekran kartinda acar
set "C=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%C%" set "C=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%C%" ( start "" "%~dp0index.html" & exit /b )
set "D=%~dp0"
start "" "%C%" --force_high_performance_gpu --no-first-run --no-default-browser-check --user-data-dir="%LOCALAPPDATA%\ParsomenDeniz" --start-maximized --app="file:///%D:\=/%Parsomen_Deniz.html"
