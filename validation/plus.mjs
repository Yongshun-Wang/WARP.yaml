// Read-only diagnostics. This module has no registration or license input path.
import { generateKeyPairSync, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { GetAmneziaWG, GetMASQUEH2, GetMASQUEH3 } from '../_worker.js';

const traceURL = 'https://www.cloudflare.com/cdn-cgi/trace';
const formats = { wg: GetAmneziaWG, h2: GetMASQUEH2, h3: GetMASQUEH3 };

export function keypair(kind) {
    const wg = kind === 'wg';
    const pair = wg ? generateKeyPairSync('x25519') : generateKeyPairSync('ec', { namedCurve:'prime256v1' });
    const priv = pair.privateKey.export({ type: wg ? 'pkcs8' : 'sec1', format:'der' });
    const pub = pair.publicKey.export({ type:'spki', format:'der' });
    return { privateKey: (wg ? priv.subarray(-32) : priv).toString('base64'),
        key: (wg ? pub.subarray(-32) : pub).toString('base64') };
}

export function configFor(kind, dev, port, auth) {
    const node = formats[kind](dev, undefined, 'probe');
    return `mixed-port: ${port}
allow-lan: false
bind-address: 127.0.0.1
authentication: ["probe:${auth}"]
mode: rule
log-level: silent
tun: {enable: false}
proxies:${node}
rules:
  - DOMAIN,www.cloudflare.com,probe
  - MATCH,REJECT
`;
}

export function traceResult(text) {
    const flags = text.split(/\r?\n/).filter(line => line.startsWith('warp='));
    const value = flags.length === 1 ? flags[0].slice(5) : null;
    return ['off','on','plus'].includes(value) ? value : 'unknown';
}

export async function checkRoute(get = fetch) {
    const response = await get(traceURL, {redirect:'error', cache:'no-store',
        signal:AbortSignal.timeout(12000)});
    if (response.status !== 200) return 'unknown';
    return traceResult(await response.text());
}

function testConfig(bin, kind) {
    // Synthetic credentials are never used to start a tunnel.
    const pair = keypair(kind);
    const dev = {...pair,publicKey:pair.key,serverPublicKey:pair.key,
        addressV4:'172.16.0.2',reserved:[0,0,0]};
    const dir = mkdtempSync(join(tmpdir(),'plus-check-'));
    try {
        const result = spawnSync(bin,['-d',dir,'-f','-','-t'],{
            input:configFor(kind, dev, 19876, randomUUID()),
            stdio:['pipe','ignore','ignore'], windowsHide:true, timeout:10000
        });
        if (result.status !== 0) throw new Error('Config check failed: '+kind);
        console.log(kind,'CONFIG_OK');
    } finally {
        rmSync(dir,{recursive:true,force:true});
    }
}

async function main() {
    const [mode,bin] = process.argv.slice(2);
    if (mode === '--check' && bin && process.argv.length === 4) {
        for (const kind of Object.keys(formats)) testConfig(bin,kind);
    } else if (mode === '--trace' && process.argv.length === 3) {
        const value = await checkRoute();
        console.log('Current request only: warp='+value);
        if (value === 'unknown') process.exitCode = 2;
    } else throw new Error('Use --check <mihomo-path> or --trace');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    main().catch(()=>{ console.error('Validation failed'); process.exitCode = 1; });
}
