const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const express = require('express');
const { resultsRouter } = require('../dist/routers/results');
const samples = require('../src/data/results.json');

test('GET /results preserves sample order and returns all eight findings', async t => {
    const app = express();
    app.use('/results', resultsRouter);
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => new Promise(resolve => server.close(resolve)));

    const response = await fetch(`http://127.0.0.1:${server.address().port}/results`, {
        signal: AbortSignal.timeout(5000),
    });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^application\/json/);
    const rows = await response.json();
    assert.equal(rows.length, 15);
    assert.deepEqual(rows.map(({ id, userId, hormoneResults }) => ({ id, userId, hormoneResults })), samples);
    assert.ok(rows.every(row => row.kind === 'valid' && !('error' in row)));
    assert.equal(rows.filter(row => row.status === 'IN RANGE').length, 10);
    assert.deepEqual(rows.filter(row => row.status === 'NOT IN RANGE').map(row => row.id),
        [1, 5, 9, 12, 14]);
    assert.deepEqual(rows.flatMap(row => row.outOfRangeResults.map(item =>
        [row.id, item.code, item.direction])), [
        [1, 'AMH', 'HIGH'],
        [5, 'FSH', 'LOW'], [5, 'TEST', 'HIGH'],
        [9, 'TEST', 'HIGH'],
        [12, 'AMH', 'HIGH'], [12, 'FSH', 'HIGH'], [12, 'LH', 'HIGH'],
        [14, 'AMH', 'LOW'],
    ]);
});
