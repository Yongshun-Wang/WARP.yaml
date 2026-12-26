import {readFile, writeFile} from 'node:fs/promises';
import {checkRoute} from './plus.mjs';

const [out, ...rest] = process.argv.slice(2);
if (!out?.endsWith('.html') || rest.length) throw new Error('Specify one new .html file');
const template = await readFile(new URL('preview.html',import.meta.url),'utf8');
const labels = {off:'本次请求未经过 WARP', on:'本次请求经过 WARP，未报告 Plus',
    plus:'本次请求报告 WARP+，未核实设备', unknown:'无法判断本次请求的状态'};
const flag = await checkRoute().catch(() => 'unknown');
const stamp = new Date().toISOString().slice(0,19).replace('T',' ');
const summary = '<code>warp=' + flag + '</code> · ' + labels[flag] + '<br>Node.js · ' + stamp + ' UTC';
await writeFile(out,template.replace('尚未载入本机检测快照', summary),{flag:'wx'});
console.log('Snapshot: warp=' + flag);
if (flag === 'unknown') process.exitCode = 2;
