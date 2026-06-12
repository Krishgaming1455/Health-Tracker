---
name: Vite workflow port registration
description: react-vite artifacts need their localPort registered in .replit [[ports]] or the workflow health-check always fails with DIDNT_OPEN_A_PORT
---

## Rule
When a react-vite (or any Vite) artifact is created and its assigned port is NOT in `.replit`'s `[[ports]]` section, the workflow health-check returns `openPorts: null` and marks the workflow as failed — even though Vite starts correctly and serves content.

**Why:** The Replit workflow monitor checks port accessibility through the system's registered port table. Unregistered ports (like 25567 or 5173 when not in [[ports]]) are invisible to the health-check.

**How to apply:** After creating any new artifact, verify its `localPort` appears in `.replit` [[ports]]. If missing, use `verifyAndReplaceDotReplit({ tempFilePath, dotReplitPath })` (available in code_execution sandbox) to add the mapping. The external port just needs to be any available port (e.g. 3000).

Example entry to add:
```toml
[[ports]]
localPort = 5173
externalPort = 3000
```
