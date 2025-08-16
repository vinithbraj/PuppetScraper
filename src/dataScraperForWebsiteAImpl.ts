import { error } from "console";
import { dataScraperBrowserControlImpl } from "./dataScraperBrowserControlImpl";
import {
  dataModelWebsiteA,
  dataModelWebsiteAImpl,
} from "./interface/dataModels";
import { dataScraperForWebsiteA } from "./interface/dataScraper";

const selectors = {
  productSection: "div.a-section",
  productPriceWhole: "span.a-price-whole",
  productPriceFraction: "span.a-price-fraction",
  productTitle: "h2",
  paginationNext: "a.s-pagination-button",
};

/*
This scraper attempts to parse amazon.com product listing and
extracts product name and price details. Prices are provided in 
whole units (dollars) and Fractions (cents). The scraper attempts to
extract both
*/

export class dataScraperForWebsiteAImpl
  extends dataScraperBrowserControlImpl
  implements dataScraperForWebsiteA
{
  url = "https://www.amazon.com/";

  async scrape(
    subQuery: string | undefined,
  ): Promise<dataModelWebsiteA | undefined> {
    try {
      const fullUrl = new URL(subQuery ?? "", this.url).toString();
      console.log(`${fullUrl.toString()}`);

      let internalResult = await this.openBrowser();
      if (!internalResult) throw error("Failed creating browser");

      internalResult = await this.goToPage(fullUrl.toString(), true);
      if (!internalResult) throw error("Failed navigating to page");

      /*
      Send command off to the browser to execute in browser context
       */
      const scrapedResult = await this.page?.evaluate((selectors) => {
        /*
        This section is serialized and executed within the browser so make sure
        to pass in any required variables from the main world to the browser world
         */
        let scrapedResult: { name: string; price: string }[] = [];
        let scrapeError: string = "";

        const products = document.querySelectorAll(selectors.productSection);
        if (!products || !products.length)
          scrapeError = `Invalid selector - no elements / product sections found`;

        for (const product of products) {
          const suitablePriceWhole = product.querySelector(
            selectors.productPriceWhole,
          );
          const suitablePriceFraction = product.querySelector(
            selectors.productPriceFraction,
          );
          const suitableTitles = product.querySelectorAll(
            selectors.productTitle,
          );

          for (const title of suitableTitles) {
            let titleText = title.getAttribute("aria-label")?.trim();
            if (
              titleText &&
              titleText?.length > 30 &&
              suitablePriceWhole?.textContent &&
              suitablePriceFraction?.textContent
            ) {
              scrapedResult.push({
                name: titleText,
                price: `${suitablePriceWhole.textContent}${suitablePriceFraction.textContent}`,
              });
              break;
            }
          }
        }

        const nextPageURL = document
          .querySelector(selectors.paginationNext)
          ?.getAttribute("href");

        return {
          title: document.title,
          products: scrapedResult,
          scrapeError: scrapeError,
          paginationNext: nextPageURL,
        };
      }, selectors);

      if (!scrapedResult)
        throw Error(`Invalid results structure after parsing`);

      for (const item of scrapedResult.products) {
        console.log(`${item.name}-${item.price}`);
      }

      const result = new dataModelWebsiteAImpl(
        scrapedResult.title,
        scrapedResult.products,
        scrapedResult.scrapeError,
        scrapedResult.paginationNext ?? "",
      );

      console.log("-----------------------------------------------");
      console.log(`next Page URL = ${result?.paginationNext}`);
      console.log("-----------------------------------------------");
      console.log;
      return result as dataModelWebsiteAImpl;
    } catch (err) {
      console.log(`Error while scraping -  ${err}`);
    }
    return undefined;
  }
}
