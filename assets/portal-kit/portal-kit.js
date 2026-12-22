/* SimpleCare portal kit: the helpers the MOA and Patient portals share (30 Nov 2026).
   The sc* helpers are physician.html's own (same names, same output), so a row, a hover explanation or an (i) is built one way in every
   portal. Everything on screen comes from SC.html (assets/design-system); this file only fills it and handles clicks. */
function scEsc(t){ return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
/* a value written inside an inline handler's quotes */
function scJs(t){ return String(t == null ? '' : t).replace(/\\/g, '\\\\').replace(/'/g, '\\\''); }
/* in the design system's icons "x" is the X (Twitter) logo; a close or reject cross is "clear-close-cross" */
function scIc(icon){ return icon === 'x' ? 'clear-close-cross' : icon; }
function pkIcon(n, s){ return SC.icon(scIc(n), {size:s || 20}); }
var SC_FWD = /^arrow-(direction|expand|dropdown)-(right|down)$/;
function caBtn(v, label, js, title, icon, extra){
  icon = scIc(icon); var p = {variant:v, size:'medium', title:title}; if(icon) p[SC_FWD.test(icon) ? 'endIcon' : 'startIcon'] = icon;   /* Ani, 1 Dec: an arrow that takes you on, or opens more, follows the text; a back arrow comes before it */
  for(var k in (extra || {})) p[k] = extra[k];
  return SC.html('Button', p, label).replace('<button ', '<button onclick="' + scEsc(js) + '" ' + (icon ? 'data-ic="' + icon + '" ' : ''));
}
function scIconBtn(o){ return SC.html('ActionButton', {icon:scIc(o.icon), label:o.title, variant:o.variant || 'secondary-main', size:o.size || 'medium'}).replace('<button ', '<button title="' + scEsc(o.title) + '" onclick="' + scEsc(o.js) + '" '); }

/* ---------- row actions: [•••] [up to two outlined icons] [main button with an icon] ---------- */
var SC_MORE = [];
function scMore(items){
  var html = items.map(function(m){ return caBtn('tertiary-main', m.label, m.js, m.title || m.label, ''); }).join('');
  if(SC_MORE.length > 4000) SC_MORE = [];
  SC_MORE.push(html);
  return SC.html('ActionButton', {icon:'menu-dots-horizontal', label:'More actions', variant:'secondary-main', size:'medium'})
    .replace('<button ', '<button title="More actions" aria-haspopup="menu" aria-expanded="false" data-sc-more="' + (SC_MORE.length - 1) + '" onclick="scMoreOpen(this,event)" ');
}
var SC_ACT_ICON = {Accept:'check', Confirm:'check', Mark:'check', Open:'folder-open', View:'eye-on', Details:'eye-on', Review:'eye-on', Match:'user-check', Send:'send', Ask:'send', Call:'phone', Chase:'phone', Add:'add', Edit:'pencil',
  Change:'pencil', Remove:'minus', Book:'calendar', Return:'send', File:'file-check', Download:'download', Reschedule:'calendar'};
function scActIcon(label, icon){ return icon || SC_ACT_ICON[String(label || '').split(' ')[0]] || 'arrow-expand-right'; }
function scRowActs(o){
  o = o || {};
  var icons = (o.icons || []).slice(0, 2), more = (o.more || []).concat((o.icons || []).slice(2).map(function(x){ return {label:x.title, js:x.js, title:x.title}; }));
  return '<div class="sc-acts">' + (more.length ? scMore(more) : '') + icons.map(scIconBtn).join('') +
    /* a state the row is in, where its button would be: a tag, never a button that does nothing */
    (o.tag ? SC.html('Tag', {startIcon:o.icon}, o.tag).replace('<span ', '<span title="' + scEsc(o.title || o.tag) + '" ') : '') +
    (o.main ? caBtn('secondary-main', o.main.label, o.main.js, o.main.title || o.main.label, scActIcon(o.main.label, o.main.icon)) : '') + '</div>';
}
function scMoreClose(){ var p = document.getElementById('sc-pop'); if(p){ var b = document.querySelector('[data-sc-more][aria-expanded="true"]'); if(b) b.setAttribute('aria-expanded', 'false'); p.remove(); } }
function scMoreOpen(btn, e){
  e.stopPropagation(); var was = btn.getAttribute('aria-expanded') === 'true'; scMoreClose(); if(was) return;
  var pop = document.createElement('div'); pop.id = 'sc-pop'; pop.setAttribute('role', 'menu'); pop.innerHTML = SC_MORE[+btn.getAttribute('data-sc-more')] || '';
  (btn.closest('dialog') || document.body).appendChild(pop); btn.setAttribute('aria-expanded', 'true');
  if(pop.showPopover){ pop.setAttribute('popover', 'manual'); pop.showPopover(); }
  var b = btn.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth;
  pop.style.left = Math.max(8, Math.round(b.right - w)) + 'px';
  pop.style.top = Math.round(b.bottom + 6 + h > innerHeight - 8 ? b.top - 6 - h : b.bottom + 6) + 'px';
  pop.addEventListener('click', function(ev){ if(ev.target.closest('button')) setTimeout(scMoreClose, 0); });
  var f = pop.querySelector('button'); if(f) f.focus({preventScroll:true});
}
document.addEventListener('click', function(e){ if(e.target.closest && !e.target.closest('#sc-pop')) scMoreClose(); });
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') scMoreClose(); });
window.addEventListener('scroll', scMoreClose, true);
/* in one table every row's main button takes the width of the widest, so the buttons before it line up down the column */
function scAlignActs(){
  document.querySelectorAll('table, [data-align-acts]').forEach(function(t){
    var tbl = t.tagName === 'TABLE';
    var mains = [].slice.call(t.querySelectorAll(tbl ? 'tbody td:last-child .sc-acts > .sv-button:last-child' : '.sc-acts > .sv-button:last-child')).filter(function(b){ return b.offsetParent && (tbl || !b.closest('table')); });
    mains.forEach(function(b){ b.style.minWidth = ''; });
    if(mains.length < 2) return;
    var w = Math.ceil(Math.max.apply(null, mains.map(function(b){ return b.getBoundingClientRect().width; })));
    mains.forEach(function(b){ b.style.minWidth = w + 'px'; });
  });
}

/* ---------- pinned tabs, filters and table header: the heights the sticky rules in portal-kit.css need ---------- */
function scPinLists(){
  document.querySelectorAll('.screen.active').forEach(function(S){
    var T = S.querySelector('.pk-tabs'), B = S.querySelector('.pk-bar'), set = function(k, v){ if(S.style.getPropertyValue(k) !== v) S.style.setProperty(k, v); };
    set('--pin-t', (T ? T.offsetHeight - 12 + 12 : 0) + 'px'); set('--pin-b', (B && B.offsetParent ? B.offsetHeight : 0) + 'px');
    S.querySelectorAll('.pk-tw[data-pin]').forEach(function(w){ var a = w.querySelector('.sv-scroll-area') || w.querySelector('.sv-table-container'); if(a) w.classList.toggle('pin', a.scrollWidth <= a.clientWidth + 1); });
  });
}
var scAlignQ = 0;
function scSettle(){ scAlignActs(); scPinLists(); }
new MutationObserver(function(){ if(!scAlignQ) scAlignQ = setTimeout(function(){ scAlignQ = 0; scSettle(); }, 0); }).observe(document.documentElement, {childList:true, subtree:true});
window.addEventListener('resize', scSettle);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(scSettle);
window.addEventListener('load', function(){ setTimeout(scSettle, 300); });

/* ---------- explanations: the (i) icon, and the design system's Tooltip for every hover text ---------- */
function scInfoHtml(text){
  return '<button type="button" class="sc-info" data-tip="' + scEsc(text) + '" aria-label="About this: ' + scEsc(text) + '">' + SC.icon('information', {size:16}) + '</button>';
}
var SC_TIP = 0;
function scTip(btn){
  if(!(window.SC && SC.html)) return;
  var t = document.getElementById('sc-tip');
  if(!t){
    var d = document.createElement('div'); d.innerHTML = SC.html('Tooltip', {content:'', placement:'right', open:true, id:'sc-tip'}, ['Button', {}, '']);
    t = d.querySelector('.sv-tooltip'); if(!t) return;
    t.setAttribute('aria-hidden', 'true'); t.hidden = true; if(t.showPopover) t.setAttribute('popover', 'manual');
    document.body.appendChild(t);
  }
  clearTimeout(SC_TIP);
  var hide = function(){ if(t.hidePopover && t.matches(':popover-open')) t.hidePopover(); t.hidden = true; };
  if(!btn){ hide(); return; }
  SC_TIP = setTimeout(function(){
    if(!btn.isConnected) return;
    var r = btn.getBoundingClientRect(), lbl = t.querySelector('span');
    if(lbl) lbl.textContent = btn.getAttribute('data-tt') || btn.getAttribute('data-tip') || btn.getAttribute('aria-label') || '';
    t.hidden = false; if(t.showPopover){ if(t.matches(':popover-open')) t.hidePopover(); t.showPopover(); }
    var menu = btn.closest('[role="menu"], .sv-menu, .pk-menu'), w = Math.min(240, t.offsetWidth || 240);
    if(menu && !btn.contains(menu)){   /* beside the menu, on the side with room, never over its items */
      var m = menu.getBoundingClientRect(), right = m.right + 8 + 240 <= innerWidth - 8;
      t.setAttribute('data-placement', right ? 'right' : 'left'); t.style.left = Math.round(right ? m.right + 8 : m.left - 8) + 'px'; t.style.top = Math.round(r.top + r.height / 2) + 'px'; t.style.translate = right ? '0 -50%' : '-100% -50%';
    } else if(btn.closest('.sidebar') && r.width < 100 && innerWidth > 767){
      t.setAttribute('data-placement', 'right'); t.style.left = Math.round(r.right + 4) + 'px'; t.style.top = Math.round(r.top + r.height / 2) + 'px'; t.style.translate = '0 -50%';
    } else {   /* under the control, centred, kept inside the window; above it near the foot of the window */
      var up = r.bottom + 8 + t.offsetHeight > innerHeight - 8, x = Math.max(8 + w / 2, Math.min(innerWidth - 8 - w / 2, r.left + r.width / 2));
      t.setAttribute('data-placement', up ? 'top' : 'bottom'); t.style.left = Math.round(x) + 'px'; t.style.top = Math.round(up ? r.top - 8 : r.bottom + 8) + 'px'; t.style.translate = up ? '-50% -100%' : '-50% 0';
    }
  }, 300);
}
(function(){
  var TIPS = '.sc-info, [data-tt], abbr[title], button[title], a[title], [role="menuitem"][title], .sv-tag[title], label[title]';
  var adopt = function(b){
    if(!b || !b.hasAttribute('title')) return b;
    var t = b.getAttribute('title'); b.removeAttribute('title');
    if(t){ b.setAttribute('data-tt', t); if(!b.getAttribute('aria-label') && !b.textContent.trim()) b.setAttribute('aria-label', t); }
    return t ? b : null;
  };
  var on = function(e){ var b = e.target.closest && e.target.closest(TIPS); if(b && b.getAttribute('aria-expanded') === 'true'){ scTip(null); return; } scTip(adopt(b) || null); };
  document.addEventListener('mouseover', on); document.addEventListener('focusin', function(e){ if(e.target.matches && e.target.matches(':focus-visible')) on(e); });
  document.addEventListener('mouseout', function(e){ if(e.target.closest && e.target.closest(TIPS) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(TIPS))) scTip(null); });
  document.addEventListener('focusout', function(e){ if(e.target.closest && e.target.closest(TIPS)) scTip(null); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') scTip(null); });
  document.addEventListener('click', function(e){ if(e.target.closest && !e.target.closest('.sc-info')) scTip(null); }, true);
  document.addEventListener('click', function(e){ var i = e.target.closest && e.target.closest('.sc-info'); if(i) scTip(i); });   /* a tap shows it on a phone */
  /* every design-system close cross says what it does */
  new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType !== 1) return; [].slice.call((n.parentNode || n).querySelectorAll('button:not([title]):not([data-tt])')).forEach(function(b){
    var l = b.getAttribute('aria-label');
    if(b.matches('.sv-table-group-row__toggle')) b.title = (b.getAttribute('aria-expanded') === 'false' ? 'Show' : 'Hide') + ' this section';
    else if(l && !b.textContent.trim() && !b.matches('.sc-info')) b.title = l; }); }); }); }).observe(document.documentElement, {childList:true, subtree:true});
})();

