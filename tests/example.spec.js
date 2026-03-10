import { test, expect } from '@playwright/test';

test('select specific product and add to cart', async ({ page, context }) => {

  const expectedProduct = "Apple iPhone 15";

  // Open Amazon
  await page.goto("https://www.amazon.in");

  // Search product
  await page.fill("#twotabsearchtextbox", "iphone");
  await page.press("#twotabsearchtextbox", "Enter");
  // wait for products to appear
  await page.waitForSelector("div[data-component-type='s-search-result']");

  const products = page.locator("div[data-component-type='s-search-result']");
  const count = await products.count();

  console.log("Product count:", count);

  page.on('dialog', async dialog => {
    console.log("Alert says:", dialog.message());
    await dialog.accept();
  });

  await page.evaluate((count) => {
    alert("Total products found: " + count);
  }, count);

  for (let i = 0; i < count; i++) {

    const title = await products
      .nth(i)
      .locator("h2 span")
      .last()
      .innerText();
    console.log(title);

    if (title.toLowerCase().includes(expectedProduct.toLowerCase())) {

      // Handle new tab
      const [newPage] = await Promise.all([
        products.nth(i).locator("h2 a").click(),
        context.waitForEvent('page')
      ]);

      await newPage.waitForLoadState();

      // Add to cart
      await newPage.click("#add-to-cart-button");

      // Assertion
      await expect(newPage.locator("text=Added to Cart")).toBeVisible();

      break;
    }
  }
});