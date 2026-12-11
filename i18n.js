// Bascule FR / EN : le menu enregistre le choix ; ce script traduit la page.
(function () {
  var D = window.GL_EN || {};
  var ATTRS = ['alt', 'aria-label', 'title'];
  var orig = new WeakMap();
  function getLang() { try { return window.sessionStorage.getItem('gl-lang') === 'en' ? 'en' : 'fr'; } catch (e) { return 'fr'; } }
  var lang = getLang();
  function tr(text, prefix) {
    var k = text.trim();
    var v = D[(prefix || '') + k];
    return v === undefined ? null : text.replace(k, v);
  }
  function fix(fr, cur, prefix) {
    var en = tr(fr, prefix);
    return lang === 'en' && en !== null ? en : fr;
  }
  function doText(n) {
    var cur = n.nodeValue, fr = orig.get(n);
    if (fr === undefined || (cur !== fr && cur !== tr(fr))) { fr = cur; orig.set(n, fr); }
    var want = fix(fr, cur);
    if (cur !== want) n.nodeValue = want;
  }
  function doAttrs(el) {
    var store = orig.get(el);
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], cur = el.getAttribute(a);
      if (cur === null) continue;
      if (!store) { store = {}; orig.set(el, store); }
      var fr = store[a];
      if (fr === undefined || (cur !== fr && cur !== tr(fr, '@'))) { fr = cur; store[a] = fr; }
      var want = fix(fr, cur, '@');
      if (cur !== want) el.setAttribute(a, want);
    }
  }
  function walk(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) {
        var p = n.parentNode && n.parentNode.nodeName;
        if (p !== 'SCRIPT' && p !== 'STYLE' && /[A-Za-zÀ-ÿ]/.test(n.nodeValue)) doText(n);
      } else {
        doAttrs(n);
        if (n.shadowRoot) walk(n.shadowRoot);
      }
    }
  }
  var titleFr = null;
  function apply() {
    document.documentElement.lang = lang;
    if (titleFr === null || (document.title !== titleFr && document.title !== tr(titleFr))) titleFr = document.title;
    var t = fix(titleFr, document.title);
    if (document.title !== t) document.title = t;
    if (document.body) walk(document.body);
  }
  var queued = false;
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; apply(); }); } }
  function start() {
    apply();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    setInterval(function () { var l = getLang(); if (l !== lang) { lang = l; apply(); } }, 150);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
