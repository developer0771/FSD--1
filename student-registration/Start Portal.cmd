@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\mongodb\package.json" (
  echo Installing project dependencies...
  call npm.cmd ci --prefix . --ignore-scripts --no-fund
  if errorlevel 1 goto failed
)
echo Keep this window open while you use the form.
echo Open the address printed below in your browser.
call npm.cmd start
if errorlevel 1 goto failed
exit /b 0
:failed
echo Check the error above and see README.md for help.
pause
exit /b 1
