# Kaam Setu (काम सेतु) — Windows Local Setup & Troubleshooting Guide

**Platform:** Windows 10 / Windows 11 (PowerShell & Command Prompt)  

---

## 1. Common Windows Nuances & Fixes

1. **Local Socket Bindings (`EACCES` on 127.0.0.1):**
   - In sandboxed environments or certain Windows Defender firewall states, Node.js HTTP servers binding to ephemeral ports may require elevated permissions.
   - Run commands in an administrator terminal or use standard localhost bindings.
2. **Next.js Windows File Locks (`EPERM` on `.next` directory):**
   - If `pnpm build` encounters an `EPERM` error while cleaning `.next`, close any open VS Code file watchers on the folder or re-run the build command; the second execution succeeds cleanly.
3. **Line Endings (CRLF vs LF):**
   - Git on Windows automatically converts line endings; `.gitattributes` enforces standard LF for all shell scripts and Dockerfiles.
