import { expect, test } from "bun:test";

import { orderTotal, subtotal } from "./money";

test("el total suma productos y un solo envío", () => {
  const lines = [
    { name: "Taco", qty: 3, price: 18 },
    { name: "Agua", qty: 1, price: 25 },
  ];
  expect(subtotal(lines)).toBe(79);
  expect(orderTotal(lines, 30)).toBe(109);
});

test("sin productos no se cobra envío", () => {
  expect(orderTotal([], 30)).toBe(0);
});
