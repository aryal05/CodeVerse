@echo off
setlocal
cd /d "%~dp0"

echo Starting the CodeVerse development server...
echo.

rem Stop only Next.js processes launched from this workspace.
rem Other Node applications and production build output are left untouched.
set "CODEVERSE_ROOT=%CD%"
powershell -NoProfile -Command "$nodeProcesses = Get-CimInstance Win32_Process -Filter 'name = ''node.exe'''; foreach ($nodeProcess in $nodeProcesses) { if ($nodeProcess.CommandLine -and $nodeProcess.CommandLine.Contains($env:CODEVERSE_ROOT) -and $nodeProcess.CommandLine -match 'next|postcss') { Stop-Process -Id $nodeProcess.ProcessId -Force -ErrorAction SilentlyContinue } }"

rem Isolate this preview from other Next.js development and production builds.
set "NEXT_DIST_DIR=.next-dev-codeverse-3000"
echo Preview: http://localhost:3000
echo Build cache: %NEXT_DIST_DIR%
echo.
call .\node_modules\.bin\next.cmd dev --turbopack --hostname 127.0.0.1 --port 3000

endlocal
