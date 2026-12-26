# Read-only WARP+ diagnostics

Requires Node.js 22.12+ and a compatible Mihomo executable for the optional syntax check.
Run from the repository root.

```sh
node --test validation/plus.test.mjs
node validation/plus.mjs --check <path-to-mihomo>
node validation/plus.mjs --trace
```

The offline check runs Mihomo in test mode with synthetic keys for the existing
WG, MASQUE H2 and H3 renderers. It passes configuration through stdin, does not
start a proxy, and never reads an existing profile. No deployment is required.

The optional trace contacts only https://www.cloudflare.com/cdn-cgi/trace.
It prints only the WARP flag for that request. Node may bypass a browser proxy.
An off result says nothing about a different route or license validity. A plus
result alone does not establish which device or subscription is responsible.
Neither test registers a device, binds a license, or reads production KV.

Do not paste license keys into this tool, logs, tickets or source control.
Acceptance for any future integration requires a supported provider binding flow,
confirmation of the relevant test device's paid entitlement and a trace through
that exact isolated tunnel, with fallback disabled. Do not forward licenses to
registration relays or scripts loaded from mutable third-party branches.
