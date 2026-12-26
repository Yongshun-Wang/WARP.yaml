import test from 'node:test';
import assert from 'node:assert/strict';
import {readClient} from './client.mjs';

test('read only two status fields and discard confidential registration data', () => {
    const calls = [];
    const result = readClient(args => {
        calls.push(args);
        return JSON.stringify({account:{type:'free',license:'fixture'},id:'fixture',status:'Disconnected'});
    });
    assert.deepEqual(calls,[['-j','registration','show'],['-j','status']]);
    assert.deepEqual(result,{plan:'free',state:'Disconnected'});
});

test('an unlimited plan never implies a connection or a verified tunnel', () => {
    const result = readClient(()=>'{"account":{"type":"unlimited"},"status":"Disconnected"}');
    assert.deepEqual(result,{plan:'unlimited',state:'Disconnected'});
});

test('missing or unexpected data stays unknown and is never rendered', () => {
    for (const run of [()=>{throw new Error('private');}, ()=>'invalid',
        ()=>'{"account":{"type":"<script>"},"status":"private"}']) {
        assert.deepEqual(readClient(run),{plan:'unknown',state:'unknown'});
    }
});

test('one failed command does not erase the other observation', () => {
    assert.deepEqual(readClient(args=>args.includes('status')?'{"status":"Connected"}':''),
        {plan:'unknown',state:'Connected'});
});
