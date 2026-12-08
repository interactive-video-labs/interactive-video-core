# Security Policy

## Supported Versions

Security fixes are provided for the latest published release of
`@interactive-video-labs/core` and the current `main` branch. Older releases
may receive fixes when maintainers determine that an issue is severe or
otherwise appropriate for backporting.

| Version                      | Supported                           |
| :--------------------------- | :---------------------------------- |
| Latest published npm release | Yes                                 |
| `main` branch                | Yes                                 |
| Older releases               | No, except by maintainer discretion |

## Reporting a Vulnerability

Please report suspected vulnerabilities privately through GitHub:

1. Open the [security advisory form](https://github.com/interactive-video-labs/interactive-video-core/security/advisories/new).
2. Describe the affected component and version, reproduction steps, potential
   impact, and any proof of concept or suggested remediation.
3. Do not include credentials, personal data, signed media URLs, or live
   service data in a public issue or report.

If private vulnerability reporting is unavailable, open a minimal GitHub issue
without sensitive details and note that you need a private channel. Do not
publish a full proof of concept or exploit before maintainers coordinate a
disclosure.

Reports are reviewed as time permits. We will acknowledge credible reports,
confirm whether the issue is accepted, and work with the reporter on an
appropriate fix and disclosure timeline. Timelines may vary based on severity,
reproducer quality, and maintainer availability.

Please allow maintainers to investigate and release a fix before public
disclosure. We will credit reporters who want to be acknowledged, unless they
prefer to remain anonymous.

## Security Considerations

This library is a browser-side interactive video engine. Applications that
integrate it remain responsible for the security of their video sources, APIs,
authentication, WebSocket services, and decision-adapter storage.

- Validate and authorize every remote API or WebSocket request on the server.
- Use HTTPS and short-lived, scoped credentials or signed URLs for media and
  API access.
- Never expose privileged API keys or secrets in browser code or package
  configuration.
- Treat decision and live-sync data as untrusted input and validate it before
  use.
- Be aware that `LocalStorageDecisionAdapter` stores decision history in
  browser storage, where it may be readable or modified by scripts running in
  the same origin.
- Use server-side enforcement for protected media and premium content. The
  optional context-menu, download, Picture-in-Picture, shortcut, and watermark
  protections in `IVLabsPlayer` are deterrents only; they do not prevent screen
  recording or media extraction.

## Out of Scope

The following reports are not considered vulnerabilities by themselves unless
they demonstrate a security impact in this project:

- Attacks that require physical access to an unlocked end-user device.
- Information exposed through browser developer tools or browser storage.
- Screenshots, screen recording, or content extraction that bypasses
  client-side deterrents only.
- Vulnerabilities only in third-party dependencies, without a demonstrated
  impact in this package.
- Denial-of-service findings that require access to local development tooling
  or rely on unrealistic resource assumptions.

## Safe Testing

Do not test vulnerabilities against systems or accounts you do not own or have
explicit permission to test. Minimize test data, avoid modifying production
content, and stop testing if it could affect availability or privacy.
