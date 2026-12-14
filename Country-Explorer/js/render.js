/* ==========================================================================
   render.js - building the page from data.
   Every element is created with document.createElement and filled with
   textContent, so country names and notes can never inject markup.
   Team area: DOM creation, updating and removing elements.
   ========================================================================== */

window.CE = window.CE || {};

window.CE.render = (function () {
  'use strict';

  const numberFormat = new Intl.NumberFormat('en-US');

  /** Small helper: create an element, add a class, set its text. */
  function el(tagName, className, text) {
    const node = document.createElement(tagName);
    if (className) {
      node.className = className;
    }
    if (text !== undefined && text !== null) {
      node.textContent = text;
    }
    return node;
  }

  function formatNumber(value) {
    return typeof value === 'number' && Number.isFinite(value) ? numberFormat.format(value) : '';
  }

  function formatPopulation(country) {
    if (country.population === null) {
      return 'Not available';
    }
    return formatNumber(country.population);
  }

  function formatCoordinates(country) {
    if (country.latitude === null || country.longitude === null) {
      return 'Not listed';
    }
    return country.latitude.toFixed(2) + ', ' + country.longitude.toFixed(2);
  }

  /** Flag image with real alt text and fixed size to avoid layout jumps. */
  function flagImage(country, className, width, height) {
    const image = document.createElement('img');
    image.src = country.flagLargeUrl;
    image.alt = 'Flag of ' + country.name;
    image.width = width;
    image.height = height;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.className = className;
    return image;
  }

  /** One country card. */
  function countryCard(country, index, isFavourite) {
    const item = el('li', 'country-card');
    item.dataset.countryId = country.id;
    item.style.setProperty('--card-index', String(index % 12));

    const figure = el('figure', 'card-flag');
    figure.appendChild(flagImage(country, '', 160, 96));

    const body = el('div', 'card-body');
    body.appendChild(el('h3', 'card-title', country.name));
    body.appendChild(
      el('p', 'card-meta', (country.region || 'Region not listed') + ' \u00b7 ' + (country.capital || 'Capital not listed'))
    );

    const stats = el('dl', 'card-stats');

    const populationGroup = el('div');
    populationGroup.appendChild(el('dt', '', 'Population'));
    populationGroup.appendChild(el('dd', '', formatPopulation(country)));

    const incomeGroup = el('div');
    incomeGroup.appendChild(el('dt', '', 'Income level'));
    incomeGroup.appendChild(el('dd', '', country.income || 'Not listed'));

    stats.appendChild(populationGroup);
    stats.appendChild(incomeGroup);
    body.appendChild(stats);

    const actions = el('div', 'card-actions');

    const detailsButton = el('button', 'btn btn-quiet', 'Details');
    detailsButton.type = 'button';
    detailsButton.dataset.action = 'details';
    detailsButton.setAttribute('aria-label', 'Open details for ' + country.name);

    const compareButton = el('button', 'btn btn-quiet', 'Compare');
    compareButton.type = 'button';
    compareButton.dataset.action = 'compare';
    compareButton.setAttribute('aria-label', 'Add ' + country.name + ' to the comparison');

    const starButton = el('button', 'btn-icon star-button', isFavourite ? '\u2605' : '\u2606');
    starButton.type = 'button';
    starButton.dataset.action = 'favourite';
    starButton.setAttribute('aria-pressed', isFavourite ? 'true' : 'false');
    starButton.setAttribute(
      'aria-label',
      isFavourite ? 'Remove ' + country.name + ' from favourites' : 'Add ' + country.name + ' to favourites'
    );
    if (isFavourite) {
      starButton.classList.add('is-active');
    }

    actions.appendChild(detailsButton);
    actions.appendChild(compareButton);
    actions.appendChild(starButton);
    body.appendChild(actions);

    item.appendChild(figure);
    item.appendChild(body);
    return item;
  }

  /** Build cards for a slice of the filtered list. */
  function countryCards(countries, startIndex, isFavourite) {
    const fragment = document.createDocumentFragment();
    countries.forEach(function (country, offset) {
      fragment.appendChild(countryCard(country, startIndex + offset, isFavourite(country.id)));
    });
    return fragment;
  }

  /** The country profile panel. */
  function details(country, isFavourite) {
    const facts = [
      ['Capital city', country.capital || 'Not listed'],
      ['Region', country.region || 'Not listed'],
      ['Income level', country.income || 'Not listed'],
      ['Population' + (country.populationYear ? ' (' + country.populationYear + ')' : ''), formatPopulation(country)],
      ['Coordinates', formatCoordinates(country)],
      ['Country codes', country.iso2 + ' / ' + country.id]
    ];

    const list = document.getElementById('details-facts');
    list.textContent = '';
    facts.forEach(function (pair) {
      const group = el('div');
      group.appendChild(el('dt', '', pair[0]));
      group.appendChild(el('dd', '', pair[1]));
      list.appendChild(group);
    });

    const image = document.getElementById('details-flag-image');
    image.src = country.flagLargeUrl;
    image.alt = 'Flag of ' + country.name;
    document.getElementById('details-flag-caption').textContent = 'Flag of ' + country.name;
    document.getElementById('details-region').textContent = country.region || 'Country';
    document.getElementById('details-name').textContent = country.name;

    const favouriteButton = document.getElementById('details-favourite');
    favouriteButton.textContent = isFavourite ? 'Remove from favourites' : 'Add to favourites';
    favouriteButton.dataset.countryId = country.id;

    const source = document.getElementById('details-source');
    source.href = 'https://api.worldbank.org/v2/country/' + country.id + '?format=json';
    source.textContent = 'World Bank record for ' + country.name;
  }

  /** The comparison table. Rows that differ get the is-different class. */
  function comparison(countryA, countryB, isFavourite) {
    const rows = [
      { label: 'Capital city', value: function (country) { return country.capital || 'Not listed'; } },
      { label: 'Region', value: function (country) { return country.region || 'Not listed'; } },
      { label: 'Income level', value: function (country) { return country.income || 'Not listed'; } },
      {
        label: 'Population' + (countryA.populationYear ? ' (' + countryA.populationYear + ')' : ''),
        value: function (country) { return formatPopulation(country); }
      },
      { label: 'Coordinates', value: function (country) { return formatCoordinates(country); } },
      { label: 'Country codes', value: function (country) { return country.iso2 + ' / ' + country.id; } },
      { label: 'In your favourites', value: function (country) { return isFavourite(country.id) ? 'Yes' : 'No'; } }
    ];

    const body = document.getElementById('compare-body');
    body.textContent = '';

    const flagRow = document.createElement('tr');
    flagRow.appendChild(el('th', '', 'Flag'));
    const cellA = document.createElement('td');
    cellA.appendChild(flagImage(countryA, 'compare-flag', 84, 52));
    const cellB = document.createElement('td');
    cellB.appendChild(flagImage(countryB, 'compare-flag', 84, 52));
    flagRow.appendChild(cellA);
    flagRow.appendChild(cellB);
    body.appendChild(flagRow);

    rows.forEach(function (row) {
      const valueA = row.value(countryA);
      const valueB = row.value(countryB);
      const tr = document.createElement('tr');
      if (valueA !== valueB) {
        tr.classList.add('is-different');
      }
      tr.appendChild(el('th', '', row.label));
      tr.appendChild(el('td', '', valueA));
      tr.appendChild(el('td', '', valueB));
      body.appendChild(tr);
    });

    document.getElementById('compare-head-a').textContent = countryA.name;
    document.getElementById('compare-head-b').textContent = countryB.name;
    document.getElementById('compare-caption').textContent = countryA.name + ' and ' + countryB.name + ' side by side';
  }

  /** The editable favourites list. */
  function favourites(items, countryById) {
    const list = document.getElementById('favourites-list');
    list.textContent = '';

    items.forEach(function (item) {
      const country = countryById.get(item.id);
      if (!country) {
        return;
      }

      const row = el('li', 'favourite-item');
      row.dataset.countryId = country.id;

      const handle = el('button', 'drag-handle', '\u2261');
      handle.type = 'button';
      handle.setAttribute('aria-label', 'Drag to reorder ' + country.name);
      handle.title = 'Drag to reorder';

      const image = flagImage(country, 'favourite-flag', 52, 34);

      const main = el('div', 'favourite-main');
      main.appendChild(el('span', 'favourite-name', country.name));
      main.appendChild(el('span', 'favourite-region', country.region || 'Region not listed'));

      const note = document.createElement('input');
      note.type = 'text';
      note.className = 'favourite-note';
      note.value = item.note;
      note.maxLength = 60;
      note.placeholder = 'Add a note (60 characters max)';
      note.setAttribute('aria-label', 'Note about ' + country.name);
      note.dataset.action = 'note';

      const removeButton = el('button', 'favourite-remove', '\u2715');
      removeButton.type = 'button';
      removeButton.dataset.action = 'remove';
      removeButton.setAttribute('aria-label', 'Remove ' + country.name + ' from favourites');
      removeButton.title = 'Remove from favourites';

      row.appendChild(handle);
      row.appendChild(image);
      row.appendChild(main);
      row.appendChild(note);
      row.appendChild(removeButton);
      list.appendChild(row);
    });
  }

  return {
    el: el,
    formatNumber: formatNumber,
    formatPopulation: formatPopulation,
    formatCoordinates: formatCoordinates,
    countryCards: countryCards,
    details: details,
    comparison: comparison,
    favourites: favourites
  };
})();
