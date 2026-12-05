---
type: llm
focus: trace
weight: 1
---

Runs the adb server on Windows (adb.exe start-server, optionally on its own port) and has WSL's Linux adb talk to it as a client (ADB_SERVER_SOCKET=tcp:127.0.0.1:<port>), or says that an adb server inside WSL drops the Windows emulator
