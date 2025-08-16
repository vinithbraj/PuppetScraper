import { dataScraperForWebsiteAImpl } from "./dataScraperForWebsiteAImpl";
import { dataScraperForWebsiteBImpl } from "./dataScraperForWebsiteBImpl";
import {
  dataModelWebsiteAImpl,
  dataModelWebsiteBImpl,
} from "./interface/dataModels";

// Instantiate class instances crawl and save results

async function main() {
  /*
  Website A - Product listing
  */
  {
    console.log("Begin Parsing Website A - Getting product listing");
    let retryCount = 3;
    let paginationDepth = 5;

    console.log(
      `Using args - RetryCount during failure - ${retryCount} - Pagination levels ${paginationDepth}`,
    );
    let scraper = new dataScraperForWebsiteAImpl();
    let result = new dataModelWebsiteAImpl("", [], "", "");

    /* seed with the starting path and the 
      scraper will update with the next path to parse
      once it parses the current page
      
      We are checking for the prices of macbooks - 
      this can be a search param if needed
      Every iteration is going to provide the next 
      page to parse

      Nothing is deduped and that can be handled in any post process
      optimization. 
      */
    var path = "s?k=macbook&crid=17MLQ8TSJR7U1&sprefix=macboo%2Caps%2C193";

    console.log('------------------------------------')
    console.log('Scraping Website A - Amazon.com for prices')
    console.log('------------------------------------')

    while (paginationDepth > 0) {
      while (retryCount > 0) {
        /* Retry count handles errors, some of the errors
        are futile to retry such as being blocked by a 
        captcha requiring human-like interaction
        */

        let tempResult = await scraper.scrape(path);
        if (tempResult) {
          path = tempResult.paginationNext;
          result.insert(tempResult.products);
          break;
        }
        retryCount--;
      }
      paginationDepth--;
    }

    scraper.closeBrowser();
    result.writeToFile();
  }

  /*
  Website B - Blog Post
  */
  {
    console.log('------------------------------------')
    console.log('Scraping Website B - Blog post for latest blog')
    console.log('------------------------------------')

    let retryCount = 3;
    let scraper = new dataScraperForWebsiteBImpl();
    var result = new dataModelWebsiteBImpl("", {} as any, "", "");
    console.log(
      `Using args - RetryCount during failure - ${retryCount} - Pagination levels - unsupported`,
    );
    while (retryCount > 0) {
      let internalResult = await scraper.scrape("");
      if (internalResult) {
        result = internalResult;
        break;
      }
      retryCount--;
    }

    scraper.closeBrowser();
    result.writeToFile();
  }

  process.exit();
}

main();
