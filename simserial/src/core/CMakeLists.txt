set(CORE_SOURCES
    Logger.h
    Logger.cpp
    SerialPortConfig.h
    SerialPortConfig.cpp
    VirtualPortManager.h
    VirtualPortManager.cpp
    SerialHookEngine.h
    SerialHookEngine.cpp
    DataRouter.h
    DataRouter.cpp
    SerialPortEnumerator.h
    SerialPortEnumerator.cpp
    PortPair.h
    PortPair.cpp
)

add_library(simserial-core STATIC ${CORE_SOURCES})

target_link_libraries(simserial-core PUBLIC
    Qt5::Core
    Qt5::SerialPort
    simserial-sdk
)

target_include_directories(simserial-core PUBLIC
    ${CMAKE_CURRENT_SOURCE_DIR}
)
