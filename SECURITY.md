# Security

Claude Sessions runs entirely on your machine: no accounts, no telemetry, no outbound requests.
The local server listens on `127.0.0.1` only, requires a per-launch token, checks the Host header,
serves a strict Content-Security-Policy and only acts on folders, files and sessions that its own scan reported.

Found a vulnerability? Please open a private report through GitHub:
**Security tab > Report a vulnerability**. Do not post details in a public issue.
