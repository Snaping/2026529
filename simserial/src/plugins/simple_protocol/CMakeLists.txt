set(PLUGIN_SOURCES
    SimpleProtocol.h
    SimpleProtocol.cpp
)

add_library(simple_protocol SHARED
    ${PLUGIN_SOURCES}
)

target_link_libraries(simple_protocol PRIVATE
    Qt5::Core
    simserial-sdk
)

set_target_properties(simple_protocol PROPERTIES
    LIBRARY_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin/plugins
    RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin/plugins
)

if(MSVC)
    target_compile_options(simple_protocol PRIVATE /utf-8)
endif()
