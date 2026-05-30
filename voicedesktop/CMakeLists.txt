cmake_minimum_required(VERSION 3.15)
project(VoiceDesktop LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(VoiceDesktop WIN32
    src/main.cpp
)

target_include_directories(VoiceDesktop PRIVATE ${CMAKE_SOURCE_DIR}/src)

target_link_libraries(VoiceDesktop PRIVATE
    d2d1
    ole32
    oleaut32
    uuid
    mmdevapi
    dwmapi
    user32
    gdi32
    kernel32
    shlwapi
)

if(MSVC)
    target_compile_options(VoiceDesktop PRIVATE /W3 /O2 /utf-8)
endif()

set_target_properties(VoiceDesktop PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin"
)
