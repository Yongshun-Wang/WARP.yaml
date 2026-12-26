import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html = readFileSync(new URL('preview.html',import.meta.url),'utf8');
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1];
function fixture() {
    const fields = Object.fromEntries([...html.matchAll(/ id="(\w+)"/g)].map(m=>[m[1],{value:''}]));
    const events = {};
    const addEventListener = (name,fn) => { events[name] = fn; };
    const document = {getElementById:id=>fields[id],addEventListener,hidden:true};
    runInNewContext(script,{document,window:{addEventListener}},{timeout:500});
    return {fields,events};
}

test('offline panel has no submit path or storage',()=>{
    assert.match(html,/connect-src 'none'/);
    assert.match(html,/form-action 'none'/);
    assert.match(html,/id="sample"[^>]*type="password"/);
    assert.doesNotMatch(html,/<form|\bsrc=|\bhref=|\bfetch\(|Storage|XMLHttpRequest|sendBeacon/i);
});

test('demo, reset and background clear never echo input',()=>{
    const {fields:f,events} = fixture();
    for (const clear of [f.clear.onclick,events.pagehide,events.pageshow,events.visibilitychange]) {
        f.demo.onclick();
        assert.equal(f.sample.value,'DEMO-ONLY');
        f.sample.value='placeholder';
        f.sample.oninput();
        assert.doesNotMatch(f.hint.textContent,/placeholder/);
        clear();
        assert.equal(f.sample.value,'');
    }
});

test('trace display is independent of license preview',()=>{
    const {fields:f} = fixture();
    f.demo.onclick();
    for (const [line,expected] of [['warp=plus',/未核实/],['warp=on',/未报告/],
        ['warp=off',/未经过/],['warp=plus1',/无法判断/],['warp=on warp=plus',/无法判断/]]) {
        f.flag.value=line;
        f.flag.oninput();
        assert.match(f.result.textContent,expected);
        assert.match(f.hint.textContent,/未绑定/);
    }
});
