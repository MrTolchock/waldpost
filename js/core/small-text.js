/* Safari gives one web address 5 MB of localStorage, for the children's version, the development copy and the
   Rätsel-Prüfung together. It counts two bytes for every character of a text that is held in 16 bits, and one single «–»
   anywhere makes that the whole text: the older child's play log took 2.3 MB instead of 1.2 (31 Dec 2026).
   smallText(json) returns the same JSON in plain ASCII, held in 8 bits: everything else is written as \uXXXX, which
   JSON.parse reads back unchanged. The way through bytes is needed because a text cut or joined from a 16-bit one stays so. */
(function (root) {
  'use strict';
  function smallText(json) {
    const ascii = /[^\x00-\x7f]/.test(json) ? json.replace(/[^\x00-\x7f]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) : json;
    return typeof TextDecoder === 'undefined' || typeof TextEncoder === 'undefined' ? ascii : new TextDecoder().decode(new TextEncoder().encode(ascii));
  }
  if (typeof module !== 'undefined') module.exports = smallText;
  else (root.FK = root.FK || {}).smallText = smallText;
})(typeof window !== 'undefined' ? window : globalThis);
