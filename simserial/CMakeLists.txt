cmake_minimum_required(VERSION 3.16)
project(SimSerial VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_AUTOMOC ON)
set(CMAKE_AUTORCC ON)
set(CMAKE_AUTOUIC ON)

set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin)
set(CMAKE_LIBRARY_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/lib)
set(CMAKE_ARCHIVE_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/lib)

option(BUILD_TESTS "Build tests" OFF)
option(BUILD_PLUGINS "Build plugins" ON)

find_package(Qt5 5.14 COMPONENTS Core Widgets SerialPort Network REQUIRED)

include_directories(${CMAKE_SOURCE_DIR}/src)

add_subdirectory(src/core)
add_subdirectory(src/sdk)
add_subdirectory(src/hook_dll)
add_subdirectory(src/gui)
add_subdirectory(src/plugins)

if(BUILD_TESTS)
    enable_testing()
    add_subdirectory(tests)
endif()
