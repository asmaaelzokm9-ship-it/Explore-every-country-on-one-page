/* ==========================================================================
   main.js - the wiring.
   Holds the page state, connects the forms and buttons to the API layer,
   and decides which panel (loading, error, empty, results) is on screen.
   Team area: events, page state and the search / filter behaviour.
   ========================================================================== */

window.CE = window.CE || {};

(function () {
  'use strict';

  const api = window.CE.api;
  const render = window.CE.render;
  const validation = window.CE.validation;
  const favourites = window.CE.favourites;
  const config = window.CE.config;

  const elements = {
    searchForm: document.getElementById('search-form'),
    searchInput: document.getElementById('search-input'),
    searchError: document.getElementById('search-error'),
    regionSelect: document.getElementById('region-select'),
    sortSelect: document.getElementById('sort-select'),
    resetButton: document.getElementById('reset-filters'),
    grid: document.getElementById('country-grid'),
    resultsMeta: document.getElementById('results-meta'),
    loading: document.getElementById('status-loading'),
    error: document.getElementById('status-error'),
    errorMessage: document.getElementById('status-error-message'),
    retryButton: document.getElementById('retry-button'),
    empty: document.getElementById('status-empty'),
    emptyMessage: document.getElementById('status-empty-message'),
    emptyResetButton: document.getElementById('empty-reset-button'),
    loadMore: document.getElementById('load-more-button'),
    notice: document.getElementById('data-notice'),
    statCountries: document.getElementById('stat-countries'),
    statRegions: document.getElementById('stat-regions'),
    detailsEmpty: document.getElementById('details-empty'),
    detailsPanel: document.getElementById('details-panel'),
    detailsClose: document.getElementById('details-close'),
    detailsFavourite: document.getElementById('details-favourite'),
    detailsCompare: document.getElementById('details-compare'),
    compareForm: document.getElementById('compare-form'),
    compareA: document.getElementById('compare-a'),
    compareB: document.getElementById('compare-b'),
    compareError: document.getElementById('compare-error'),
    compareClear: document.getElementById('compare-clear'),
    swapButton: document.getElementById('swap-button'),
    compareEmpty: document.getElementById('compare-empty'),
    compareWrapper: document.getElementById('compare-table-wrapper'),
    favouritesList: document.getElementById('favourites-list'),
    favouritesEmpty: document.getElementById('favourites-empty'),
    favouritesFooter: document.getElementById('favourites-footer'),
    favouritesCount: document.getElementById('favourites-count'),
    favouritesClear: document.getElementById('favourites-clear'),
    navCount: document.getElementById('nav-favourite-count')
  };

  const state = {
    countries: [],
    filtered: [],
    countryById: new Map(),
    query: '',
    region: 'all',
    sort: 'name',
    visibleCount: 0,
    selectedId: '',
    populationLoaded: true,
    compareA: '',
    compareB: ''
  };

  /* ---------------------------------------------------------------- helpers */

  function showOnly(panel) {
    elements.loading.hidden = panel !== 'loading';
    elements.error.hidden = panel !== 'error';
    elements.empty.hidden = panel !== 'empty';
  }

  function hideStatuses() {
    elements.loading.hidden = true;
    elements.error.hidden = true;
    elements.empty.hidden = true;
  }

  function showSearchError(message) {
    elements.searchError.textContent = message;
    elements.searchError.hidden = message === '';
  }

  function byName(a, b) {
    return a.name.localeCompare(b.name, 'en');
  }

  /* ------------------------------------------------------------- data load */

  async function loadData() {
    showOnly('loading');
    elements.grid.textContent = '';
    elements.resultsMeta.textContent = '';
    elements.loadMore.hidden = true;
    elements.notice.hidden = true;

    try {
      const result = await api.loadCountries();

      state.countries = result.countries.sort(byName);
      state.countryById = new Map();
      state.countries.forEach(function (country) {
        state.countryById.set(country.id, country);
      });
      state.populationLoaded = result.populationLoaded;

      fillRegionOptions();
      fillCompareOptions();
      updateHeroStats();
      renderFavourites();
      applyFilters();
      hideStatuses();

      if (!result.populationLoaded) {
        elements.notice.textContent = 'Population figures could not be loaded, so those cells show "Not available". Every other field is live.';
        elements.notice.hidden = false;
      }
    } catch (error) {
      elements.errorMessage.textContent = error.message;
      showOnly('error');
    }
  }

  function updateHeroStats() {
    const regions = new Set();
    state.countries.forEach(function (country) {
      regions.add(country.region);
    });
    elements.statCountries.textContent = String(state.countries.length);
    elements.statRegions.textContent = String(regions.size);
  }

  function fillRegionOptions() {
    const regions = Array.from(new Set(state.countries.map(function (country) {
      return country.region;
    }))).sort(function (a, b) {
      return a.localeCompare(b, 'en');
    });

    elements.regionSelect.textContent = '';
    const all = document.createElement('option');
    all.value = 'all';
    all.textContent = 'All regions';
    elements.regionSelect.appendChild(all);

    regions.forEach(function (region) {
      const option = document.createElement('option');
      option.value = region;
      option.textContent = region;
      elements.regionSelect.appendChild(option);
    });
  }

  function fillCompareOptions() {
    [elements.compareA, elements.compareB].forEach(function (select) {
      select.textContent = '';
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = 'Choose a country';
      select.appendChild(placeholder);

      state.countries.forEach(function (country) {
        const option = document.createElement('option');
        option.value = country.id;
        option.textContent = country.name;
        select.appendChild(option);
      });
    });
  }

  /* --------------------------------------------------------- list + filters */

  function applyFilters() {
    const query = state.query.trim().toLowerCase();

    state.filtered = state.countries.filter(function (country) {
      const matchesRegion = state.region === 'all' || country.region === state.region;
      if (!matchesRegion) {
        return false;
      }
      if (query === '') {
        return true;
      }
      const name = country.name.toLowerCase();
      const capital = country.capital.toLowerCase();
      return name.indexOf(query) !== -1 || capital.indexOf(query) !== -1;
    });

    state.filtered.sort(function (a, b) {
      if (state.sort === 'population') {
        const populationA = a.population === null ? -1 : a.population;
        const populationB = b.population === null ? -1 : b.population;
        if (populationA !== populationB) {
          return populationB - populationA;
        }
        return byName(a, b);
      }
      if (state.sort === 'region') {
        const byRegion = a.region.localeCompare(b.region, 'en');
        return byRegion !== 0 ? byRegion : byName(a, b);
      }
      return byName(a, b);
    });

    state.visibleCount = 0;
    elements.grid.textContent = '';
    renderNextPage();

    if (state.filtered.length === 0) {
      elements.emptyMessage.textContent = state.query === ''
        ? 'No countries are listed for this region.'
        : 'Nothing matches "' + state.query + '". Try a shorter word, or clear the filters to see the whole list.';
      showOnly('empty');
      elements.resultsMeta.textContent = '';
      elements.loadMore.hidden = true;
      return;
    }

    hideStatuses();
  }

  function renderNextPage() {
    const start = state.visibleCount;
    const end = Math.min(start + config.pageSize, state.filtered.length);
    const slice = state.filtered.slice(start, end);

    elements.grid.appendChild(render.countryCards(slice, start, favourites.has));
    state.visibleCount = end;

    const shown = Math.min(state.visibleCount, state.filtered.length);
    const total = state.filtered.length;
    let meta = 'Showing ' + shown + ' of ' + total + (total === 1 ? ' country' : ' countries');
    if (state.query !== '') {
      meta += ' matching "' + state.query + '" (name or capital)';
    }
    if (state.region !== 'all') {
      meta += ' in ' + state.region;
    }
    elements.resultsMeta.textContent = meta + '.';

    elements.loadMore.hidden = state.visibleCount >= state.filtered.length;
    elements.loadMore.textContent = 'Show more countries (' + (state.filtered.length - state.visibleCount) + ' left)';
  }

  function clearFilters() {
    elements.searchInput.value = '';
    elements.regionSelect.value = 'all';
    elements.sortSelect.value = 'name';
    state.query = '';
    state.region = 'all';
    state.sort = 'name';
    showSearchError('');
    elements.searchInput.classList.remove('is-invalid');
    elements.searchInput.removeAttribute('aria-invalid');
    applyFilters();
  }

  /* --------------------------------------------------------------- details */

  function openDetails(countryId) {
    const country = state.countryById.get(countryId);
    if (!country) {
      return;
    }
    state.selectedId = countryId;
    render.details(country, favourites.has(countryId));
    elements.detailsEmpty.hidden = true;
    elements.detailsPanel.hidden = false;
    elements.detailsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* --------------------------------------------------------------- compare */

  function setCompareSlot(countryId) {
    if (state.compareA === countryId || state.compareB === countryId) {
      document.getElementById('compare').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (state.compareA === '') {
      state.compareA = countryId;
      elements.compareA.value = countryId;
    } else {
      state.compareB = countryId;
      elements.compareB.value = countryId;
    }
    if (state.compareA !== '' && state.compareB !== '') {
      runComparison();
    }
    document.getElementById('compare').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function runComparison() {
    const message = validation.checkCompare(elements.compareA, elements.compareB);
    elements.compareError.textContent = message;
    elements.compareError.hidden = message === '';

    if (message !== '') {
      elements.compareWrapper.hidden = true;
      elements.compareEmpty.hidden = false;
      return;
    }

    const countryA = state.countryById.get(elements.compareA.value);
    const countryB = state.countryById.get(elements.compareB.value);
    if (!countryA || !countryB) {
      return;
    }

    state.compareA = countryA.id;
    state.compareB = countryB.id;
    render.comparison(countryA, countryB, favourites.has);
    elements.compareEmpty.hidden = true;
    elements.compareWrapper.hidden = false;
  }

  function clearComparison() {
    state.compareA = '';
    state.compareB = '';
    elements.compareA.value = '';
    elements.compareB.value = '';
    elements.compareError.hidden = true;
    elements.compareWrapper.hidden = true;
    elements.compareEmpty.hidden = false;
  }

  /* ------------------------------------------------------------ favourites */

  function updateFavouriteIndicators() {
    const items = favourites.all();
    elements.navCount.textContent = String(items.length);

    const buttons = elements.grid.querySelectorAll('[data-action="favourite"]');
    buttons.forEach(function (button) {
      const card = button.closest('.country-card');
      const countryId = card ? card.dataset.countryId : '';
      const saved = favourites.has(countryId);
      button.textContent = saved ? '\u2605' : '\u2606';
      button.classList.toggle('is-active', saved);
      button.setAttribute('aria-pressed', saved ? 'true' : 'false');

      const country = state.countryById.get(countryId);
      if (country) {
        button.setAttribute(
          'aria-label',
          saved ? 'Remove ' + country.name + ' from favourites' : 'Add ' + country.name + ' to favourites'
        );
      }
    });

    if (state.selectedId !== '') {
      const selected = state.countryById.get(state.selectedId);
      if (selected) {
        const saved = favourites.has(selected.id);
        elements.detailsFavourite.textContent = saved ? 'Remove from favourites' : 'Add to favourites';
      }
    }
  }

  function renderFavourites() {
    const items = favourites.all();
    render.favourites(items, state.countryById);

    elements.favouritesEmpty.hidden = items.length !== 0;
    elements.favouritesFooter.hidden = items.length === 0;
    elements.favouritesCount.textContent = items.length === 1
      ? '1 country saved in this browser.'
      : items.length + ' countries saved in this browser.';

    updateFavouriteIndicators();
  }

  /* --------------------------------------------------------- drag to reorder */

  let drag = null;

  function onPointerDown(event) {
    const handle = event.target.closest('.drag-handle');
    if (!handle) {
      return;
    }
    const item = handle.closest('.favourite-item');
    if (!item) {
      return;
    }

    drag = { item: item, pointerId: event.pointerId };
    item.classList.add('is-dragging');
    handle.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }
    event.preventDefault();

    const siblings = Array.from(elements.favouritesList.children).filter(function (row) {
      return row !== drag.item;
    });

    const next = siblings.find(function (row) {
      const box = row.getBoundingClientRect();
      return event.clientY < box.top + box.height / 2;
    });

    if (next) {
      elements.favouritesList.insertBefore(drag.item, next);
    } else {
      elements.favouritesList.appendChild(drag.item);
    }
  }

  function onPointerUp(event) {
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }

    drag.item.classList.remove('is-dragging');
    drag = null;

    const orderedIds = Array.from(elements.favouritesList.children).map(function (row) {
      return row.dataset.countryId;
    });
    favourites.reorder(orderedIds);
    elements.favouritesCount.textContent = orderedIds.length === 1
      ? '1 country saved in this browser.'
      : orderedIds.length + ' countries saved in this browser.';
  }

  /* ------------------------------------------------------------- nav state */

  function watchSections() {
    const links = Array.from(document.querySelectorAll('.nav-link'));
    const sections = links
      .map(function (link) {
        return document.querySelector(link.getAttribute('href'));
      })
      .filter(function (section) {
        return section !== null;
      });

    if (!('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        links.forEach(function (link) {
          const target = link.getAttribute('href');
          link.classList.toggle('is-active', target === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ---------------------------------------------------------------- events */

  function bindEvents() {
    elements.searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const message = validation.checkSearch(elements.searchInput);

      if (message !== '') {
        showSearchError(message);
        elements.searchInput.focus();
        return;
      }

      showSearchError('');
      state.query = elements.searchInput.value.trim();
      applyFilters();
      document.getElementById('explore').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    elements.searchInput.addEventListener('input', function () {
      if (elements.searchError.hidden) {
        return;
      }
      const message = validation.checkSearch(elements.searchInput);
      showSearchError(message);
    });

    elements.regionSelect.addEventListener('change', function () {
      state.region = elements.regionSelect.value;
      applyFilters();
    });

    elements.sortSelect.addEventListener('change', function () {
      state.sort = elements.sortSelect.value;
      applyFilters();
    });

    elements.searchForm.addEventListener('reset', function () {
      window.setTimeout(clearFilters, 0);
    });

    elements.emptyResetButton.addEventListener('click', clearFilters);

    elements.retryButton.addEventListener('click', function () {
      loadData();
    });

    elements.loadMore.addEventListener('click', function () {
      renderNextPage();
    });

    elements.grid.addEventListener('click', function (event) {
      const button = event.target.closest('[data-action]');
      if (!button) {
        return;
      }
      const card = button.closest('.country-card');
      if (!card) {
        return;
      }
      const countryId = card.dataset.countryId;

      if (button.dataset.action === 'details') {
        openDetails(countryId);
        return;
      }
      if (button.dataset.action === 'compare') {
        setCompareSlot(countryId);
        return;
      }
      if (button.dataset.action === 'favourite') {
        favourites.toggle(countryId);
      }
    });

    elements.detailsClose.addEventListener('click', function () {
      state.selectedId = '';
      elements.detailsPanel.hidden = true;
      elements.detailsEmpty.hidden = false;
    });

    elements.detailsFavourite.addEventListener('click', function () {
      const countryId = elements.detailsFavourite.dataset.countryId;
      if (countryId) {
        favourites.toggle(countryId);
      }
    });

    elements.detailsCompare.addEventListener('click', function () {
      if (state.selectedId !== '') {
        setCompareSlot(state.selectedId);
      }
    });

    elements.compareForm.addEventListener('submit', function (event) {
      event.preventDefault();
      runComparison();
    });

    elements.compareClear.addEventListener('click', clearComparison);

    elements.swapButton.addEventListener('click', function () {
      const first = elements.compareA.value;
      elements.compareA.value = elements.compareB.value;
      elements.compareB.value = first;
      state.compareA = elements.compareA.value;
      state.compareB = elements.compareB.value;
      if (state.compareA !== '' && state.compareB !== '') {
        runComparison();
      }
    });

    elements.favouritesList.addEventListener('click', function (event) {
      const button = event.target.closest('[data-action="remove"]');
      if (!button) {
        return;
      }
      const row = button.closest('.favourite-item');
      if (row) {
        favourites.remove(row.dataset.countryId);
      }
    });

    elements.favouritesList.addEventListener('change', function (event) {
      const input = event.target.closest('[data-action="note"]');
      if (!input) {
        return;
      }
      const row = input.closest('.favourite-item');
      if (row) {
        favourites.setNote(row.dataset.countryId, input.value);
      }
    });

    elements.favouritesClear.addEventListener('click', function () {
      favourites.clear();
    });

    elements.favouritesList.addEventListener('pointerdown', onPointerDown);
    elements.favouritesList.addEventListener('pointermove', onPointerMove);
    elements.favouritesList.addEventListener('pointerup', onPointerUp);
    elements.favouritesList.addEventListener('pointercancel', onPointerUp);

    favourites.onChange(function () {
      renderFavourites();
      if (state.compareA !== '' && state.compareB !== '') {
        runComparison();
      }
    });
  }

  /* ------------------------------------------------------------------ start */

  favourites.init();
  bindEvents();
  watchSections();
  renderFavourites();
  loadData();
})();
