There are 2 parts to this challenge 
1. To obtain pricing details 
2. To obtain the latest post params

This has been implemented in 2 separate object called dataScraperForWebsiteA and dataScraperForWebsiteB

For obtaining pricing - Amazon.com has been used - pagination is supported and currently set to 5, so it traverses to the next 5 pages for extraction
For obtaining blogpost - https://devblogs.microsoft.com/oldnewthing/ a post by Raymond Chen (a Microsoft veteran) has been used.

Various forms of selectors have been used and rely on child and nested placement (which will obviously break when the site decides to change them)
More serious methods of getting to the target data can be employed (fuzzing, hueristics etc...)

Project employs node.js with typescript 
Dependencies need to be installed with 
> npm install
> npm run build
> node dist/src/index.js

An output video has been attached showing the script working

For convinience, the following scripts are provided
scraperCleanup.sh - to cleanup everything 
scraperRun.sh - cleansup , installs deps, runs scrapers