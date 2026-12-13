# Security policy

## Supported versions

Only the latest version on the default branch receives fixes.

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's private reporting instead: open the **Security** tab
of the repository and choose **Report a vulnerability**.

Include what you found, how to reproduce it and what an attacker could do with it. You should get a
first answer within a week. Please give us time to release a fix before you publish the details.

## What matters most here

- The NASA API key. It must stay in the server function (`server/nasa-proxy.ts`) and never reach the
  browser, a response body, a test fixture or a commit.
- The proxy allow list. It must not become a way to request arbitrary paths or hosts.
- Content from NASA services is external input and must be shown as text, never run as HTML.

If you find a key committed to the history, report it privately so it can be revoked.
