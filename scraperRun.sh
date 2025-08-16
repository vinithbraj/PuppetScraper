#!/bin/bash

#remove previously generated output
rm -rf scrapedList.json
rm -rf scrapedPost.json

#clean and re-install deps
npm run clean
npm install

#run parser 
npm run build
node ./dist/src/index.js
