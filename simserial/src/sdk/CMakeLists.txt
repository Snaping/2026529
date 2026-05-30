set(SDK_SOURCES
    IPlugin.h
    IDataFilter.h
    IProtocolParser.h
    PluginManager.h
    PluginManager.cpp
)

add_library(simserial-sdk STATIC ${SDK_SOURCES})

target_link_libraries(simserial-sdk PUBLIC
    Qt5::Core
)

target_include_directories(simserial-sdk PUBLIC
    ${CMAKE_CURRENT_SOURCE_DIR}
)
