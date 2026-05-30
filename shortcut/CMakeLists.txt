cmake_minimum_required(VERSION 3.15)
project(ShortcutManager LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(ShortcutManager WIN32
    src/main.cpp
    src/resource.rc
)

target_include_directories(ShortcutManager PRIVATE src)

target_link_libraries(ShortcutManager PRIVATE
    ole32
    oleaut32
    shell32
    comctl32
    comdlg32
    uuid
    shlwapi
)

target_compile_definitions(ShortcutManager PRIVATE
    UNICODE
    _UNICODE
    WIN32_LEAN_AND_MEAN
    _CRT_SECURE_NO_WARNINGS
)
