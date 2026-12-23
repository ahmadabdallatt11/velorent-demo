import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { original } from "../src/config.ts";
import {
  quote,
  add,
  empty,
  filter,
  validFleet,
  duration,
  promo,
} from "../src/domain.ts";
const day = "2030-03-01";
test("duration rejects bad dates, past pickup, same day and reversed dates", () => {
  for (const pair of [
    ["", ""],
    ["2030-02-30", "2030-03-05"],
    [day, day],
    [day, "2029-01-01"],
    ["2029-12-31", day],
  ])
    assert.equal(duration(pair[0], pair[1], day), 0);
  assert.equal(duration("2032-02-28", "2032-03-01", day), 2);
});
test("all conditional rates, Friday weekend, March pickup and extras", () => {
  const costs = (i: number, n: number, s = day) =>
    quote(original[i], s, add(s, n), [], day);
  assert.equal(costs(0, 3).total, 1050);
  assert.equal(costs(0, 4).total, 1190);
  assert.equal(costs(1, 3).total, 60);
  assert.equal(costs(2, 7).total, 346.5);
  assert.equal(costs(3, 2).total, 476);
  assert.equal(costs(3, 2, add(day, 1)).total, 560);
  assert.equal(costs(4, 30).total, 840);
  assert.equal(costs(21, 3).total, 198);
  assert.equal(costs(21, 3, "2030-05-01").total, 225);
  assert.deepEqual(quote(original[1], day, add(day, 3), [0, 1, 2, 2], day), {
    days: 3,
    saving: 20,
    fees: 39,
    rate: 20,
    rental: 60,
    total: 99,
  });
});
test("catalog has validated records, unique IDs, actual WebP assets and responsive versions", () => {
  assert.equal(original.length, 29);
  assert.ok(validFleet(original));
  assert.ok(!validFleet([...original, original[0]]));
  assert.ok(
    !validFleet([{ ...original[0], photos: ["https://example.org/car.jpg"] }]),
  );
  for (const v of original)
    for (const p of v.photos)
      for (const s of ["", "-sm"])
        assert.ok(existsSync("public/images/" + p + s + ".webp"), p);
});
test("combined filters, search in both scripts, sorting and hidden records", () => {
  const list = (opts: Partial<typeof empty>) =>
    filter(original, { ...empty, ...opts });
  assert.equal(list({ q: "يارس" })[0].id, "yaris");
  assert.equal(
    list({
      q: "TOYOTA",
      available: "1",
      cat: "0",
      offers: true,
      min: "20",
      max: "20",
      seats: "5",
      gear: "0",
      fuel: "0",
    })[0].id,
    "yaris",
  );
  assert.equal(list({ gear: "1" })[0].id, "picanto");
  assert.equal(list({ available: "0" }).length, 2);
  assert.equal(list({ min: "5000" }).length, 0);
  assert.equal(list({ sort: "name" })[0].name, "BMW 5 Series");
  assert.deepEqual(
    list({ sort: "asc" }).map(promo),
    list({ sort: "desc" }).map(promo).reverse(),
  );
  assert.equal(filter([{ ...original[0], hidden: true }], empty).length, 0);
});
