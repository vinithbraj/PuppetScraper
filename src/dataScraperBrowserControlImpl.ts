import puppeteer, { Browser, Page } from "puppeteer";
import { dataScraperBrowserControl } from "./interface/dataScraper";

export class dataScraperBrowserControlImpl
  implements dataScraperBrowserControl
{
  browser: Browser | null = null;
  page: Page | null = null;

  /*
  Open a browser using puppeteer
  return a boolean to indicate result 
   */
  async openBrowser(): Promise<boolean> {
    let result = false;
    try {
      console.log("Opening Browser...");
      this.browser = await puppeteer.launch({
        headless: true,
      });
      result = true;
    } catch (err) {
      console.log(`Failed opening headless browser - ${err}`);
    }

    return result;
  }

  /*
  Navigate to a page
   */
  async goToPage(url: string, waitForNetworkIdle: boolean): Promise<boolean> {
    let result = false;
    try {
      console.log(`Navigating to url - ${url}`);

      if (!this.browser) throw "Invalid args - uninitialized browser";

      this.page = await this.browser.newPage();
      if (!this.page) throw "Invalid page";

      await this.page.goto(url, {
        waitUntil: waitForNetworkIdle ? "networkidle2" : "domcontentloaded",
        timeout: 10000,
      });
      result = true;
    } catch (err) {
      console.log(`Failed navigating to page - ${url} - ${err}`);
    }
    return result;
  }

  /*
  Close the browser
   */
  async closeBrowser(): Promise<boolean> {
    let result = false;
    try {
      console.log(`closing browser`);

      if (!this.browser) throw Error("Invalid args - uninitialized browser");
      await this.browser.close();
      result = true;
    } catch (err) {
      console.log(`Failed navigating to page ${err}`);
    }
    return result;
  }
}
