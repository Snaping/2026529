cmake_minimum_required(VERSION 3.15)
project(HardwareInfoTool CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(NOT WIN32)
    message(FATAL_ERROR "This project requires Windows")
endif()

set(SRC_DIR ${CMAKE_SOURCE_DIR}/src)

set(SOURCES
    ${SRC_DIR}/main.cpp
    ${SRC_DIR}/WMIQuery.cpp
    ${SRC_DIR}/HardwareInfo.cpp
    ${SRC_DIR}/SystemInfo.cpp
    ${SRC_DIR}/CPUInfo.cpp
    ${SRC_DIR}/MemoryInfo.cpp
    ${SRC_DIR}/DiskInfo.cpp
    ${SRC_DIR}/MotherboardInfo.cpp
    ${SRC_DIR}/GPUInfo.cpp
    ${SRC_DIR}/NetworkInfo.cpp
    ${SRC_DIR}/ExportManager.cpp
    ${SRC_DIR}/PerformanceRating.cpp
    ${SRC_DIR}/MainWindow.cpp
    ${SRC_DIR}/TabPages.cpp
)

set(HEADERS
    ${SRC_DIR}/WMIQuery.h
    ${SRC_DIR}/HardwareInfo.h
    ${SRC_DIR}/ExportManager.h
    ${SRC_DIR}/PerformanceRating.h
    ${SRC_DIR}/MainWindow.h
    ${SRC_DIR}/TabPages.h
    ${SRC_DIR}/resource.h
)

set(RESOURCES
    ${SRC_DIR}/app.rc
)

add_executable(HardwareInfoTool WIN32
    ${SOURCES}
    ${HEADERS}
    ${RESOURCES}
)

target_link_libraries(HardwareInfoTool PRIVATE
    wbemuuid
    ole32
    oleaut32
    user32
    gdi32
    comctl32
    psapi
    version
)

target_compile_definitions(HardwareInfoTool PRIVATE
    UNICODE
    _UNICODE
    _WIN32_WINNT=0x0A00
    WINVER=0x0A00
    NOMINMAX
)

if(MSVC)
    target_compile_options(HardwareInfoTool PRIVATE
        /W3
        /utf-8
    )
endif()

set_target_properties(HardwareInfoTool PROPERTIES
    WIN32_EXECUTABLE TRUE
)
