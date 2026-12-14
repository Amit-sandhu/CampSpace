/*
 * BEGINNER GUIDE: src/lib/storage.js
 * This file handles storage location selection utilities.
 * Used by Notepad, Campus Chat, Code Editor, and AI Chat components.
 */

// BEGINNER: bindLocationSelect()
// This function binds a <select> element to a localStorage key for storage location.
// It handles custom folder paths via a prompt.
// Parameters:
//   - selectEl: the <select> DOM element
//   - storageKey: the key to use for localStorage (e.g., 'notepad', 'chat', 'code')
//   - onChange: optional callback when location changes
// Returns a function that returns the current location value.
export function bindLocationSelect(selectEl, storageKey, onChange) {
  if (!selectEl)
    return function () {
      return 'MySQL Cloud (campspace_db)';
    };
  var lsKey = 'campspace-location-' + storageKey;
  var currentLoc = 'MySQL Cloud (campspace_db)';
  try {
    currentLoc = localStorage.getItem(lsKey) || currentLoc;
  } catch (err) {}

  function syncSelectDisplay() {
    var found = false;
    for (var i = 0; i < selectEl.options.length; i++) {
      if (selectEl.options[i].value === currentLoc) {
        found = true;
        break;
      }
    }
    if (!found) {
      var existingCustom = selectEl.querySelector(
        'option[data-custom-loc="1"]',
      );
      if (!existingCustom) {
        existingCustom = document.createElement('option');
        existingCustom.setAttribute('data-custom-loc', '1');
        selectEl.insertBefore(existingCustom, selectEl.lastElementChild);
      }
      existingCustom.value = currentLoc;
      existingCustom.textContent = currentLoc;
    }
    selectEl.value = currentLoc;
  }

  syncSelectDisplay();

  selectEl.addEventListener('change', function () {
    var val = selectEl.value;
    if (val === '__custom__') {
      var custom = window.prompt(
        'Enter folder path to store data (e.g. D:\\College\\Notes):',
        currentLoc,
      );
      if (custom && custom.trim()) {
        currentLoc = custom.trim();
        try {
          localStorage.setItem(lsKey, currentLoc);
        } catch (err) {}
      }
      syncSelectDisplay();
      if (onChange) onChange(currentLoc);
      return;
    }
    currentLoc = val;
    try {
      localStorage.setItem(lsKey, currentLoc);
    } catch (err) {}
    if (onChange) onChange(currentLoc);
  });

  return function () {
    return currentLoc;
  };
}
