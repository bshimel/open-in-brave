@echo off
REM Log file location
set "logfile=%TEMP%\open-in-brave-log.txt"

REM Extract URL from protocol (removes "openbrave:" prefix)
set "fullurl=%~1"
set "url=%fullurl:openbrave:=%"

REM Log the execution
echo ================================ >> "%logfile%"
echo Timestamp: %date% %time% >> "%logfile%"
echo Full URL received: %fullurl% >> "%logfile%"
echo Cleaned URL: %url% >> "%logfile%"

REM Launch Brave with the URL
echo Attempting to launch Brave... >> "%logfile%"
start "" "C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe" "%url%"

REM Log the result
if %ERRORLEVEL% EQU 0 (
    echo Launch command executed successfully >> "%logfile%"
) else (
    echo ERROR: Launch command failed with error level %ERRORLEVEL% >> "%logfile%"
)
echo ================================ >> "%logfile%"
