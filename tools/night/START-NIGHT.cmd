@echo off
title UncodeDev night run
cd /d "%~dp0..\.."
set PYTHONUTF8=1
set UNTIL=%~1
if "%UNTIL%"=="" set UNTIL=stop
".venv\Scripts\python.exe" tools\night\night_run.py --until %UNTIL%
".venv\Scripts\python.exe" tools\night\night_run.py --until %UNTIL% --again
".venv\Scripts\python.exe" tools\night\night_run.py --until %UNTIL% --again
".venv\Scripts\python.exe" tools\night\night_run.py --until %UNTIL% --again
pause
