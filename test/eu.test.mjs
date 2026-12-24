import test from 'node:test'; import assert from 'node:assert/strict';
import { toDay as D, toIso, daySet, maxStay } from '../src/lib/core.ts';

// Answers of the European Commission's short-stay calculator ("Planning" mode), recorded on 2026-12-24 from
// https://ec.europa.eu/assets/home/visa-calculator-2/calculator.htm
// [name, entry date, previous stays, days it authorises, [next possible entry, days then]]
const CASES = [
  ["one short trip", "2027-03-01", [["2027-01-20", "2027-01-29"]], 80],
  ["two weeks last month", "2027-06-15", [["2027-05-01", "2027-05-14"]], 76],
  ["89 days just before", "2027-05-01", [["2027-02-01", "2027-04-30"]], 1],
  ["90 days just before", "2027-05-01", [["2027-01-31", "2027-04-30"]], 0, ["2027-07-30", 90]],
  ["60 days then entry", "2027-04-10", [["2027-01-25", "2027-03-25"]], 30],
  ["stay starting 179 days back", "2027-09-01", [["2027-03-06", "2027-04-04"]], 90],
  ["stay starting 180 days back", "2027-09-01", [["2027-03-05", "2027-04-03"]], 90],
  ["stay starting 200 days back", "2027-09-01", [["2027-02-13", "2027-03-14"]], 90],
  ["two halves of 45", "2027-08-20", [["2027-03-23", "2027-05-06"], ["2027-06-21", "2027-08-04"]], 0, ["2027-09-19", 45]],
  ["old days drop off during the stay", "2027-07-01", [["2027-01-12", "2027-03-12"]], 90],
  ["ten weekends", "2027-11-05", [["2027-05-19", "2027-05-21"], ["2027-06-04", "2027-06-06"], ["2027-06-20", "2027-06-22"], ["2027-07-06", "2027-07-08"], ["2027-07-22", "2027-07-24"], ["2027-08-07", "2027-08-09"], ["2027-08-23", "2027-08-25"], ["2027-09-08", "2027-09-10"], ["2027-09-24", "2027-09-26"], ["2027-10-10", "2027-10-12"]], 72],
  ["leap day inside", "2028-03-15", [["2028-02-14", "2028-03-04"]], 70],
  ["across new year", "2027-01-20", [["2026-12-16", "2027-01-09"]], 65],
  ["one day yesterday", "2027-02-10", [["2027-02-09", "2027-02-09"]], 89],
  ["one day 179 back", "2027-02-10", [["2026-08-15", "2026-08-15"]], 90],
  ["three trips of 25", "2027-10-10", [["2027-05-03", "2027-05-27"], ["2027-07-02", "2027-07-26"], ["2027-08-31", "2027-09-24"]], 15],
  ["85 days used", "2027-12-01", [["2027-08-03", "2027-10-26"]], 5],
  ["90 days, long ago", "2027-12-01", [["2027-06-06", "2027-09-03"]], 0, ["2027-12-03", 90]],
  ["mixed lengths", "2028-06-01", [["2028-01-03", "2028-01-09"], ["2028-02-02", "2028-02-22"], ["2028-03-23", "2028-03-23"], ["2028-04-12", "2028-05-11"]], 38],
  ["nothing for a year", "2028-01-15", [["2026-12-11", "2027-03-10"]], 90],
];
for (const [name, entry, stays, days, next] of CASES) test('official calculator: ' + name, () => {
  const set = daySet(stays.map(([a, b]) => ({ a: D(a), b: D(b) })));
  assert.equal(maxStay(set, D(entry)), days);
  if (next) { let d = D(entry); while (!maxStay(set, d)) d++; assert.deepEqual([toIso(d), maxStay(set, d)], next) }
});
