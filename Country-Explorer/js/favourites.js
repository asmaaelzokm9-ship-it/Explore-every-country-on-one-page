/* ==========================================================================
   favourites.js - the editable favourites list.
   Keeps an ordered array of { id, note } in localStorage, tells the rest
   of the page when it changes, and survives a page reload.
   Team area: browser storage and the editable list.
   ========================================================================== */

window.CE = window.CE || {};

window.CE.favourites = (function () {
  'use strict';

  const storageKey = window.CE.config.storageKey;
  let items = [];
  let listeners = [];
  let storageAvailable = true;

  /** Read the saved list. Bad or missing data simply means an empty list. */
  function readFromStorage() {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(function (item) {
        return item && typeof item.id === 'string';
      }).map(function (item) {
        return { id: item.id, note: typeof item.note === 'string' ? item.note : '' };
      });
    } catch (error) {
      storageAvailable = false;
      console.warn('Favourites could not be read from this browser:', error.message);
      return [];
    }
  }

  /** Write the list back. If storage is blocked we keep working in memory. */
  function writeToStorage() {
    if (!storageAvailable) {
      return;
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch (error) {
      storageAvailable = false;
      console.warn('Favourites could not be saved in this browser:', error.message);
    }
  }

  function notify() {
    listeners.forEach(function (listener) {
      listener(items);
    });
  }

  function indexOf(id) {
    for (let index = 0; index < items.length; index += 1) {
      if (items[index].id === id) {
        return index;
      }
    }
    return -1;
  }

  function has(id) {
    return indexOf(id) !== -1;
  }

  /** Add the country if it is missing, remove it if it is already saved. */
  function toggle(id) {
    if (has(id)) {
      remove(id);
      return false;
    }
    items.push({ id: id, note: '' });
    writeToStorage();
    notify();
    return true;
  }

  function remove(id) {
    const index = indexOf(id);
    if (index === -1) {
      return;
    }
    items.splice(index, 1);
    writeToStorage();
    notify();
  }

  function setNote(id, note) {
    const index = indexOf(id);
    if (index === -1) {
      return;
    }
    items[index].note = note.slice(0, 60);
    writeToStorage();
  }

  /** Save a new order after a drag, using the ids in on-screen order. */
  function reorder(orderedIds) {
    const next = [];
    orderedIds.forEach(function (id) {
      const index = indexOf(id);
      if (index !== -1) {
        next.push(items[index]);
      }
    });
    items.forEach(function (item) {
      if (orderedIds.indexOf(item.id) === -1) {
        next.push(item);
      }
    });
    items = next;
    writeToStorage();
  }

  function clear() {
    items = [];
    writeToStorage();
    notify();
  }

  function onChange(listener) {
    listeners.push(listener);
  }

  function init() {
    items = readFromStorage();
  }

  function all() {
    return items.slice();
  }

  return {
    init: init,
    all: all,
    has: has,
    toggle: toggle,
    remove: remove,
    setNote: setNote,
    reorder: reorder,
    clear: clear,
    onChange: onChange
  };
})();
