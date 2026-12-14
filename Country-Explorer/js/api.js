/* ==========================================================================
   api.js - talking to the World Bank Open Data API.
   One job: fetch country data with GET requests that carry query
   parameters, turn the raw rows into clean country objects, and turn
   failures into short messages a human can read.
   Team area: Web API integration (fetch, async/await, error handling).
   ========================================================================== */

window.CE = window.CE || {};

window.CE.api = (function () {
  'use strict';

  const config = window.CE.config;

  /**
   * Build a full request URL and attach the query parameters.
   * Example result:
   *   https://api.worldbank.org/v2/country?format=json&per_page=400
   */
  function buildUrl(path, params) {
    const url = new URL(config.apiBase + path);
    Object.keys(params).forEach(function (key) {
      url.searchParams.set(key, params[key]);
    });
    return url.toString();
  }

  /**
   * Fetch JSON with a timeout. Throws an Error with a friendly message
   * when the network fails, the server answers with an error status,
   * or the request takes too long.
   */
  async function getJson(url) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(function () {
      controller.abort();
    }, config.requestTimeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error('The data service answered with status ' + response.status + '.');
      }

      return await response.json();
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('The request took too long. Please check your connection and try again.');
      }
      if (error instanceof TypeError) {
        throw new Error('We could not reach the World Bank API. Please check your internet connection.');
      }
      throw error;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  /**
   * The World Bank answers with [pagingInfo, rows]. Anything else means
   * the response shape changed, so we stop instead of showing broken data.
   */
  function readRows(payload) {
    if (!Array.isArray(payload) || !Array.isArray(payload[1])) {
      throw new Error('The data service returned an unexpected response.');
    }
    return payload[1];
  }

  /**
   * GET /country?format=json&per_page=400
   * Returns one row per country and also per regional aggregate.
   * We keep only real countries: aggregates have region "Aggregates".
   */
  async function fetchCountryRows() {
    const url = buildUrl(config.countriesPath, {
      format: 'json',
      per_page: '400'
    });

    const rows = readRows(await getJson(url));

    return rows.filter(function (row) {
      if (!row || !row.region || !row.iso2Code) {
        return false;
      }
      return row.region.value.trim() !== 'Aggregates';
    });
  }

  /**
   * GET /country/all/indicator/SP.POP.TOTL?format=json&per_page=400&mrnev=1
   * mrnev=1 means "most recent non-empty value", so we get the newest
   * population figure for every country in a single request.
   */
  async function fetchPopulations() {
    const url = buildUrl(config.populationPath, {
      format: 'json',
      per_page: '400',
      mrnev: '1'
    });

    const rows = readRows(await getJson(url));
    const byIso3 = new Map();
    let latestYear = '';

    rows.forEach(function (row) {
      if (row.value === null || row.value === undefined) {
        return;
      }
      byIso3.set(row.countryiso3code, row.value);
      if (String(row.date) > latestYear) {
        latestYear = String(row.date);
      }
    });

    return { byIso3: byIso3, latestYear: latestYear };
  }

  /**
   * Turn one raw World Bank row into the country object the UI uses.
   */
  function toCountry(row, populationValue, populationYear) {
    const iso2 = String(row.iso2Code).toLowerCase();
    const latitude = row.latitude === '' || row.latitude === null ? NaN : Number(row.latitude);
    const longitude = row.longitude === '' || row.longitude === null ? NaN : Number(row.longitude);

    return {
      id: row.id,
      iso2: iso2.toUpperCase(),
      name: row.name,
      capital: row.capitalCity || '',
      region: row.region.value.trim(),
      income: row.incomeLevel && row.incomeLevel.value ? row.incomeLevel.value.trim() : '',
      lending: row.lendingType && row.lendingType.value ? row.lendingType.value.trim() : '',
      latitude: Number.isFinite(latitude) ? latitude : null,
      longitude: Number.isFinite(longitude) ? longitude : null,
      population: typeof populationValue === 'number' ? populationValue : null,
      populationYear: populationYear,
      flagUrl: config.flagBase + '/' + config.flagSize + '/' + iso2 + '.png',
      flagLargeUrl: config.flagBase + '/' + config.flagSizeLarge + '/' + iso2 + '.png'
    };
  }

  /**
   * Load everything the page needs.
   * Country list failure is fatal (the page cannot work without it).
   * Population failure is not: the list still works, so we report it
   * softly and carry on.
   */
  async function loadCountries() {
    const rows = await fetchCountryRows();

    let population = { byIso3: new Map(), latestYear: '' };
    let populationLoaded = true;

    try {
      population = await fetchPopulations();
    } catch (error) {
      populationLoaded = false;
      console.warn('Population data could not be loaded:', error.message);
    }

    const countries = rows.map(function (row) {
      return toCountry(row, population.byIso3.get(row.id), population.latestYear);
    });

    return { countries: countries, populationLoaded: populationLoaded };
  }

  return {
    loadCountries: loadCountries,
    buildUrl: buildUrl
  };
})();
