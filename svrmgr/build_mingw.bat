@echo off
echo ========================================
echo Building Service Manager Tool (MinGW)
echo ========================================
echo.

where g++ >nul 2>nul
if errorlevel 1 (
    echo ERROR: g++ compiler not found!
    echo Please install MinGW and add it to PATH.
    echo.
    exit /b 1
)

echo [1/5] Compiling resource file...
windres resource.rc -o resource.o
if errorlevel 1 (
    echo ERROR: Failed to compile resource file!
    exit /b 1
)

echo [2/5] Compiling ServiceManager.cpp...
g++ -std=c++17 -O2 -municode -D_UNICODE -DUNICODE -c ServiceManager.cpp -o ServiceManager.o
if errorlevel 1 goto build_error

echo [3/5] Compiling DependencyGraph.cpp...
g++ -std=c++17 -O2 -municode -D_UNICODE -DUNICODE -c DependencyGraph.cpp -o DependencyGraph.o
if errorlevel 1 goto build_error

echo [4/5] Compiling main.cpp...
g++ -std=c++17 -O2 -municode -D_UNICODE -DUNICODE -c main.cpp -o main.o
if errorlevel 1 goto build_error

echo [5/5] Linking...
g++ -municode -mwindows main.o ServiceManager.o DependencyGraph.o resource.o -luser32 -lgdi32 -ladvapi32 -lcomctl32 -o ServiceManager.exe
if errorlevel 1 goto build_error

echo.
echo ========================================
echo BUILD SUCCESS! ServiceManager.exe created
echo ========================================
echo.

if exist *.o del *.o
if exist *.res del *.res
goto build_end

:build_error
echo.
echo ========================================
echo BUILD FAILED!
echo ========================================
echo.
if exist *.o del *.o
if exist *.res del *.res

:build_end
