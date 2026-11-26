@echo off

rd release /S /Q
md release
 
set CUR_DIR="%CD%"
set ZIPEXE_PATH=%CUR_DIR%\buildTools\7z\7z.exe
set OUT_PATH=%CUR_DIR%\release

xcopy bin\* release\bin\*
xcopy data release\data\ /Y /E /C
copy app.nw release\app.nw
copy run.bat release\run.bat

cd %OUT_PATH%
%ZIPEXE_PATH% a -r -tzip ..\release.zip *
cd..

echo Done!