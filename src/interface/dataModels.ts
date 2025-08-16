/*
All the data models / interface definitions can be found in this file
*/

import fs from "fs";

/*
Common/shared functionality 
*/

interface common<T> {
  title: string;
  paginationNext: string;
  fileName: string;
  scrapeError: string;
  writeToFile(data: T): boolean;
}

class commonImpl<T> {
  fileName: string;

  constructor(fileName: string) {
    this.fileName = fileName;
  }

  writeToFile(data: T) {
    let result = false;
    try {
      console.log(`writing results to file - ${this.fileName}`);
      const serializedData = JSON.stringify(data, null, 2);
      fs.writeFileSync(this.fileName, serializedData, "utf-8");
      result = true;
    } catch (err) {
      console.log(`Error while serializing data ${err}`);
    }
    return result;
  }
}

/*
Interfaces for Website A - scraping of product details 

WebsiteAScraper:
Title of the current page
List of product names on the page
Price of each product
*/
interface product {
  name: string;
  price: string;
}

export interface dataModelWebsiteA extends common<product[]> {
  products: product[];
  writeToFile(): boolean;
}

export class dataModelWebsiteAImpl
  extends commonImpl<product[]>
  implements dataModelWebsiteA
{
  title: string;
  products: product[];
  scrapeError: string;
  paginationNext: string;

  constructor(
    title: string,
    products: product[],
    scrapeError: string,
    paginationNext: string,
  ) {
    super("scrapedList.json");
    this.title = title;
    this.products = products;
    this.scrapeError = scrapeError;
    this.paginationNext = paginationNext;
  }

  insert(products: product[]) {
    try {
      this.products = [...this.products, ...products];
    } catch (err) {
      console.log(`Error while adding object ${err}`);
    }
  }

  writeToFile() {
    return super.writeToFile(this.products);
  }
}

/*
Interfaces for Website B - scraping of latest blog post details

WebsiteBScraper:
Author of the latest blog post
Title of the latest blog post
Number of comments on the post
 */
interface blogPost {
  author: string;
  title: string;
  comments: string;
}

export interface dataModelWebsiteB extends common<blogPost> {
  latestPost: blogPost;
  writeToFile(): boolean;
}

export class dataModelWebsiteBImpl
  extends commonImpl<blogPost>
  implements dataModelWebsiteB
{
  title: string;
  latestPost: blogPost;
  scrapeError: string;
  paginationNext: string;

  constructor(
    title: string,
    latestPost: blogPost,
    scrapeError: string,
    paginationNext: string,
  ) {
    super("scrapedPost.json");
    this.title = title;
    this.latestPost = latestPost;
    this.scrapeError = scrapeError;
    this.paginationNext = paginationNext;
  }

  writeToFile() {
    return super.writeToFile(this.latestPost);
  }
}
