import {execFileSync} from 'node:child_process';
import {join} from 'node:path';

// Never return raw CLI output. Registration includes identifiers and a license.
export function readClient(run = runWindowsCli) {
    function field(args, select, allowed) {
        try {
            const value = select(JSON.parse(run(args)));
            return allowed.includes(value) ? value : 'unknown';
        } catch {
            return 'unknown';
        }
    }
    return {
        plan: field(['-j','registration','show'], x => x.account?.type,
            ['free','limited','unlimited','team']),
        state: field(['-j','status'], x => x.status,
            ['Connected','Disconnected','Connecting','Disconnecting','Paused'])
    };
}

function runWindowsCli(args) {
    if (process.platform !== 'win32') throw new Error('Windows only');
    const exe = join(process.env.ProgramFiles,'Cloudflare','Cloudflare WARP','warp-cli.exe');
    return execFileSync(exe,args,{encoding:'utf8',timeout:5000,windowsHide:true,
        stdio:['ignore','pipe','ignore'],maxBuffer:262144});
}
