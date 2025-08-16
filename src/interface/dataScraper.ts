/*
All scraper browser control functionality is defined here
*/

import { dataModelWebsiteA, dataModelWebsiteB } from "./dataModels";

export interface dataScraperBrowserControl {
  openBrowser(): Promise<boolean> /*This method opens a headless Chrome browser using Puppeteer*/;
  goToPage(
    url: string,
    waitForNetworkIdle: boolean,
  ): Promise<boolean> /*This method navigates the browser to the given URL*/;
  closeBrowser(): Promise<boolean> /*This method closes the browser instance*/;
}

export interface dataScraperScrape<T> extends dataScraperBrowserControl {
  url: string;
  scrape(subQuery: string | undefined): Promise<T | undefined>;
}

export interface dataScraperForWebsiteA
  extends dataScraperScrape<dataModelWebsiteA> {}

export interface dataScraperForWebsiteB
  extends dataScraperScrape<dataModelWebsiteB> {}
