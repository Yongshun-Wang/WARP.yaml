# Read-only WARP+ diagnostics

Requires Node.js 22.12+ and a compatible Mihomo executable for the optional syntax check.
Run from the repository root.

```sh
node --test validation/plus.test.mjs validation/preview.test.mjs validation/client.test.mjs
node validation/plus.mjs --check <path-to-mihomo>
node validation/plus.mjs --trace
node validation/snapshot.mjs ../local-preview.html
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

Open validation/preview.html locally for a disconnected UI with a dummy input.
The optional snapshot command makes one read-only trace request before writing
a new offline HTML copy. By default only the WARP flag and UTC timestamp are retained.
It refuses to overwrite an existing file. The display does not refresh itself.
Use demo text only. No input is sent to the trace endpoint.

On Windows, append `--client` to the snapshot command to include the installed
official client's plan type and connection state. The CLI returns confidential
registration data. Only allowlisted labels are kept. The two local queries do
not change registration or routing. Missing or unexpected fields show as unknown.
The desktop registration is distinct from the devices behind the subscription.
