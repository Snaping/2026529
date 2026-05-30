set(HOOK_SOURCES
    dllmain.cpp
    SerialHook.h
    SerialHook.cpp
    HookConfig.h
    HookConfig.cpp
    IPCManager.h
    IPCManager.cpp
)

add_library(simserial-hook SHARED ${HOOK_SOURCES})

target_compile_definitions(simserial-hook PRIVATE SIMSERIAL_HOOK_EXPORTS)

target_link_libraries(simserial-hook PRIVATE
    Qt5::Core
    Qt5::Network
    psapi
)

set_target_properties(simserial-hook PROPERTIES
    OUTPUT_NAME "simserial-hook"
    PREFIX ""
)
