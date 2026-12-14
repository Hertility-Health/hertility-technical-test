const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluateResult } = require('../dist/services/evaluateResult');

// README values are independent of the implementation under test.
const ranges = {
    AMH: [7.14, 95], FT4: [12, 22], PROL: [102, 496], OEST: [45, 854],
    FSH: [6, 12.5], LH: [2.4, 12.6], TEST: [0.5, 2], SHBG: [32.4, 128],
};

function group(...hormoneResults) {
    return { id: 1, userId: 101, hormoneResults };
}

for (const [code, [min, max]] of Object.entries(ranges)) {
    for (const [value, direction] of [
        [min - 0.01, 'LOW'], [min, null], [max, null], [max + 0.01, 'HIGH'],
    ]) {
        test(`${code} at ${value} is ${direction ?? 'in range'}`, () => {
            const measurement = { code, value, units: 'sample unit' };
            const result = evaluateResult(group(measurement));
            assert.equal(result.kind, 'valid');
            assert.equal(result.status, direction ? 'NOT IN RANGE' : 'IN RANGE');
            assert.ok(!('error' in result));
            assert.deepEqual(result.outOfRangeResults,
                direction ? [{ ...measurement, min, max, direction }] : []);
        });
    }
}

const low = { code: 'FSH', value: 5.5, units: 'IU/L' };
const high = { code: 'TEST', value: 2.03, units: 'nmol/L' };
const findings = [
    { ...low, min: 6, max: 12.5, direction: 'LOW' },
    { ...high, min: 0.5, max: 2, direction: 'HIGH' },
];

test('collects all findings in order without modifying the original record', () => {
    const input = group(low, { code: 'LH', value: 8, units: 'IU/L' }, high);
    const original = structuredClone(input);
    const result = evaluateResult(input);
    assert.deepEqual(input, original);
    assert.equal(result.kind, 'valid');
    assert.equal(result.status, 'NOT IN RANGE');
    assert.deepEqual(result.outOfRangeResults, findings);
});

function assertInvalid(result, expectedFindings) {
    assert.equal(result.kind, 'invalid');
    assert.ok(!('status' in result));
    assert.match(result.error, /\S/);
    assert.deepEqual(result.outOfRangeResults, expectedFindings);
}

test('an empty group has no overall status', () => {
    assertInvalid(evaluateResult(group()), []);
});

for (const code of ['XYZ', 'constructor', '__proto__', 'toString']) {
    test(`rejects unknown code ${code} even when other measurements are normal`, () => {
        const result = evaluateResult(group({ code: 'FT4', value: 15, units: 'pmol/L' },
            { code, value: 1, units: 'IU/L' }));
        assertInvalid(result, []);
        assert.ok(result.error.includes(code));
    });
}

const unknown = { code: 'XYZ', value: 3, units: 'IU/L' };
test('reports every unknown code', () => {
    const result = evaluateResult(group(unknown, { ...unknown, code: 'ABC' }));
    assertInvalid(result, []);
    assert.match(result.error, /XYZ/);
    assert.match(result.error, /ABC/);
});

for (const position of [0, 1, 2]) {
    test(`retains known findings with an unknown code at index ${position}`, () => {
        const measurements = [low, high];
        measurements.splice(position, 0, unknown);
        const result = evaluateResult(group(...measurements));
        assertInvalid(result, findings);
        assert.match(result.error, /XYZ/);
    });
}
