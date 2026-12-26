import {readFile, writeFile} from 'node:fs/promises';
import {checkRoute} from './plus.mjs';
import {readClient} from './client.mjs';

const [out, ...rest] = process.argv.slice(2);
if (!out?.endsWith('.html') || rest.length > 1 || (rest.length && rest[0] !== '--client'))
    throw new Error('Specify one new .html file and optionally --client');
const template = await readFile(new URL('preview.html',import.meta.url),'utf8');
const labels = {off:'本次请求未经过 WARP', on:'本次请求经过 WARP，未报告 Plus',
    plus:'本次请求报告 WARP+，未核实设备', unknown:'无法判断本次请求的状态'};
const client = rest.length ? readClient() : null;
const flag = await checkRoute().catch(() => 'unknown');
const stamp = new Date().toISOString().slice(0,19).replace('T',' ');
const desktop = client ? 'Windows 官方客户端 · 套餐 <code>' + client.plan +
    '</code> · 状态 <code>' + client.state + '</code><br>' : '';
const summary = desktop + '本机请求 · <code>warp=' + flag + '</code> · ' + labels[flag] +
    '<br>自建 WireGuard / MASQUE · 未经指定隧道验证<br>Node.js · ' + stamp + ' UTC';
await writeFile(out,template.replace('尚未载入本机检测快照', summary),{flag:'wx'});
console.log('Snapshot: warp=' + flag);
if (flag === 'unknown') process.exitCode = 2;
