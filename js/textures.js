/* Tells css/textures.css which activity's pattern to put behind a case-study header.
   (The home page uses the sketch map in js/map.js instead of a pattern.)
   body[data-view] is set by app.js; the plain list has no grain. */
{
  const page = document.getElementById("page");
  function onRoute() {
    const c = window.SITE && window.SITE.cases && window.SITE.cases[location.hash.slice(1)];
    if (c) page.dataset.tex = c.activity; else delete page.dataset.tex;
  }
  addEventListener("hashchange", onRoute);
  onRoute();
}
