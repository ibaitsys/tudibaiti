const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    console.log('Navigating to the page...');
    await page.goto('https://www.virgingifts.com/us/new-york/new-york-city/spa-packages', { waitUntil: 'load' });
    console.log('Page loaded.');

    // This is a best-guess selector for the product cards. It might need to be adjusted.
    const productSelector = '.product-card'; 
    
    console.log(`Waiting for selector "${productSelector}"...`);
    await page.waitForSelector(productSelector, { timeout: 20000 });
    console.log('Selector found. Extracting data...');

    const spaPackages = await page.$$eval(productSelector, (elements) => {
      return elements.map(el => {
        // These are best-guess selectors for title and price within a card.
        const title = el.querySelector('.product-card__title')?.innerText.trim();
        const price = el.querySelector('.product-card__price-container')?.innerText.trim();
        const image = el.querySelector('img')?.src;

        return { title, price, image };
      }).slice(0, 5); // Limit to the first 5 for brevity
    });

    if (spaPackages.length > 0) {
      console.log('Successfully extracted data:');
      console.log(JSON.stringify(spaPackages, null, 2));
    } else {
      console.log('Could not extract package data. The selectors might be incorrect or the page structure has changed.');
    }

  } catch (error) {
    console.error('An error occurred:', error.message);
    console.log('This might be due to a few reasons:');
    console.log('1. The website is blocking automated browsers.');
    console.log('2. The selectors used in the script are incorrect.');
    console.log('3. The page took too long to load or a specific element was not found.');
    
    // Taking a screenshot for debugging
    const screenshotPath = 'error_screenshot.png';
    await page.screenshot({ path: screenshotPath });
    console.log(`A screenshot has been saved to: ${screenshotPath}`);

  } finally {
    await browser.close();
  }
})();
