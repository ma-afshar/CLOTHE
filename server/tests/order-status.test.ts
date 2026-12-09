import { expect, test } from "bun:test";
import { allowedNextStatuses, canTransition, statusEffects } from "../src/order-status";

test("an order can move forward through its normal lifecycle", () => {
  expect(canTransition("PENDING", "CONFIRMED")).toBe(true);
  expect(canTransition("CONFIRMED", "PROCESSING")).toBe(true);
  expect(canTransition("PROCESSING", "SHIPPED")).toBe(true);
  expect(canTransition("SHIPPED", "DELIVERED")).toBe(true);
});

test("an order cannot move backwards or skip to an impossible state", () => {
  expect(canTransition("DELIVERED", "PENDING")).toBe(false);
  expect(canTransition("SHIPPED", "PROCESSING")).toBe(false);
  expect(canTransition("PENDING", "DELIVERED")).toBe(false);
  expect(canTransition("DELIVERED", "CANCELLED")).toBe(false);
});

test("cancelled and refunded orders are final", () => {
  expect(allowedNextStatuses("CANCELLED")).toEqual([]);
  expect(allowedNextStatuses("REFUNDED")).toEqual([]);
});

test("only delivered orders can be refunded", () => {
  expect(canTransition("DELIVERED", "REFUNDED")).toBe(true);
  expect(canTransition("PROCESSING", "REFUNDED")).toBe(false);
});

test("setting the same status again is allowed and changes nothing", () => {
  expect(canTransition("SHIPPED", "SHIPPED")).toBe(true);
  expect(statusEffects("SHIPPED", "SHIPPED", "PAID")).toEqual({ restoreStock: false, paymentStatus: null });
});

test("cancelling a paid order returns stock and marks the payment refunded", () => {
  expect(statusEffects("PROCESSING", "CANCELLED", "PAID")).toEqual({ restoreStock: true, paymentStatus: "REFUNDED" });
});

test("cancelling an unpaid order returns stock and marks the payment failed", () => {
  expect(statusEffects("PENDING", "CANCELLED", "PENDING")).toEqual({ restoreStock: true, paymentStatus: "FAILED" });
});

test("refunding a delivered order returns stock and refunds the payment", () => {
  expect(statusEffects("DELIVERED", "REFUNDED", "PAID")).toEqual({ restoreStock: true, paymentStatus: "REFUNDED" });
});

test("moving forward never touches stock or payment", () => {
  expect(statusEffects("PENDING", "CONFIRMED", "PENDING")).toEqual({ restoreStock: false, paymentStatus: null });
  expect(statusEffects("SHIPPED", "DELIVERED", "PAID")).toEqual({ restoreStock: false, paymentStatus: null });
});
