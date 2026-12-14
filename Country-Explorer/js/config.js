/* ==========================================================================
   config.js - shared settings for the whole application.
   Loaded first, before every other script.
   Team area: project setup and API configuration.
   ========================================================================== */

window.CE = window.CE || {};

window.CE.config = {
  /* World Bank Open Data API. No key, no sign-up, CORS enabled. */
  apiBase: 'https://api.worldbank.org/v2',
  countriesPath: '/country',
  populationPath: '/country/all/indicator/SP.POP.TOTL',
  populationIndicator: 'SP.POP.TOTL',

  /* FlagCDN serves country flags by ISO 3166-1 alpha-2 code. */
  flagBase: 'https://flagcdn.com',
  flagSize: 'w320',
  flagSizeLarge: 'w640',

  /* How many country cards are added to the page at a time. */
  pageSize: 24,

  /* Give up on a slow request after 15 seconds. */
  requestTimeoutMs: 15000,

  /* localStorage key for the favourites list. */
  storageKey: 'country-explorer.favourites.v1'
};