/* ---------- message after an action: the design system's Snack ---------- */
var PK_SNACK = 0;
function toast(msg, kind){
  var h = document.getElementById('pk-snack'); if(!h){ h = document.createElement('div'); h.id = 'pk-snack'; if(h.showPopover) h.setAttribute('popover', 'manual'); document.body.appendChild(h); }
  h.innerHTML = SC.html('Snack', {variant:kind || 'success', layout:'single-line'}, String(msg));
  if(h.showPopover){ if(h.matches(':popover-open')) h.hidePopover(); h.showPopover(); } else h.hidden = false;
  clearTimeout(PK_SNACK); PK_SNACK = setTimeout(function(){ if(h.hidePopover && h.matches(':popover-open')) h.hidePopover(); else h.hidden = true; }, 4200);
}

/* ---------- light and dark: the same choice as the doctor's portal (sc-theme) ---------- */
function pkTheme(t){
  document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  var s = document.getElementById('pk-theme'); if(s) s.innerHTML = scIconBtn({icon:t === 'dark' ? 'light-mode' : 'dark-mode', title:t === 'dark' ? 'Switch to light' : 'Switch to dark', js:'pkThemeToggle()', size:'large'});
}
function pkThemeToggle(){ var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('sc-theme', t); } catch(e){} pkTheme(t); }
(function(){ var t = null; try { t = localStorage.getItem('sc-theme'); } catch(e){} document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light'); })();

/* ---------- drawers and the small dialog: native <dialog>, so Escape, focus and the page behind are the browser's ---------- */
function pkDialogHost(id){ var h = document.getElementById(id + '-host'); if(!h){ h = document.createElement('div'); h.id = id + '-host'; document.body.appendChild(h); } return h; }
/* o: {id, title, description, body, foot:[{label, js, title, icon}] (last = the one commit), focus} */
function pkDrawer(o){
  var id = o.id || 'pk-drawer', host = pkDialogHost(id), F = o.foot || [], n = F.length, slots = ['primaryAction', 'secondaryAction', 'tertiaryAction'], p = {id:id, title:o.title, className:'pk-drw' + (n ? '' : ' nofoot')};
  if(o.description) p.description = o.description;
  if(n === 1 && F[0].quiet) slots = slots.slice(1);   /* a lone Cancel or Open is never the filled button */
  F.slice().reverse().forEach(function(a, i){ p[slots[i]] = {label:a.label}; if(a.icon) p[slots[i]].startIcon = scIc(a.icon); });
  var html = SC.html('Drawer', p, SC.raw(o.body)), d = document.getElementById(id), open = d && d.open;
  if(open){ var t = document.createElement('template'); t.innerHTML = html; d.className = t.content.querySelector('dialog').className; d.innerHTML = t.content.querySelector('dialog').innerHTML; }
  else { host.innerHTML = html; d = document.getElementById(id); d.setAttribute('aria-labelledby', (d.querySelector('h2') || {}).id || ''); }
  var foot = d.querySelector('.sv-drawer-bottom-actions'), B = foot ? [].slice.call(foot.querySelectorAll('button')) : [];
  B.forEach(function(b, i){ var a = F[i]; if(!a) return; b.title = a.title || a.label; b.setAttribute('onclick', a.js); if(a.id) b.id = a.id; });
  var x = d.querySelector('button[aria-label="Close"]'); if(x){ x.title = 'Close'; x.setAttribute('onclick', 'pkClose(\'' + id + '\')'); }
  if(!open){ d.addEventListener('mousedown', function(e){ if(e.target === d) d.close(); }); d.addEventListener('close', function(){ if(o.onClose) o.onClose(); }); d.showModal(); }
  var f = o.focus && d.querySelector(o.focus); if(f) f.focus({preventScroll:true});
  scTip(null);   /* the drawer moving focus in is not the person asking what a button does */
  return d;
}
function pkClose(id){ var d = document.getElementById(id || 'pk-drawer'); if(d && d.open) d.close(); }
function pkConfirm(title, text, label, fn, keep){
  var host = pkDialogHost('pk-dialog'); host.innerHTML = SC.html('Dialog', {id:'pk-dialog', title:title, primaryAction:{label:label}, secondaryAction:{label:keep || 'Cancel'}}, text);
  var d = document.getElementById('pk-dialog'), B = [].slice.call(d.querySelectorAll('footer button'));
  B[0].title = 'Close without doing anything'; B[1].title = label;
  B[0].onclick = function(){ d.close(); }; B[1].onclick = function(){ d.close(); fn(); };
  d.querySelector('button[aria-label="Close"]').onclick = function(){ d.close(); };
  d.addEventListener('mousedown', function(e){ if(e.target === d) d.close(); });
  d.showModal(); B[1].focus(); scTip(null);
}
function pkSec(title, html, info){ return SC.html('DrawerSection', title ? {title:info ? SC.raw(scEsc(title) + scInfoHtml(info)) : title} : {}, SC.raw(html)); }
function pkDl(rows){ return '<dl class="pk-dl">' + rows.filter(Boolean).map(function(r){ return '<dt>' + scEsc(r[0]) + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>'; }
function pkInput(p){ var v = p.value; p = Object.assign({}, p); delete p.value; var h = SC.html('Input', p); return v == null || v === '' ? h : h.replace('<input ', '<input value="' + scEsc(v) + '" '); }
function pkArea(p){ var v = p.value; p = Object.assign({}, p); delete p.value; var h = SC.html('ParagraphInput', p); return v ? h.replace('></textarea>', '>' + scEsc(v) + '</textarea>') : h; }
function pkRadios(name, label, opts, cur){ return SC.html.apply(SC, ['RadioGroup', {label:label, name:name, defaultValue:cur}].concat(opts.map(function(o){ return ['Radio', {value:o[0], label:o[1]}]; }))); }
function pkRadioVal(name){ var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }
/* a field's error, in the design system's own error line; clears as soon as the person types */
function pkErr(id, msg){
  var i = document.getElementById(id), f = i && i.closest('.sv-field'); if(!f) return; var old = f.querySelector('.sv-field__error'); if(old) old.remove();
  if(!msg){ f.removeAttribute('data-error'); i.removeAttribute('aria-invalid'); return; }
  var t = document.createElement('template'); t.innerHTML = SC.html('Input', {label:'x', id:id + '-e', error:msg}); var e = t.content.querySelector('.sv-field__error');
  if(e){ e.id = id + '-error'; e.setAttribute('role', 'alert'); f.appendChild(e); i.setAttribute('aria-describedby', e.id); } f.setAttribute('data-error', 'true'); i.setAttribute('aria-invalid', 'true'); i.focus();
  i.addEventListener('input', function(){ pkErr(id, ''); }, {once:true});
}

/* ---------- tables, tabs, filters ---------- */
function ptCell(name, secondary){ var p = {type:'icon-text', icon:['AvatarCircle', {size:'medium', name:name, decorative:true}], strong:true, label:name}; if(secondary) p.secondary = secondary; return ['TableCellContent', p]; }
function pkCell(html){ return ['TableCellContent', {}, SC.raw(html)]; }
function pkText(label, secondary, strong){ var p = {label:label, wrap:true}; if(strong) p.strong = true; if(secondary) p.secondary = secondary; return ['TableCellContent', p]; }
function pkTags(html){ return ['TableCellContent', {type:'tags'}, SC.raw(html)]; }
function pkActs(o){ return ['TableCellContent', {type:'actions'}, SC.raw(scRowActs(o))]; }
/* a row of two short lines that never break inside: a date and its time, a range and its end */
function pkTwo(a, b){ return '<span class="pk-two"><span>' + a + '</span>' + (b ? '<span>' + b + '</span>' : '') + '</span>'; }
var PK_SHUT = {};
/* cols: [[heading, width]], groups: [{label, count, rows:[[cell, …]]}] or rows without groups; o.pin keeps the header under the top bar */
function pkTable(label, cols, groups, o){
  o = o || {};
  var head = ['TableHeader', {}, ['TableHeaderRow', {}].concat(cols.map(function(c){ var p = c[0] ? {} : {type:'empty', 'aria-label':'Actions'}; if(c[1]) p.style = {width:c[1]}; return ['TableHead', p, c[0] || '']; }))];
  var body = groups.filter(function(g){ return g.rows.length; }).map(function(g){
    var k = label + '|' + g.label, shut = !!PK_SHUT[k], h = g.label ? SC.html('TableGroupRow', {colSpan:cols.length, label:g.info ? SC.raw(scEsc(g.label)) : g.label, count:g.n == null ? g.rows.length : g.n || undefined, expanded:o.toggle === false ? undefined : !shut, 'data-pkg':k}) : '';
    if(g.info) h = h.replace(/(<span[^>]*tabular-nums[^>]*>\d+<\/span>)/, '$1' + scInfoHtml(g.info));
    return h + g.rows.map(function(r){ return SC.html.apply(SC, ['TableRow', {hidden:shut || undefined}].concat(r.map(function(c){ return ['TableCell', {}, c]; }))); }).join(''); }).join('');
  return '<div class="pk-tw"' + (o.pin ? ' data-pin' : '') + '>' + SC.html('Table', {'aria-label':label, layout:'fixed'}, head, ['TableBody', {}, SC.raw(body)]) + '</div>';
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('.sv-table-group-row__toggle'); if(!b) return;
  var tr = b.closest('tr'), open = tr.getAttribute('data-expanded') === 'false' || b.getAttribute('aria-expanded') === 'false', k = tr.getAttribute('data-pkg');
  if(k) PK_SHUT[k] = !open;
  tr.setAttribute('data-expanded', String(open)); b.setAttribute('aria-expanded', String(open)); b.removeAttribute('data-tt'); b.title = (open ? 'Hide' : 'Show') + ' this section';
  for(var n = tr.nextElementSibling; n && !n.classList.contains('sv-table-group-row'); n = n.nextElementSibling) n.hidden = !open;
});
function pkEmpty(title, description, icon){ return '<div class="pk-empty">' + SC.html('Empty', {icon:icon || 'check-circle', title:title, description:description || undefined, headingLevel:2}) + '</div>'; }
/* tabs: [{v, label, n, icon}], cur, fn = the name of the global function that takes the value */
function pkTabs(label, tabs, cur, fn){
  return SC.html('Tabs', {defaultValue:cur, size:'medium'}, ['TabList', {'aria-label':label}].concat(tabs.map(function(t){ return ['Tab', {value:t.v, startIcon:t.icon, 'data-pkt':t.v, 'data-pkf':fn}, t.label + (t.n == null ? '' : ' ' + t.n)]; })));
}
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[role=tab][data-pkt]'); if(t) pkTabGo(t); });
document.addEventListener('keydown', function(e){
  var t = e.target.closest && e.target.closest('[role=tab][data-pkt]'); if(!t || !/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return;
  var L = [].slice.call(t.closest('[role=tablist]').querySelectorAll('[role=tab]')), i = L.indexOf(t), n = L.length;
  i = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n; e.preventDefault(); pkTabGo(L[i]);
});
function pkTabGo(t){ var v = t.getAttribute('data-pkt'), f = t.getAttribute('data-pkf'); window[f](v); var nb = document.querySelector('[data-pkf="' + f + '"][data-pkt="' + v + '"]'); if(nb) nb.focus({preventScroll:true}); }
/* a filter: shows only its value; the name is on hover and for screen readers. items: [{v, l, n}] */
var PK_FL = '';
function pkFilter(key, name, items, cur, fn){
  var on = items.filter(function(x){ return x.v === cur; })[0] || items[0], open = PK_FL === key;
  var h = SC.html('Filter', {size:'medium'}, ['FilterButton', {selection:on.l + (on.n == null ? '' : ' · ' + on.n), title:name, 'aria-haspopup':'menu', 'aria-expanded':String(open)}]);
  h = h.replace(/<span class="text-body-2 whitespace-nowrap"><\/span>/g, '').replace(/aria-label="undefined: /g, 'aria-label="' + name + ': ');
  return '<span class="pk-fl" data-pkfl="' + key + '" data-fn="' + fn + '">' + h + '<div class="pk-menu"' + (open ? '' : ' hidden') + '>' + SC.html('MenuList', {'aria-label':name}, SC.raw(items.map(function(it){
    return SC.html('MenuItem', it.v === on.v ? {startIcon:'check'} : {}, it.l).replace('role="menuitem"', 'role="menuitem" data-pkv="' + scEsc(it.v) + '"' + (it.v === on.v ? ' aria-checked="true"' : '')).replace(/(class="sv-menu-item__label">[^<]*<\/span>)/, '$1' + (it.n == null ? '' : '<span class="cnt">' + it.n + '</span>')); }).join(''))) + '</div></span>';
}
function pkFlShow(key){ PK_FL = key; document.querySelectorAll('.pk-fl').forEach(function(f){ var on = f.getAttribute('data-pkfl') === key; f.querySelector('.pk-menu').hidden = !on; var b = f.querySelector('.sv-filter-button'); (b.matches('button') ? b : b.querySelector('button') || b).setAttribute('aria-expanded', String(on)); }); }
document.addEventListener('click', function(e){
  if(!e.target.closest) return;
  var it = e.target.closest('[data-pkv]'); if(it){ var f = it.closest('.pk-fl'), k = f.getAttribute('data-pkfl'); PK_FL = ''; window[f.getAttribute('data-fn')](it.getAttribute('data-pkv')); var b = document.querySelector('[data-pkfl="' + k + '"] button'); if(b) b.focus({preventScroll:true}); return; }
  var fl = e.target.closest('.pk-fl'); if(fl && !e.target.closest('.pk-menu')){ var key = fl.getAttribute('data-pkfl'); pkFlShow(PK_FL === key ? '' : key); if(PK_FL){ var i = fl.querySelector('[data-pkv]'); if(i) i.focus({preventScroll:true}); } return; }
  if(PK_FL && !e.target.closest('.pk-menu')) pkFlShow('');
});
/* arrow keys inside any menu (filters and the account menu); Escape closes it */
document.addEventListener('keydown', function(e){
  var m = e.target.closest && e.target.closest('.pk-menu, .pk-pop, #sc-pop'); if(!m) return;
  var L = [].slice.call(m.querySelectorAll('[role=menuitem]:not([aria-disabled="true"]), #sc-pop > button')).filter(function(x){ return x.getClientRects().length; }), i = L.indexOf(document.activeElement);
  if(/^Arrow(Down|Up)$/.test(e.key)){ e.preventDefault(); if(L.length) L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus(); }
  else if(e.key === 'Home' || e.key === 'End'){ e.preventDefault(); if(L.length) L[e.key === 'Home' ? 0 : L.length - 1].focus(); }
  else if((e.key === 'Enter' || e.key === ' ') && document.activeElement.matches('[role=menuitem]:not(button)')){ e.preventDefault(); document.activeElement.click(); }
  else if(e.key === 'Escape'){ if(m.matches('.pk-menu')){ var b = m.parentNode.querySelector('button'); pkFlShow(''); if(b) b.focus(); } }
});

/* ---------- menus that hang from the top bar: the account menu, the bell ---------- */
/* an item of a menu: a button (js) or a link (href) in the design system's MenuItem */
function pkMenuItem(o){
  var t = document.createElement('template'); t.innerHTML = SC.html('MenuItem', o.icon ? {startIcon:scIc(o.icon)} : {}, o.label);
  var it = t.content.querySelector('[role=menuitem]');
  if(o.href){ var a = document.createElement('a'); [].slice.call(it.attributes).forEach(function(x){ a.setAttribute(x.name, x.value); }); a.innerHTML = it.innerHTML; a.href = o.href; it.replaceWith(a); it = a; }
  if(o.js) it.setAttribute('onclick', o.js);
  if(o.current){ it.setAttribute('aria-current', 'page'); it.setAttribute('aria-disabled', 'true'); }
  if(!o.icon && o.indent) it.classList.add('pk-nostart');
  if(o.title) it.setAttribute('title', o.title);
  return t.innerHTML;
}
function pkPop(id, on, focus){
  var p = document.getElementById(id), b = document.querySelector('[aria-controls="' + id + '"]'); if(!p) return;
  if(on == null) on = p.hidden;
  document.querySelectorAll('.pk-pop').forEach(function(x){ if(x !== p || !on){ x.hidden = true; var y = document.querySelector('[aria-controls="' + x.id + '"]'); if(y) y.setAttribute('aria-expanded', 'false'); } });
  p.hidden = !on; if(b) b.setAttribute('aria-expanded', String(!!on));
  if(on){ scTip(null); var f = p.querySelector('[role=menuitem], button'); if(f && focus !== false) f.focus({preventScroll:true}); }
}
document.addEventListener('click', function(e){ if(e.target.closest && !e.target.closest('.pk-pop, [aria-controls]')) document.querySelectorAll('.pk-pop:not([hidden])').forEach(function(p){ pkPop(p.id, false); }); });
document.addEventListener('keydown', function(e){
  var open = document.querySelector('.pk-pop:not([hidden])');
  if(open && e.key === 'Escape'){ var b = document.querySelector('[aria-controls="' + open.id + '"]'); pkPop(open.id, false); if(b) b.focus(); }
  else if(open && e.key === 'Tab') pkPop(open.id, false);
  else if(!open && /^Arrow(Down|Up)$/.test(e.key) && document.activeElement && document.activeElement.matches('[aria-controls][aria-haspopup="menu"]')){ e.preventDefault(); pkPop(document.activeElement.getAttribute('aria-controls'), true); }
});
/* the four portals, the same list and order in each */
function pkSwitch(cur){
  return '<p class="pk-k" id="pk-sw">Switch portal</p><div role="group" aria-labelledby="pk-sw">' + [['Doctor', 'physician.html'], ['MOA', 'simplecare-moa-portal.html'], ['Billing', 'simplecare-billing-portal.html'], ['Patient', 'simplecare-patient-portal-v2.html']].map(function(x){
    return x[0] === cur ? pkMenuItem({label:x[0], icon:'check', current:true}) : pkMenuItem({label:x[0], href:x[1], indent:true, title:'Go to the ' + x[0].replace('Doctor', 'doctor').replace('Billing', 'billing').replace('Patient', 'patient') + ' portal'}); }).join('') + '</div>';
}
/* the logo takes you home (Ani, 1 Dec) */
function pkLogo(id, label, js, h){ $(id).innerHTML = '<button type="button" class="pk-logo" title="Go to ' + label + '" aria-label="SimpleCare, go to ' + label + '" onclick="' + scEsc(js) + '">' + SC.html('Logo', {variant:'mark', lockup:'mark', height:h || 44}) + '</button>'; }
/* the rail: [{k, label, icon, js, title}] */
function pkNavBtn(x, cur){
  return '<button type="button" class="nav-btn' + (x.k === cur ? ' active' : '') + '" data-screen="' + x.k + '" title="' + scEsc(x.title) + '" onclick="' + scEsc(x.js) + '"' + (x.k === cur ? ' aria-current="page"' : '') + (x.hidden ? ' hidden' : '') + '><span class="nav-icon">' + pkIcon(x.icon, 22) + '<span class="nav-flag" id="flag-' + x.k + '"></span></span><span class="nav-label">' + x.label + '</span></button>';
}
function pkFlag(k, n, quiet){ var f = document.getElementById('flag-' + k); if(!f) return; f.innerHTML = n ? SC.html('BadgeCount', {count:n}) : ''; f.classList.toggle('mut', !!quiet); }
