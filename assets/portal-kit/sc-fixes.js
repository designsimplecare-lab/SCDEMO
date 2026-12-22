/* SimpleCare portals: accessibility corrections to the design system's static markup (SC.html), shared by all three portals.
   Loaded right after simplecare-ui.js. Nothing changes on screen; only what a screen reader hears.
   1. A tab names its panel only when that panel is in the same markup (a tab list drawn alone pointed at a panel that does not exist).
   2. The column of row buttons has a real heading, "Actions", for screen readers.
   3. A progress bar carries its label as its accessible name. */
(function(){
  if(!window.SC || typeof SC.html !== 'function' || SC.html.sc_a11y) return;
  var draw = SC.html;
  SC.html = function(){
    var h = draw.apply(this, arguments);
    if(typeof h !== 'string') return h;
    if(h.indexOf('role="tab"') > -1) h = h.replace(/ aria-controls="([^"]*-panel-[^"]*)"/g, function(m, id){ return h.indexOf(' id="' + id + '"') > -1 ? m : ''; });
    if(h.indexOf('data-type="empty"') > -1) h = h.replace(/(<th\b[^>]*?) aria-label="([^"]+)"([^>]*data-type="empty"[^>]*>)([\s\S]*?)<\/th>/g, function(m, a, name, b, inner){ return a + b + '<span class="sr-only">' + name + '</span>' + inner + '</th>'; });
    if(h.indexOf('role="progressbar"') > -1) h = h.replace(/(<div\b[^>]*role="progressbar"[^>]*?) label="/g, '$1 aria-label="');
    return h;
  };
  SC.html.sc_a11y = true;
})();
