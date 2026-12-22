/* SimpleCare portal UI audit (Ani's standing rules). Paste or inject into physician.html, then: await scAuditAll()
   Returns {screen: [issues]}. Each issue: rule, what, where. Rules come from the design memory:
   text ≥ 14px · no uppercase · tabs have icons · controls show only their value · every button has a hover title ·
   cards white on grey, no outline · no sharp corners · stacked lines share one left edge · time ranges on two lines ·
   explanations in (i), not intro paragraphs · no sideways scroll. */
(function(){
  var vis = function(e){ if(!e || !e.getBoundingClientRect) return false; var b = e.getBoundingClientRect(); if(b.width < 1 || b.height < 1) return false;
    for(var n = e; n && n !== document.body; n = n.parentElement){ var cs = getComputedStyle(n); if(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; } return true; };
  var path = function(e){ var p = []; for(var n = e; n && n !== document.body && p.length < 4; n = n.parentElement){ p.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : '')); } return p.join(' > '); };
  var txt = function(e){ if(e.tagName === 'TH' && e.getAttribute('data-type') === 'empty') return '';   /* the button column's heading is for screen readers only */ return (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70); };
  /* Ani, 1 Dec: text on a tag, badge or button must be readable (WCAG AA, 4.5 to 1). Colours are read through a canvas, so any colour space works;
     a gradient behind the text is skipped, and so is a disabled control */
  var cx = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
  var seenC = {}, rgba = function(c){ if(seenC[c]) return seenC[c]; cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); var d = cx.getImageData(0, 0, 1, 1).data; return seenC[c] = [d[0], d[1], d[2], d[3] / 255]; };
  var mix = function(a, b){ return [0, 1, 2].map(function(i){ return a[i] * a[3] + b[i] * (1 - a[3]); }).concat(1); };
  var lum = function(c){ var f = c.slice(0, 3).map(function(v){ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  var contrast = function(e){
    var S = [], x = e; for(; x; x = x.parentElement){ var c = getComputedStyle(x); if(x !== document.body && x !== document.documentElement && /gradient|url/.test(c.backgroundImage)) return 21; var q = rgba(c.backgroundColor); if(q[3] > 0){ S.push(q); if(q[3] === 1) break; } }
    if(!x) return 21;   /* nothing solid behind it: cannot be judged */
    var b = S.reverse().reduce(function(p, q){ return mix(q, p); }, [255, 255, 255, 1]), t = [].slice.call(e.querySelectorAll('*')).filter(function(n){ return [].slice.call(n.childNodes).some(function(k){ return k.nodeType === 3 && k.data.trim(); }); })[0] || e;
    var A = lum(mix(rgba(getComputedStyle(t).color), b)), B = lum(b); return (Math.max(A, B) + .05) / (Math.min(A, B) + .05);
  };
  window.scAudit = function(root){
    var out = [], add = function(rule, e, what){ out.push({rule:rule, what:what || txt(e), where:path(e)}); };
    var all = [].slice.call(root.querySelectorAll('*')).filter(vis);
    all.forEach(function(e){
      var cs = getComputedStyle(e), own = [].slice.call(e.childNodes).some(function(c){ return c.nodeType === 3 && c.textContent.trim().length > 1; });
      if(own){
        if(parseFloat(cs.fontSize) < 14 && !e.closest('svg,abbr')) add('text under 14px', e, cs.fontSize + ' · ' + txt(e));
        if(cs.textTransform === 'uppercase') add('uppercase', e);
        var t = [].slice.call(e.childNodes).filter(function(c){ return c.nodeType === 3; }).map(function(c){ return c.textContent; }).join('');
        /* a range in a cell of its own goes on two lines (adRange); inside a sentence it may wrap with the sentence, but never inside the range */
        [].slice.call(e.childNodes).filter(function(c){ return c.nodeType === 3; }).forEach(function(c){
          var re = /\b\d{1,2}:\d{2}( ?[AP]M)?\s*(to|–|-)\s*\d{1,2}:\d{2}( ?[AP]M)?/g, m;
          while((m = re.exec(c.textContent))){ var rg = document.createRange(); rg.setStart(c, m.index); rg.setEnd(c, m.index + m[0].length);
            var tops = {}; [].slice.call(rg.getClientRects()).forEach(function(q){ if(q.width > 0) tops[Math.round(q.top)] = 1; });
            if(Object.keys(tops).length > 1) add('time range breaks across lines', e, m[0] + ' · ' + txt(e).slice(0, 50));
            else if(m[0].length === c.textContent.trim().length && /^(TD|DIV)$/.test(e.tagName) && e.closest('td')) add('time range on one line (use adRange: start, then "to end" below)', e, m[0]); }
        });
      }
      if(e.getAttribute('role') === 'tab' && !e.querySelector('svg')) add('tab without icon', e);
      if(e.matches('.sv-filter-button__main') && e.querySelector('.text-body-2') && e.querySelector('.text-body-2').textContent.trim()) add('label noise on a control', e);
      if(e.matches('.ri-fv')){ var bn = e.closest('td') && e.closest('td').querySelector('.ri-bn'); if(bn && Math.abs(bn.getBoundingClientRect().top - e.getBoundingClientRect().top) < 6) add('result values beside the title (values go on line two)', e); }
      /* Ani, 29 Nov: a tag or button never cuts its text with "…" (Safari then shows its own tooltip, not ours) */
      if(e.matches('.sv-tag .truncate, .sv-button .truncate, .sv-tag, .sv-button') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === 'ellipsis') add('text cut off with … in a tag or button', e);
      /* Ani, 30 Nov ("why is this tag so close to the text"): a tag squeezed by its column loses its padding */
      if(e.matches('.sv-tag, .sv-badge-count, .sv-button') && txt(e) && !e.disabled && e.getAttribute('aria-disabled') !== 'true'){ var cr = contrast(e); if(cr < 4.5) add('text hard to read on its background (contrast under 4.5 to 1)', e, cr.toFixed(2) + ' · ' + txt(e)); }
      if(e.classList.contains('sv-tag') && txt(e)){ var tR = document.createRange(); tR.selectNodeContents(e.querySelector('.truncate') || e); var tq = tR.getBoundingClientRect(), eq = e.getBoundingClientRect(); if(tq.width && (eq.right - tq.right < 5 || tq.left - eq.left < 5)) add('tag text touches its edge (column too narrow)', e); }
      if(e.matches('td .sv-dropdown__label') && e.getBoundingClientRect().width > 2) add('label noise on a control', e, 'dropdown in a row shows its label: ' + txt(e));
      /* Ani, 29 Nov: any repeated item (a table row, or one of several siblings of the same kind) uses scRowActs: no filled, plain or link
         action buttons in it; a link may only move you somewhere (open, go to, show more); Undo beside a status is allowed */
      if(e.tagName === 'BUTTON' && /^(link|primary|tertiary-main)$/.test(e.getAttribute('data-variant') || '') && !e.matches('.sc-info') && !e.closest('.sv-table-group-row,.ri-morer,#sc-pop,.ri-pt,[role=tablist],dialog,.sv-menu,.day-nav,.ad-nav') && !/^Undo/.test(txt(e))
        && !/riGoTo|adOpen|openChart|showScreen|RI\.more|go\(|riOpen/.test(e.getAttribute('onclick') || '')
        && !(e.getAttribute('data-variant') === 'link' && [].slice.call(e.parentElement.childNodes).some(function(n){ return n.nodeType === 3 && n.textContent.trim().length > 20; }))){   /* a link inside a sentence is prose */
        var rowEl = e.closest('tbody tr'); if(!rowEl && !e.closest('.ad-acts,.lfp-acts,.ad-hd,.cpt-head')) for(var q = e.parentElement; q && q !== root && !q.matches('.ad-card,.lfp-card,section,.screen'); q = q.parentElement){ var cl = typeof q.className === 'string' && q.className.split(' ')[0];
          if(cl && q.parentElement && [].slice.call(q.parentElement.children).filter(function(c){ return c.classList && c.classList.contains(cl); }).length > 1){ rowEl = q; break; } }
        if(rowEl) add('row action not in the shared pattern (use scRowActs)', e, (e.getAttribute('data-variant') || '') + ' · ' + txt(e)); }
      /* Ani, 29 Nov ("in white it is not clear that it is selection"): a toggle's selected option is always the filled one */
      if(e.tagName === 'SC-TOGGLE' && e.getAttribute('variant') !== 'inverse') add('toggle selection not clear (use variant inverse)', e, e.getAttribute('label') || '');
      if(e.tagName === 'BUTTON' && !e.title && !e.matches('.sc-info,.ri-nmb') && !e.closest('[role=tablist],.sv-menu,.ri-menu,dialog .sv-drawer__header') && txt(e).length < 40) add('button without hover title', e);
      var b = e.getBoundingClientRect();
      if(b.width > 240 && b.height > 60 && !/^(TABLE|TBODY|THEAD|TR|TD|TH|BUTTON|INPUT|TEXTAREA|SELECT)$/.test(e.tagName)){
        var bg = cs.backgroundColor, pbg = e.parentElement ? getComputedStyle(e.parentElement).backgroundColor : '';
        var card = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== pbg;
        var bordered = ['Top', 'Right', 'Bottom', 'Left'].every(function(s){ return parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && !/rgba\(\d+, \d+, \d+, 0\)/.test(cs['border' + s + 'Color']); });
        if(card && bordered) add('outlined card', e, txt(e).slice(0, 40));
        if(card && parseFloat(cs.borderTopLeftRadius) === 0 && !/sticky|fixed/.test(cs.position) && !e.closest('.topbar,.sidebar,nav,dialog,#sidebar') && !e.matches('.ri-head,.sc-pin-tabs,.sc-pin-bar') && e.parentElement && e.parentElement.tagName !== 'BODY') add('sharp corners', e, txt(e).slice(0, 40));
      }
      if(e.matches('h1 + p, .sub, .ia-note, .sched-note, .pc-intro') && txt(e).length > 30) add('explanation as a paragraph (use (i))', e);
    });
    [].slice.call(root.querySelectorAll('td')).filter(vis).forEach(function(td){
      /* text running past its cell into the next one (29 Nov: a result line ran into the dates at 1280) */
      var tr0 = td.parentElement, nx = td.nextElementSibling; if(nx && nx.textContent.trim()){ var rr = td.getBoundingClientRect().right, tw = document.createTreeWalker(td, 4), tn, worst = 0, wt = ''; while((tn = tw.nextNode())){ if(!tn.textContent.trim() || !vis(tn.parentElement) || tn.parentElement.closest('[hidden],.sc-menu,[role=menu]')) continue; var pe = tn.parentElement, clip = false; while(pe && pe !== td){ if(getComputedStyle(pe).overflowX !== 'visible') clip = true; pe = pe.parentElement; } if(clip || getComputedStyle(td).overflowX !== 'visible') continue; var rg0 = document.createRange(); rg0.selectNodeContents(tn); [].forEach.call(rg0.getClientRects(), function(q){ if(q.right - rr > worst){ worst = q.right - rr; wt = tn.textContent.trim(); } }); } if(worst > 1) add('text runs out of its cell', td, Math.round(worst) + 'px · ' + wt.slice(0, 40)); }
      var box = td.firstElementChild; if(!box || td.querySelector('.sv-avatar-circle')) return;   /* cells with an avatar: lines align with the name (checked below) */
      var kids = [].slice.call(box.children).filter(function(k){ return vis(k) && getComputedStyle(k).position !== 'absolute' && getComputedStyle(k).display !== 'inline' && getComputedStyle(k).display !== 'inline-flex' && !k.matches('.ri-hv,.sv-tag,.sv-button,button'); });
      if(kids.length < 2) return;
      /* a line led by an icon is measured from its text, so a grey line under it may indent to the text */
    var L = kids.map(function(k){ var t = k.firstElementChild && k.firstElementChild.matches('svg,.sv-icon') && k.firstElementChild.getBoundingClientRect().width <= 20 && k.firstElementChild.nextElementSibling ? k.firstElementChild.nextElementSibling : k;
      return Math.round(t.getBoundingClientRect().left + (t === k ? parseFloat(getComputedStyle(k).paddingLeft) + parseFloat(getComputedStyle(k).borderLeftWidth) : 0)); });
      /* stacked means each line starts below the one before; an avatar beside a name is side by side, even if their tops differ */
      var stacked = kids.every(function(k, i){ return !i || k.getBoundingClientRect().top >= kids[i - 1].getBoundingClientRect().bottom - 2; });
      if(!stacked) return;
      if(Math.max.apply(null, L) - Math.min.apply(null, L) > 1) add('stacked lines not aligned', td, L.join('/') + ' · ' + txt(td).slice(0, 40));
    });
    /* Ani, 29 Nov: a column's header starts where its content starts (left-aligned columns), and the content of one column
       starts at the same x on every row */
    var firstX = function(el){ var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n, best = 1e9;
      while((n = w.nextNode())){ var r = null;
        if(n.nodeType === 3){ if(!n.textContent.trim() || !vis(n.parentElement)) continue; var rg = document.createRange(); rg.selectNodeContents(n); r = rg.getBoundingClientRect(); }
        else if(n.matches('svg,img,button,.sv-tag,.sv-avatar-circle,.sv-dropdown__field,input:not([type=hidden])') && vis(n)) r = n.getBoundingClientRect();   /* a control lines up by its box, not the text inside it */
        if(r && r.width > 0) best = Math.min(best, r.left); }
      return best === 1e9 ? null : Math.round(best); };
    var lastX = function(el){ var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, best = -1;
      while((n = w.nextNode())){ if(!n.textContent.trim() || !vis(n.parentElement)) continue; var rg = document.createRange(); rg.selectNodeContents(n); var r = rg.getBoundingClientRect(); if(r.width > 0) best = Math.max(best, r.right); }
      return best < 0 ? null : Math.round(best); };
    /* right-aligned columns (numbers, money) line up on their right edge */
    /* right edge of a cell's content: its text, or the box of a tag, button or choice */
    var rightX = function(el){ var z = lastX(el), E = [].slice.call(el.querySelectorAll('button,.sv-tag,.sv-dropdown__field')).filter(vis).map(function(e){ return Math.round(e.getBoundingClientRect().right); });
      return E.length ? Math.max.apply(null, E.concat(z == null ? [] : [z])) : z; };
    /* a right-aligned column: its content hugs the cell's right edge and starts well inside it */
    var rightCol = function(td){ var b = td.getBoundingClientRect(), cs = getComputedStyle(td), L = b.left + parseFloat(cs.paddingLeft), R = b.right - parseFloat(cs.paddingRight), a = firstX(td), z = lastX(td) || (a != null ? null : null);
      var els = [].slice.call(td.querySelectorAll('button,.sv-tag,.sv-dropdown__field')).filter(vis), zr = Math.max.apply(null, [z || 0].concat(els.map(function(e){ return e.getBoundingClientRect().right; })));
      var c = td.querySelector('[data-type=number],.text-right'), st = c && getComputedStyle(c);
      return !!(st && (st.textAlign === 'right' || st.textAlign === 'end' || st.justifyContent === 'flex-end')) || (a != null && zr >= R - 4 && (a > L + 8 || !!td.querySelector('.sv-tag[style*="min-width"]'))); };   /* equal-width tags on the right edge */
    [].slice.call(root.querySelectorAll('table')).filter(function(t){ return vis(t) && t.getBoundingClientRect().width > 120 && !t.closest('.ern-vh,.sr-only,.visually-hidden'); }).forEach(function(t){   /* not the screen-reader copies of charts */
      var hr = t.querySelector('thead tr'); if(!hr) return;
      var rows = [].slice.call(t.querySelectorAll('tbody tr')).filter(function(tr){ return vis(tr) && !tr.querySelector('td[colspan]') && tr.children.length === hr.children.length; });
      [].slice.call(hr.children).forEach(function(th, i){
        if(th.getAttribute('data-type') === 'empty') return;   /* a heading for screen readers only */
        var acts = rows.map(function(tr){ return tr.children[i]; }).filter(function(td){ return td && td.querySelector('.ri-acts,.sc-acts,.ad-acts'); });
        if(acts.length > rows.length / 2){   /* an action column: buttons sit on the right, so a named header ends there too */
          var hr2 = lastX(th), br = acts.map(function(td){ var b = [].slice.call(td.querySelectorAll('button,.ri-acts-st')).filter(vis).pop(); return b ? Math.round(b.getBoundingClientRect().right) : null; }).filter(function(x){ return x != null; });
          if(hr2 != null && br.length && Math.abs(hr2 - Math.max.apply(null, br)) > 20) add('header not aligned with its column', th, txt(th) + ' · header ends ' + hr2 + ' / buttons end ' + Math.max.apply(null, br));
          return; }
        var cells = rows.map(function(tr){ return tr.children[i]; }).filter(function(td){ return td && !td.querySelector('.ri-acts,.sc-acts,.ad-acts'); });
        if(!cells.length) return;
        var right = cells.filter(rightCol).length >= cells.length / 2,   /* a tag that fills its cell counts either way */ X = right ? rightX : firstX;
        var hx = X(th); if(hx == null) return;
        var xs = cells.map(function(td){ return X(td); }).filter(function(x){ return x != null; });
        if(!xs.length) return;
        var mn = Math.min.apply(null, xs), cnt = {}; xs.forEach(function(x){ cnt[x] = (cnt[x] || 0) + 1; });
        var mode = +Object.keys(cnt).sort(function(a, b){ return cnt[b] - cnt[a]; })[0];
        if(Math.abs(hx - mode) > 2) add('header not aligned with its column', th, txt(th) + ' · header ' + hx + ' / column ' + mode);
        var off = right ? [] : xs.filter(function(x){ return Math.abs(x - mode) > 2 && x > mode; });
        if(off.length && off.length < xs.length / 2) add('column content not aligned across rows', th, txt(th) + ' · ' + off.length + ' rows at ' + off.slice(0, 3).join('/') + ' vs ' + mode);
      });
    });
    /* UI review, 29 Nov (Ani: "you must catch these"): checks the UI agent asked for */
    /* a table never runs past its card: no sideways scroll inside a table container */
    [].slice.call(root.querySelectorAll('.sv-scroll,.sv-table-container')).filter(vis).forEach(function(c){
      if(c.scrollWidth > c.clientWidth + 2) add('table wider than its card (sideways scroll)', c, c.scrollWidth + ' > ' + c.clientWidth); });
    /* a button's label never wraps to a second line */
    [].slice.call(root.querySelectorAll('button.sv-button')).filter(vis).forEach(function(b){
      var tn = [].slice.call(b.querySelectorAll('*')).concat([b]).reduce(function(a, el){ return a.concat([].slice.call(el.childNodes).filter(function(n){ return n.nodeType === 3 && n.textContent.trim(); })); }, []);
      tn.forEach(function(n){ var rg = document.createRange(); rg.selectNodeContents(n); var tops = {}; [].slice.call(rg.getClientRects()).forEach(function(q){ if(q.width) tops[Math.round(q.top)] = 1; });
        if(Object.keys(tops).length > 1) add('button label wraps to two lines', b); }); });
    /* controls side by side share one height */
    [].slice.call(root.querySelectorAll('*')).filter(function(p){ var d = getComputedStyle(p).display; return /flex/.test(d) && getComputedStyle(p).flexDirection.indexOf('row') === 0 && vis(p); }).forEach(function(p){
      var C = [].slice.call(p.children).map(function(k){ return k.matches('button,input,.sv-search,.sv-filter') ? k : k.querySelector(':scope > button,:scope > input'); }).filter(function(k){ return k && vis(k) && k.type !== 'hidden' && !k.matches('.sc-info,[data-variant=link]'); });   /* (i) and text links are not controls of a size */
      if(C.length < 2) return;
      var H = C.map(function(k){ return Math.round(k.getBoundingClientRect().height); });
      if(Math.max.apply(null, H) - Math.min.apply(null, H) > 2) add('controls side by side differ in height', p, H.join('/') + ' · ' + txt(p).slice(0, 40)); });
    /* in a table's action column, the ••• and icon buttons line up down the column */
    [].slice.call(root.querySelectorAll('table')).filter(vis).forEach(function(t){
      var M = [].slice.call(t.querySelectorAll('tbody td:last-child [data-sc-more]')).filter(vis).map(function(b){ return Math.round(b.getBoundingClientRect().left); });
      if(M.length > 1 && Math.max.apply(null, M) - Math.min.apply(null, M) > 2) add('row buttons not lined up down the column', t, 'More at ' + M.slice(0, 5).join('/'));
      /* status tags in the last column share one width, text centred (Ani, 29 Nov) */
      var G = [].slice.call(t.querySelectorAll('tbody td:last-child .sv-tag')).filter(vis).map(function(g){ return Math.round(g.getBoundingClientRect().width); });
      if(G.length > 1 && Math.max.apply(null, G) - Math.min.apply(null, G) > 2) add('status tags in a column differ in width', t, G.slice(0, 5).join('/')); });
    /* a table inside a card starts under the card's title */
    [].slice.call(root.querySelectorAll('.ad-card')).filter(vis).forEach(function(c){
      var h = c.querySelector('.ad-h'), td = c.querySelector('tbody tr:not(.sv-table-group-row) td'); if(!h || !td || !vis(td)) return;
      var hx = firstX(h), tx = firstX(td); if(hx != null && tx != null && Math.abs(hx - tx) > 2) add('table not on the card\'s edge', c, txt(h).slice(0, 40) + ' · title ' + hx + ' / table ' + tx); });
    /* Ani, 29 Nov ("top everywhere"): in a table row, the first line of every cell starts at the same height */
    var topOf = function(td){ var w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n, best = 1e9;
      while((n = w.nextNode())){
        if(n.nodeType === 3){ var p = n.parentElement; if(!n.textContent.trim() || !vis(p) || p.closest('button,.sv-tag')) continue; var rg = document.createRange(); rg.selectNodeContents(n); var q = rg.getClientRects()[0];
          if(q){ var lh = parseFloat(getComputedStyle(p).lineHeight) || q.height; best = Math.min(best, q.top - (lh - q.height) / 2); } }
        else if(n.matches('button,.sv-tag,.sv-dropdown__field') && !n.closest('.sv-avatar-circle') && vis(n) && getComputedStyle(n).position !== 'absolute') best = Math.min(best, n.getBoundingClientRect().top); }
      return best === 1e9 ? null : Math.round(best); };   /* an avatar's box is not a line of text: the name beside it is measured (Ani, 29 Nov) */
    [].slice.call(root.querySelectorAll('tbody tr')).filter(function(tr){ return vis(tr) && !tr.classList.contains('sv-table-group-row') && !tr.querySelector('td[colspan]'); }).forEach(function(tr){
      var T = [].slice.call(tr.children).filter(function(td){ return td.getBoundingClientRect().width > 4 && !td.matches(':has(> [data-type="actions"])'); }).map(topOf)   /* Ani, 29 Nov: row buttons sit in the middle of a tall row; text reads from the top */.filter(function(x){ return x != null; });
      if(T.length > 1 && Math.max.apply(null, T) - Math.min.apply(null, T) > 3) add('row cells do not start on one line', tr, T.join('/') + ' · ' + txt(tr).slice(0, 40)); });
    /* Ani, 29 Nov ("align this"): in a cell with an avatar, every line under the name starts where the name starts, not under the avatar */
    [].slice.call(root.querySelectorAll('td')).filter(vis).forEach(function(td){
      var av = td.querySelector('.sv-avatar-circle'); if(!av || !vis(av)) return; var A = av.getBoundingClientRect();
      var w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT), n, nameX = null, below = [];
      while((n = w.nextNode())){ if(!n.textContent.trim() || !vis(n.parentElement) || n.parentElement.closest('.sv-avatar-circle,.sv-tag,button:not(.ri-nmb)')) continue;
        var rg = document.createRange(); rg.selectNodeContents(n); var q = rg.getClientRects()[0]; if(!q) continue;
        if(nameX == null && q.left >= A.right - 1 && q.top >= A.top - 6 && q.top < A.bottom) nameX = Math.round(q.left); else if(q.top >= A.bottom - 2) below.push(Math.round(q.left)); }
      if(nameX != null && below.some(function(x){ return x < nameX - 3; })) add('line under the name starts under the avatar', td, 'name ' + nameX + ' / line ' + Math.min.apply(null, below) + ' · ' + txt(td).slice(0, 30)); });
    /* Ani, 29 Nov: tables stacked on one screen share their column edges; an edge 4 to 60px from one below it looks like a mistake */
    var TT = [].slice.call(root.querySelectorAll('table')).filter(function(t){ return vis(t) && t.getBoundingClientRect().width > 400 && t.querySelectorAll('thead th').length >= 5; });   /* wide tables of the same kind, like Today's two */
    for(var ti = 0; ti + 1 < TT.length; ti++){ var up = TT[ti], dn = TT[ti + 1];
      if(Math.abs(up.getBoundingClientRect().left - dn.getBoundingClientRect().left) > 4) continue;
      var dx = [].slice.call(dn.querySelectorAll('thead th')).map(function(h){ return Math.round(h.getBoundingClientRect().left); });
      [].slice.call(up.querySelectorAll('thead th')).forEach(function(h){ if(!txt(h)) return; var x = Math.round(h.getBoundingClientRect().left), d = Math.min.apply(null, dx.map(function(y){ return Math.abs(y - x); }));
        if(d > 4 && d < 60) add('column almost lines up with the table below', h, txt(h) + ' · ' + d + 'px off'); }); }
    /* a text column squeezed to a word per line (fixed widths on a narrower window) */
    [].slice.call(root.querySelectorAll('tbody td')).filter(vis).forEach(function(td){ var w = td.getBoundingClientRect().width, t = txt(td);
      if(w < 90 && t.length > 24 && !td.querySelector('button,.sv-tag')) add('column squeezed (a word per line)', td, Math.round(w) + 'px · ' + t.slice(0, 30)); });
    var sc = root.closest ? root : document.body; if(sc.scrollWidth > sc.clientWidth + 2) out.push({rule:'sideways scroll', what:sc.scrollWidth + ' > ' + sc.clientWidth, where:path(sc)});
    return out;
  };
  window.scAuditAll = async function(){
    var res = {}, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var ids = [].slice.call(document.querySelectorAll('.screen')).map(function(s){ return s.id.replace(/^screen-/, ''); });
    for(var i = 0; i < ids.length; i++){
      var id = ids[i];
      try { if(id === 'patientchart' && typeof openChart === 'function') openChart('Gloria Mcdonald, 74F'); else showScreen(id); } catch(e){ res[id] = [{rule:'screen failed to open', what:e.message}]; continue; }
      await wait(500); window.scrollTo(0, 0);
      res[id] = scAudit(document.getElementById('screen-' + id));
      /* Ani, 29 Nov: every view, not only the first: each tab of the screen, and each Admin page */
      var views = [];
      if(id === 'admin' && typeof AD_TABS !== 'undefined') AD_TABS.forEach(function(t){ views.push({name:t.k, go:function(){ adOpen(t.k); }}); });
      var tabsOf = function(){ return [].slice.call(document.querySelectorAll('#screen-' + id + ' [role=tab]')).filter(vis); };
      tabsOf().forEach(function(t, j){ views.push({name:(t.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24), go:function(){ var x = tabsOf()[j]; if(x) x.click(); }}); });
      for(var v = 0; v < views.length; v++){
        try { views[v].go(); } catch(e){ continue; }
        await wait(300); window.scrollTo(0, 0);
        var T0 = document.querySelector('#screen-' + id + ' table'); if(T0 && vis(T0)){ var hk = [].slice.call(T0.querySelectorAll('thead th')).map(function(h){ return txt(h); }).join('|'), hl = [].slice.call(T0.querySelectorAll('thead th')).map(function(h){ return txt(h) ? Math.round(h.getBoundingClientRect().left) : 0; });   /* an unnamed action column may follow its buttons */
          hk += '|' + Math.round(T0.getBoundingClientRect().width);   /* compare only views where the table has the same width (the page may still be settling) */
          var seen = (window.__scCols = window.__scCols || {})[id + hk]; if(seen && seen.some(function(x, q){ return Math.abs(x - hl[q]) > 2; })) res[id].push({rule:'columns move when the tab changes', what:views[v].name + ': ' + hl.join(',') + ' vs ' + seen.join(','), where:'#screen-' + id, view:views[v].name}); else if(!seen) window.__scCols[id + hk] = hl; }
        scAudit(document.getElementById('screen-' + id)).forEach(function(x){ x.view = views[v].name; if(!res[id].some(function(y){ return y.rule === x.rule && y.what === x.what; })) res[id].push(x); });
      }
      /* every section toggle must open and close its section (Ani, 28 Nov: "why do the drop-downs not work") */
      var scr = document.getElementById('screen-' + id), tg = [].slice.call(scr.querySelectorAll('.sv-table-group-row__toggle')).filter(vis);
      for(var j = 0; j < Math.min(tg.length, 3); j++){
        var nth = function(){ return scr.querySelectorAll('.sv-table-group-row__toggle')[j]; }, t0 = nth(); if(!t0) break;
        var lab = (t0.textContent || '').replace(/\s+/g, ' ').trim(), before = t0.closest('tr').getAttribute('data-expanded');
        t0.click(); await wait(250);
        var b2 = nth(), after = b2 ? b2.closest('tr').getAttribute('data-expanded') : before;
        if(after === before) res[id].push({rule:'section toggle does nothing', what:lab, where:'#screen-' + id}); else if(b2){ b2.click(); await wait(250); }
      }
    }
    return res;
  };
})();
