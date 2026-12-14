/* ==========================================================================
   validation.js - friendly checks for the two forms.
   The HTML inputs already carry constraint attributes (required,
   minlength, maxlength, pattern). Here we read the browser's own
   validity report and turn it into a sentence a person can act on.
   Team area: forms and validation.
   ========================================================================== */

window.CE = window.CE || {};

window.CE.validation = (function () {
  'use strict';

  const searchMessages = {
    valueMissing: 'Please type a country name first, or press Clear to browse the whole list.',
    tooShort: 'Use at least 2 letters so the search has something to look for.',
    tooLong: 'That name is too long. Please use 40 characters or fewer.',
    patternMismatch: 'Country names use letters only, plus spaces, commas, apostrophes, dots, brackets or hyphens.'
  };

  /**
   * Read the browser's validity state and return a readable message.
   * Returns an empty string when the field is valid.
   */
  function describeInput(input) {
    if (input.validity.valid) {
      return '';
    }

    const keys = Object.keys(searchMessages);
    for (let index = 0; index < keys.length; index += 1) {
      const key = keys[index];
      if (input.validity[key]) {
        return searchMessages[key];
      }
    }

    return 'Please check this field and try again.';
  }

  /* Letters, spaces and the punctuation that appears in country names. */
  const allowedCharacters = /^[A-Za-z\u00C0-\u024F .,'()\-]*$/;

  /**
   * Check the search field. Marks it invalid so CSS can colour it.
   * The character check lives here, not in the HTML pattern attribute,
   * because browsers now compile that attribute with the "v" flag where
   * brackets and hyphens inside a character class must be escaped.
   */
  function checkSearch(input) {
    let message = describeInput(input);
    if (message === '' && !allowedCharacters.test(input.value)) {
      message = searchMessages.patternMismatch;
    }
    input.classList.toggle('is-invalid', message !== '');
    input.setAttribute('aria-invalid', message === '' ? 'false' : 'true');
    return message;
  }

  /**
   * Check the compare form: both countries chosen and different.
   */
  function checkCompare(selectA, selectB) {
    if (selectA.value === '' || selectB.value === '') {
      return 'Choose two countries before you compare.';
    }
    if (selectA.value === selectB.value) {
      return 'Choose two different countries to compare.';
    }
    return '';
  }

  return {
    checkSearch: checkSearch,
    checkCompare: checkCompare
  };
})();
