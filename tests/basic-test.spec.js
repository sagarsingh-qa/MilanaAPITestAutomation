// @ts-check
const { test, expect } = require('@playwright/test');

test('basic test', async ({ page }, testInfo) => {
  console.log('Running basic test');
  expect(1).toBe(1);
});