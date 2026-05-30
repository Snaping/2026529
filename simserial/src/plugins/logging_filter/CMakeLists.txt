set(PLUGIN_SOURCES
    LoggingFilter.h
    LoggingFilter.cpp
)

add_library(logging_filter SHARED
    ${PLUGIN_SOURCES}
)

target_link_libraries(logging_filter PRIVATE
    Qt5::Core
    simserial-sdk
)

set_target_properties(logging_filter PROPERTIES
    LIBRARY_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin/plugins
    RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}/bin/plugins
)

if(MSVC)
    target_compile_options(logging_filter PRIVATE /utf-8)
endif()
