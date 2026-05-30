cmake_minimum_required(VERSION 3.15)
project(DbgSerial VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(MSVC)
    add_compile_options(/W4 /permissive-)
    add_definitions(-D_UNICODE -DUNICODE -DWIN32_LEAN_AND_MEAN)
endif()

set(SOURCES
    src/main.cpp
    src/SerialPort.cpp
    src/MainWindow.cpp
)

set(HEADERS
    src/SerialPort.h
    src/MainWindow.h
    src/resource.h
)

add_executable(DbgSerial WIN32
    ${SOURCES}
    ${HEADERS}
    res/app.rc
)

target_link_libraries(DbgSerial PRIVATE
    user32
    gdi32
    comctl32
    setupapi
)

set_target_properties(DbgSerial PROPERTIES
    WIN32_EXECUTABLE TRUE
    OUTPUT_NAME "DbgSerial"
)

add_executable(SerialEcho
    src/SerialEcho.cpp
)

target_link_libraries(SerialEcho PRIVATE
    user32
    setupapi
)

set_target_properties(SerialEcho PROPERTIES
    OUTPUT_NAME "SerialEcho"
)
