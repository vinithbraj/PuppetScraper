import { error } from "console";
import { dataScraperBrowserControlImpl } from "./dataScraperBrowserControlImpl";
import {
  dataModelWebsiteB,
  dataModelWebsiteBImpl,
} from "./interface/dataModels";
import { dataScraperForWebsiteB } from "./interface/dataScraper";
import { title } from "process";

const selectors = {
  LatestPostsCollection: `section[data-bi-area="latest_posts"]`,
  LatestPost: `div[data-post-id]`,
  LatestPostTitle: `a.excerpt-title`,
  LatestPostComments: `span.screen-reader-text`,
  LatestPostAuthor: `span.fs-14`,
};

export class dataScraperForWebsiteBImpl
  extends dataScraperBrowserControlImpl
  implements dataScraperForWebsiteB
{
  url = "https://devblogs.microsoft.com/oldnewthing/";

  async scrape(
    subQuery: string | undefined,
  ): Promise<dataModelWebsiteB | undefined> {
    try {
      let internalResult = await this.openBrowser();
      if (!internalResult) throw error("Failed creating browser");

      internalResult = await this.goToPage(this.url, true);
      if (!internalResult) console.log("Failed navigating to page");

      /*
      Send command off to the browser to execute in browser context
      */
      const latestPostData = await this.page?.evaluate((selectors) => {
        /*
        This section is serialized and executed within the browser so make sure
        to pass in any required variables from the main world to the browser world
         */
        let scrapedResult: { author: string; title: string; comments: string } =
          {
            author: "Invalid Data",
            title: "Invalid Data",
            comments: "Invalid Data",
          };
        let scrapeError: string = "";
        const latestPostContainer = document.querySelector(
          selectors.LatestPostsCollection,
        );

        if (!latestPostContainer) {
          scrapeError =
            "Failed to obtain latest posts container - check selector";
        }

        const latestPost = latestPostContainer?.querySelector(
          selectors.LatestPost,
        );
        if (!latestPost) {
          scrapeError = "Failed to obtain latest posts - check selector";
        }

        const scrapedLatestPostTitle = latestPost
          ?.querySelector(selectors.LatestPostTitle)
          ?.textContent?.trim();
        if (!scrapedLatestPostTitle) {
          scrapeError = "Failed to obtain latest post title - check selector";
        }

        scrapedResult.title = scrapedLatestPostTitle ?? "Invalid selector";

        const scrapedLatestPostComment = latestPost
          ?.querySelector(selectors.LatestPostComments)
          ?.nextSibling?.textContent?.trim();
        if (!scrapedLatestPostComment) {
          scrapeError =
            "Failed to obtain latest post comment count - check selector";
        }
        scrapedResult.comments = scrapedLatestPostComment ?? "Invalid selector";

        const scrapedLatestPostAuthor = latestPost
          ?.querySelector(selectors.LatestPostAuthor)
          ?.textContent?.trim();
        if (!scrapedLatestPostAuthor) {
          scrapeError = "Failed to obtain latest post title - check selector";
        }

        scrapedResult.author = scrapedLatestPostAuthor ?? "Invalid selector";
        return {
          scrapedResult: scrapedResult,
          error: scrapeError,
          title: document.title,
        };
      }, selectors);

      if (!latestPostData) throw Error("Invalid scraped postData");

      let result = new dataModelWebsiteBImpl(
        latestPostData.title,
        latestPostData.scrapedResult,
        latestPostData.error,
        "",
      );

      if (!latestPostData) throw Error("Failed parsing post data");

      result.latestPost = latestPostData.scrapedResult;
      console.log(`${JSON.stringify(result)}`);

      return result;
    } catch (err) {
      console.log(`Error while scraping -  ${err}`);
    }
    return undefined;
  }
}
