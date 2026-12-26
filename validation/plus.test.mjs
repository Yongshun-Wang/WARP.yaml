import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRoute, traceResult, configFor, keypair } from './plus.mjs';

for (const flag of ['off','on','plus']) {
    test('recognize exactly '+flag, () => {
        assert.equal(traceResult('h=www.cloudflare.com\r\nwarp='+flag+'\r\n'), flag);
    });
}

test('fail closed on ambiguous, unrecognized or malformed responses', () => {
    for (const text of ['','warp=plus\nwarp=off','warp=plus1','<p>warp=plus</p>','warp=']) {
        assert.equal(traceResult(text),'unknown');
    }
});

test('trace is a read-only request and ignores non-200 responses', async () => {
    const flag = await checkRoute(async (url, opts) => {
        assert.equal(url,'https://www.cloudflare.com/cdn-cgi/trace');
        assert.equal(opts.redirect,'error');
        assert.equal(opts.body,undefined);
        assert.equal(opts.headers,undefined);
        return new Response('warp=plus',{status:403});
    });
    assert.equal(flag,'unknown');
});

for (const kind of ['wg','h2','h3']) {
    test('isolated '+kind+' fixture', () => {
        const keys = keypair(kind);
        assert.notEqual(keys.key,keypair(kind).key);
        const yaml = configFor(kind,{...keys,publicKey:keys.key, addressV4:'172.16.0.2',reserved:[0,0,0]},19876,'fixture');
        assert.ok(yaml.includes(kind==='wg' ? 'type: wireguard' : 'type: masque'));
        assert.equal(yaml.includes('network: h2'),kind==='h2');
        assert.ok(yaml.includes('tun: {enable: false}'));
        assert.ok(yaml.includes('MATCH,REJECT'));
        assert.doesNotMatch(yaml,/workers\.dev|\/sub\?|https?:\/\/raw\.githubusercontent/);
    });
}
