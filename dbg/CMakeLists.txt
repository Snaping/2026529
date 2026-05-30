cmake_minimum_required(VERSION 3.15)
project(SimpleDebugger VERSION 1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

set(SOURCES
    src/main.cpp
    src/Debugger.cpp
    src/Debugger.h
    src/MainWindow.cpp
    src/MainWindow.h
    src/DisasmView.cpp
    src/DisasmView.h
    src/MemoryView.cpp
    src/MemoryView.h
    src/RegistersView.cpp
    src/RegistersView.h
    src/Resource.rc
)

add_executable(SimpleDebugger WIN32 ${SOURCES})

target_link_libraries(SimpleDebugger PRIVATE
    user32
    gdi32
    kernel32
    dbghelp
)

target_compile_definitions(SimpleDebugger PRIVATE
    UNICODE
    _UNICODE
    WIN32_LEAN_AND_MEAN
)
