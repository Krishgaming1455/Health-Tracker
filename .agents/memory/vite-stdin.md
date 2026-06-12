---
name: Stdin keep-alive for Vite workflows
description: Vite v6+ shuts down when stdin closes; workflow runners close stdin, causing Vite to exit silently after printing "ready"
---

## Rule
In Vite v6+, if stdin receives EOF (closed pipe), Vite calls `server.close()` and exits. Workflow runners (Replit's artifact workflow system) run processes with stdin closed, causing Vite to exit right after "ready in Xms".

**Why:** Vite listens for keyboard shortcuts (h, q, etc.) on stdin. When the workflow runner closes stdin, Vite interprets EOF as a quit signal.

**How to apply:** Prefix the `dev` script in package.json with `tail -f /dev/null |` to keep stdin permanently open:
```json
"dev": "tail -f /dev/null | vite --config vite.config.ts --host 0.0.0.0"
```
This keeps stdin open with a never-ending stream, preventing Vite from receiving EOF.
