
//importing tools for tests + function
import { test } from "node:test";
import assert from "node:assert/strict";
import { getStatus, getReasons } from "./results";

//  Too high (AMH of 120 is above the max of 95, so the result should be NOT IN RANGE)
test("AMH above max is NOT IN RANGE", () => {
  
    const status = getStatus([{ code: "AMH", units: "pmol/L", value: 120 }]);
  assert.equal(status, "NOT IN RANGE");

});


// Within (AMH of 53.9 is between 7.14 and 95, so it should be IN RANGE)
test("AMH within range is IN RANGE", () => {
  
    const status = getStatus([{ code: "AMH", units: "pmol/L", value: 53.9 }]);
  assert.equal(status, "IN RANGE");

});

// Too low (AMH of 5.74 is below the min of 7.14)
test("AMH below min is NOT IN RANGE", () => {
  
    const status = getStatus([{ code: "AMH", units: "pmol/L", value: 5.74 }]);
  assert.equal(status, "NOT IN RANGE");

});

// Exactly on (a value exactly on the max counts as in range)
test("Value exactly on the max is IN RANGE", () => {
 
    const status = getStatus([{ code: "AMH", units: "pmol/L", value: 95 }]);
  assert.equal(status, "IN RANGE");

});

// One bad hormone in range of tests (TEST 2.03, max is 2 makes the whole result NOT IN RANGE)
test("One bad hormone among good ones is NOT IN RANGE", () => {
  
    const status = getStatus([
    { code: "AMH", units: "pmol/L", value: 50 },
    { code: "TEST", units: "nmol/L", value: 2.03 },

  ]);
  assert.equal(status, "NOT IN RANGE");
});

// Unknown hormone codes are flagged so a person checks them
test("Unknown hormone code is NOT IN RANGE", () => {
  
    const status = getStatus([{ code: "XYZ", units: "x", value: 10 }]);
  assert.equal(status, "NOT IN RANGE");

});

// Tests that if hormones are not in range a reason is returned
test("getReasons lists every hormone that is out of range", () => {
  
  const reasons = getReasons([
    { code: "FSH", units: "IU/L", value: 5.5 },
    { code: "TEST", units: "nmol/L", value: 2.03 },

  ]);
  
  assert.deepEqual(reasons, [
    "FSH 5.5 IU/L is below the min of 6",
    "TEST 2.03 nmol/L is above the max of 2",

  ]);
});

// Tests that if a hormone is in range a reason is not returned. (empty list returned instead.)
test("getReasons returns an empty list when all hormones are in range", () => {
  
  const reasons = getReasons([{ code: "AMH", units: "pmol/L", value: 53.9 }]);
  assert.deepEqual(reasons, []);

});