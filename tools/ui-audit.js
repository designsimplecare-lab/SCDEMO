/* SimpleCare portal UI audit (Ani's standing rules). Paste or inject into physician.html, then: await scAuditAll()
   Returns {screen: [issues]}. Each issue: rule, what, where. Rules come from the design memory:
   text ≥ 14px · no uppercase · tabs have icons · controls show only their value · every button has a hover title ·
   cards white on grey, no outline · no sharp corners · stacked lines share one left edge · time ranges on two lines ·
   explanations in (i), not intro paragraphs · no sideways scroll. */
(function(){
  var vis = function(e){ if(!e || !e.getBoundingClientRect) return false; var b = e.getBoundingClientRect(); if(b.width < 1 || b.height < 1) return false;
    for(var n = e; n && n !== document.body; n = n.parentElement){ var cs = getComputedStyle(n); if(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; } return true; };
  var path = function(e){ var p = []; for(var n = e; n && n !== document.body && p.length < 4; n = n.parentElement){ p.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : '')); } return p.join(' > '); };
  var txt = function(e){ return (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70); };
  window.scAudit = function(root){
    var out = [], add = function(rule, e, what){ out.push({rule:rule, what:what || txt(e), where:path(e)}); };
    var all = [].slice.call(root.querySelectorAll('*')).filter(vis);
    all.forEach(function(e){
      var cs = getComputedStyle(e), own = [].slice.call(e.childNodes).some(function(c){ return c.nodeType === 3 && c.textContent.trim().length > 1; });
      if(own){
        if(parseFloat(cs.fontSize) < 14 && !e.closest('svg,abbr')) add('text under 14px', e, cs.fontSize + ' · ' + txt(e));
        if(cs.textTransform === 'uppercase') add('uppercase', e);
        var t = [].slice.call(e.childNodes).filter(function(c){ return c.nodeType === 3; }).map(function(c){ return c.textContent; }).join('');
        if(/\b\d{1,2}:\d{2}( ?[AP]M)?\s*(to|–|-)\s*\d{1,2}:\d{2}/.test(t) && e.getBoundingClientRect().height > parseFloat(cs.lineHeight || 20) * 1.5) add('time range breaks across lines', e);
      }
      if(e.getAttribute('role') === 'tab' && !e.querySelector('svg')) add('tab without icon', e);
      if(e.matches('.sv-filter-button__main') && e.querySelector('.text-body-2') && e.querySelector('.text-body-2').textContent.trim()) add('label noise on a control', e);
      if(e.tagName === 'BUTTON' && !e.title && !e.closest('[role=tablist],.sv-menu,.ri-menu,dialog .sv-drawer__header') && txt(e).length < 40) add('button without hover title', e);
      var b = e.getBoundingClientRect();
      if(b.width > 240 && b.height > 60 && !/^(TABLE|TBODY|THEAD|TR|TD|TH|BUTTON|INPUT|TEXTAREA|SELECT)$/.test(e.tagName)){
        var bg = cs.backgroundColor, pbg = e.parentElement ? getComputedStyle(e.parentElement).backgroundColor : '';
        var card = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== pbg;
        var bordered = ['Top', 'Right', 'Bottom', 'Left'].every(function(s){ return parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && !/rgba\(\d+, \d+, \d+, 0\)/.test(cs['border' + s + 'Color']); });
        if(card && bordered) add('outlined card', e, txt(e).slice(0, 40));
        if(card && parseFloat(cs.borderTopLeftRadius) === 0 && !e.closest('.topbar,.sidebar,nav,dialog,#sidebar') && e.parentElement && e.parentElement.tagName !== 'BODY') add('sharp corners', e, txt(e).slice(0, 40));
      }
      if(e.matches('h1 + p, .sub, .ia-note, .sched-note, .pc-intro') && txt(e).length > 30) add('explanation as a paragraph (use (i))', e);
    });
    [].slice.call(root.querySelectorAll('td')).filter(vis).forEach(function(td){
      var box = td.firstElementChild; if(!box) return;
      var kids = [].slice.call(box.children).filter(function(k){ return vis(k) && getComputedStyle(k).position !== 'absolute' && getComputedStyle(k).display !== 'inline' && getComputedStyle(k).display !== 'inline-flex' && !k.matches('.ri-hv,.sv-tag,.sv-button,button'); });
      if(kids.length < 2) return;
      var L = kids.map(function(k){ return Math.round(k.getBoundingClientRect().left + parseFloat(getComputedStyle(k).paddingLeft)); });
      var tops = kids.map(function(k){ return Math.round(k.getBoundingClientRect().top); });
      if(new Set(tops).size < tops.length) return;   /* side by side, not stacked */
      if(Math.max.apply(null, L) - Math.min.apply(null, L) > 1) add('stacked lines not aligned', td, L.join('/') + ' · ' + txt(td).slice(0, 40));
    });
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
    }
    return res;
  };
})();
