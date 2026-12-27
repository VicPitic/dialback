// domutils up to 4.0.2 can be made to use excessive CPU by a hostile page. Version 4.1 is fixed
// but no longer passes on these helpers, which cheerio 1.2 imports from it. Remove this folder
// and its entry under "overrides" once cheerio itself moves to domutils 4.1 or newer.
export * from 'domutils-patched'
export { hasChildren, isCDATA, isComment, isDocument, isTag, isText } from 'domhandler'
