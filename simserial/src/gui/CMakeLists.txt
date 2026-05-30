set(GUI_SOURCES
    main.cpp
    MainWindow.h
    MainWindow.cpp
    TerminalWidget.h
    TerminalWidget.cpp
    PortConfigDialog.h
    PortConfigDialog.cpp
    PortMonitorWidget.h
    PortMonitorWidget.cpp
    DataVisualizerWidget.h
    DataVisualizerWidget.cpp
    HookControlWidget.h
    HookControlWidget.cpp
    PluginManagerWidget.h
    PluginManagerWidget.cpp
    VirtualPortWidget.h
    VirtualPortWidget.cpp
    IPCServer.h
    IPCServer.cpp
)

add_executable(SimSerial
    ${GUI_SOURCES}
)

target_link_libraries(SimSerial PRIVATE
    Qt5::Core
    Qt5::Widgets
    Qt5::SerialPort
    Qt5::Network
    simserial-core
    simserial-sdk
)

set_target_properties(SimSerial PROPERTIES
    WIN32_EXECUTABLE TRUE
)

if(MSVC)
    target_compile_options(SimSerial PRIVATE /utf-8)
endif()
