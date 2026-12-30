/* Page transitions: the card of /courses/<slug>/ and that page's hero share one view-transition name, both ways.
   Runs in <head> because `pagereveal` fires before deferred scripts. No support → these events never fire. */
(function () {
  var root = document.documentElement;
  function slug(url) { var m = url && /\/courses\/([^/]+)\/?$/.exec(new URL(url).pathname); return m && m[1]; }
  function pair(s) {
    var card = s && document.querySelector('[data-vt-card="' + CSS.escape(s) + '"]'), hero = document.querySelector('[data-vt-hero]');
    if (!card) return function () {};
    if (hero) hero.style.viewTransitionName = 'none'; // a name may appear once per page
    card.classList.add('in'); card.style.viewTransitionName = 'program';
    return function () { card.style.viewTransitionName = ''; if (hero) hero.style.viewTransitionName = ''; };
  }
  function run(e, url) { var undo = pair(slug(url)); e.viewTransition.finished.then(undo, undo); e.viewTransition.ready.catch(function () {}); /* a skipped transition is fine */ }
  addEventListener('pageswap', function (e) { if (e.viewTransition && e.activation) run(e, e.activation.entry.url); });
  addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    root.dataset.vt = '1';
    var a = window.navigation && navigation.activation;
    run(e, a && a.from && a.from.url);
  });
})();
