/* ==========================================================================
   Planning essais moteurs Vinci / Vulcain — widget Confluence (v2)
   - Onglet « Planning » : visualisation
   - Onglet « Saisie »   : un tableau par moteur, rempli directement dans le widget
   Données enregistrées en pièce jointe JSON de la page (planning-moteurs-data.json),
   donc partagées par tous les lecteurs de la page.
   À mettre en pièce jointe de la page ; chargé par planning-moteurs.html.
   ========================================================================== */
(function () {
  'use strict';

  /* =====================  MM_CONFIG — tout se personnalise ici  ===================== */
  var MM_CONFIG = {
    title: 'Planning essais moteurs',
    subtitle: 'Dates de résultats des tests moteurs Vinci & Vulcain par lanceur',
    locale: 'fr',                       // 'fr' | 'en'
    defaultTab: 'planning',             // 'planning' | 'saisie'

    storage: {
      fileName: 'planning-moteurs-data.json',  // pièce jointe créée automatiquement au 1er enregistrement
      pageId: null                              // null = page courante (ou attribut data-data-page du HTML)
    },

    // Plage de mois affichée. null = automatique à partir des données (+ marges)
    range: { start: null, end: null,    // format 'MM/YYYY', ex. '01/2026'
             padBefore: 1, padAfter: 1, includeToday: true },

    layout: {
      launcherColWidth: 96,
      monthMinWidth: 62,                // en dessous → scroll horizontal
      rowHeight: 68,
      bandHeight: 24,
      markerSize: 22
    },

    // Un tableau de saisie est généré par moteur listé ici (ajouter P120C = ajouter une entrée).
    // shape : 'star' | 'diamond' | 'circle' | 'triangle' | 'hexagon' | 'square'
    engines: {
      vinci:   { label: 'Vinci',   color: '#00B4D8', shape: 'star',    labelPos: 'top',
                 match: /vinci/i,   motorMatch: /^\s*VM/i,     motorPlaceholder: 'VM021' },
      vulcain: { label: 'Vulcain', color: '#03045E', shape: 'diamond', labelPos: 'bottom',
                 match: /vulcain/i, motorMatch: /^\s*M\s*\d/i, motorPlaceholder: 'M613' }
    },

    colors: {
      ink: '#03045E', accent: '#0077B6', band: '#CAF0F8', bandDone: '#90E0EF',
      grid: '#E4EEF3', gridStrong: '#B7D3E0', muted: '#5B6B7F',
      today: '#E63946', tbc: '#F4A261', ok: '#2A9D5C', bg: '#FFFFFF', currentMonth: '#F3FBFD'
    },

    band: { show: true, showProgress: true },
    // Barres lanceurs : dates de début / fin saisies dans l'onglet Saisie.
    // Champ vide = automatique (du 1er au dernier essai du lanceur).
    bars: { enabled: true },
    labels: { showMotor: true, showDate: false, showTbcTag: true },
    showToday: true,
    today: null,                        // forcer 'dd/mm/yyyy' (tests), sinon date du jour
    animation: { enabled: true, stagger: 45 },
    launcherRegex: /(?:\bL\s*-?\s*|^\s*)(\d{4})\b/i,   // « L6012 », « Vinci L6012 » ou « 6012 »

    // Démo : affichée tant qu'aucune donnée n'a été enregistrée
    demo: {
      vinci: [
        ['L6012', 'VM021', '15/01/2026'], ['L6013', 'VM022', '20/02/2026'], ['L6014', 'VM023', '27/03/2026'],
        ['L6015', 'VM024', '12/05/2026'], ['L6016', 'VM025', '18/06/2026'], ['L6017', 'VM026', '23/07/2026'],
        ['L6018', 'VM027', '10/09/2026'], ['L6019', 'VM028', '16/10/2026'], ['L6020', 'VM029', '27/11/2026'],
        ['L6021', 'VM030', '08/01/2027', 1], ['L6022', 'VM031', '19/02/2027', 1], ['L6023', 'VM032', '02/04/2027', 1]
      ],
      vulcain: [
        ['L6012', 'M613', '03/03/2026'], ['L6013', 'M614', '14/04/2026'], ['L6014', 'M615', '22/05/2026'],
        ['L6015', 'M616', '30/06/2026'], ['L6016', 'M617', '04/08/2026'], ['L6017', 'M618', '17/09/2026'],
        ['L6018', 'M619', '29/10/2026'], ['L6019', 'M620', '11/12/2026'], ['L6020', 'M621', '22/01/2027', 1],
        ['L6021', 'M622', '05/03/2027', 1], ['L6022', 'M623', '16/04/2027', 1], ['L6023', 'M624', '28/05/2027', 1]
      ],
      bars: [   // [Lanceur, Début, Fin, TBC]
        ['L6019', '01/09/2026', '15/01/2027'],
        ['L6020', '15/10/2026', '28/02/2027'],
        ['L6022', '05/01/2027', '31/05/2027', 1]
      ]
    }
  };
  /* ================================================================================ */

  var TXT = {
    fr: {
      months: ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'],
      tabPlanning: 'Planning', tabEdit: 'Saisie',
      launcher: 'Lanceur', today: "Aujourd'hui", done: 'Réalisé', tbc: 'TBC', results: 'Résultats',
      inDays: 'dans {n} j', agoDays: 'il y a {n} j', isToday: "aujourd'hui",
      launchers: 'lanceurs', tests: 'essais',
      loading: 'Chargement des données…',
      demo: "Aucune donnée enregistrée pour l'instant — données de démonstration. Renseigne les essais dans l'onglet Saisie.",
      preview: 'Aperçu : modifications non enregistrées (onglet Saisie).',
      colLauncher: 'Lanceur', colMotor: 'N° moteur', colDate: 'Date résultats',
      addRow: 'Ajouter une ligne', save: 'Enregistrer', cancel: 'Annuler les modifications',
      saving: 'Enregistrement…', saved: 'Enregistré', lastSaved: 'Dernier enregistrement : {d}{u}',
      neverSaved: 'Jamais enregistré — la pièce jointe sera créée au premier enregistrement.',
      dirty: 'Modifications non enregistrées', invalid: '{n} ligne(s) incomplète(s) en rouge : lanceur L6xxx et dates jj/mm/aaaa valides (fin ≥ début) obligatoires.',
      hint: 'Astuce : colle directement des lignes copiées depuis Excel — essais : Lanceur (ou Milestone) · N° moteur · Date, les lignes Vinci / Vulcain sont réparties automatiquement ; barres : Lanceur · Début · Fin. « (TBC) » est détecté.',
      barsTitle: 'Barres lanceurs', barsNote: 'Optionnel — un champ vide = automatique (du 1er au dernier essai du lanceur).',
      colStart: 'Début', colEnd: 'Fin', barsWord: 'barres', bar: 'Barre', barTbc: 'Barre TBC',
      auto: 'auto', duration: 'Durée', start: 'Début', end: 'Fin',
      conflict: "Quelqu'un a enregistré le planning depuis que tu l'as ouvert ({d}). Écraser ses modifications ?",
      localMode: 'Mode local (hors Confluence) : données enregistrées dans ce navigateur uniquement.',
      by: ' par '
    },
    en: {
      months: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
      tabPlanning: 'Planning', tabEdit: 'Data entry',
      launcher: 'Launcher', today: 'Today', done: 'Done', tbc: 'TBC', results: 'Results',
      inDays: 'in {n} d', agoDays: '{n} d ago', isToday: 'today',
      launchers: 'launchers', tests: 'tests',
      loading: 'Loading data…',
      demo: 'No data saved yet — showing demo data. Fill in the tests in the Data entry tab.',
      preview: 'Preview: unsaved changes (Data entry tab).',
      colLauncher: 'Launcher', colMotor: 'Motor no.', colDate: 'Results date',
      addRow: 'Add a row', save: 'Save', cancel: 'Discard changes',
      saving: 'Saving…', saved: 'Saved', lastSaved: 'Last saved: {d}{u}',
      neverSaved: 'Never saved — the attachment will be created on first save.',
      dirty: 'Unsaved changes', invalid: '{n} incomplete row(s) in red: launcher L6xxx and valid dd/mm/yyyy dates (end ≥ start) required.',
      hint: 'Tip: paste rows copied from Excel — tests: Launcher (or Milestone) · Motor no. · Date, Vinci / Vulcain rows are dispatched automatically; bars: Launcher · Start · End. "(TBC)" is detected.',
      barsTitle: 'Launcher bars', barsNote: 'Optional — an empty field = automatic (first to last test of the launcher).',
      colStart: 'Start', colEnd: 'End', barsWord: 'bars', bar: 'Bar', barTbc: 'Bar TBC',
      auto: 'auto', duration: 'Duration', start: 'Start', end: 'End',
      conflict: 'Someone saved the planning since you opened it ({d}). Overwrite their changes?',
      localMode: 'Local mode (outside Confluence): data saved in this browser only.',
      by: ' by '
    }
  };

  var SHAPES = {
    star: '<polygon points="12,1.8 14.9,8.4 22,9.1 16.6,13.9 18.2,21 12,17.3 5.8,21 7.4,13.9 2,9.1 9.1,8.4"/>',
    diamond: '<polygon points="12,1.5 22.5,12 12,22.5 1.5,12"/>',
    circle: '<circle cx="12" cy="12" r="9.5"/>',
    triangle: '<polygon points="12,2.5 22,20.5 2,20.5"/>',
    hexagon: '<polygon points="12,1.8 21,7 21,17 12,22.2 3,17 3,7"/>',
    square: '<rect x="3" y="3" width="18" height="18"/>'
  };

  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TBC_RE = /\(?\s*\b(TBC|TBD)\b\s*\)?|\?/ig;

  /* ---------------------------------- utils ---------------------------------- */
  function T() { return TXT[MM_CONFIG.locale] || TXT.fr; }
  function el(tag, cls, parent, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function fmtTime(iso) { var d = new Date(iso); return isNaN(d) ? '' : fmt(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function mIdx(d) { return d.getFullYear() * 12 + d.getMonth(); }
  function dim(y, m) { return new Date(y, m + 1, 0).getDate(); }
  function meta(n) { var e = document.querySelector('meta[name="ajs-' + n + '"]'); return e ? e.content : ''; }
  function parseDMY(s) {
    var m = String(s || '').match(/(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{2,4})/);
    if (!m) return null;
    var y = +m[3]; if (y < 100) y += 2000;
    var d = new Date(y, +m[2] - 1, +m[1]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  function normLauncher(s) { var m = String(s || '').match(MM_CONFIG.launcherRegex); return m ? 'L' + m[1] : null; }
  function today() {
    var d = MM_CONFIG.today ? parseDMY(MM_CONFIG.today) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function lnum(l) { return +(String(l).replace(/\D/g, '')) || 0; }

  /* ------------------------------- modèle ------------------------------- */
  // Une « section » = un tableau de saisie (un par moteur + les barres lanceurs)
  function sections() {
    var C = MM_CONFIG, t = T(), out = [];
    Object.keys(C.engines).forEach(function (k) {
      var E = C.engines[k];
      out.push({ key: k, engine: true, label: E.label, color: E.color, iconHtml: icon(k, false), unit: t.tests, cols: [
        { f: 'launcher', type: 'launcher', label: t.colLauncher, ph: 'L6012', w: 28 },
        { f: 'motor', type: 'upper', label: t.colMotor, ph: E.motorPlaceholder || '', w: 26 },
        { f: 'date', type: 'date', label: t.colDate, ph: 'jj/mm/aaaa', w: 30 },
        { f: 'tbc', type: 'check', label: 'TBC', w: 9 }] });
    });
    if (C.bars.enabled) {
      out.push({ key: 'bars', engine: false, label: t.barsTitle, note: t.barsNote, color: C.colors.accent, unit: t.barsWord,
        iconHtml: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="7" width="22" height="10" fill="' + C.colors.band + '"/><rect x="1" y="7" width="11" height="10" fill="' + C.colors.bandDone + '"/></svg>',
        cols: [
          { f: 'launcher', type: 'launcher', label: t.colLauncher, ph: 'L6012', w: 28 },
          { f: 'start', type: 'date', label: t.colStart, ph: 'jj/mm/aaaa', w: 28 },
          { f: 'end', type: 'date', label: t.colEnd, ph: 'jj/mm/aaaa', w: 28 },
          { f: 'tbc', type: 'check', label: 'TBC', w: 9 }] });
    }
    return out;
  }
  function secByKey(k) { return sections().filter(function (s) { return s.key === k; })[0]; }
  function emptyRow(sec) { var r = {}; sec.cols.forEach(function (c) { r[c.f] = c.type === 'check' ? false : ''; }); return r; }
  function isEmpty(r) { return Object.keys(r).every(function (k) { return k === 'tbc' || !String(r[k] == null ? '' : r[k]).trim(); }); }
  function val(r, f) { return String(r[f] == null ? '' : r[f]).trim(); }
  function rowErrors(sec, r) {
    if (isEmpty(r)) return null;
    var e = {};
    if (!normLauncher(r.launcher)) e.launcher = 1;
    if (sec.engine) {
      if (!parseDMY(r.date)) e.date = 1;
    } else {
      var s = val(r, 'start'), en = val(r, 'end'), ds = s ? parseDMY(s) : null, de = en ? parseDMY(en) : null;
      if (s && !ds) e.start = 1;
      if (en && !de) e.end = 1;
      if (!s && !en) { e.start = 1; e.end = 1; }
      if (ds && de && de < ds) e.end = 1;
    }
    return Object.keys(e).length ? e : null;
  }
  function demoData() {
    var o = { demo: true };
    Object.keys(MM_CONFIG.engines).forEach(function (k) {
      o[k] = (MM_CONFIG.demo[k] || []).map(function (r) { return { launcher: r[0], motor: r[1], date: r[2], tbc: !!r[3] }; });
    });
    o.bars = (MM_CONFIG.demo.bars || []).map(function (r) { return { launcher: r[0], start: r[1] || '', end: r[2] || '', tbc: !!r[3] }; });
    return o;
  }
  function toItems(data) {
    var items = [];
    Object.keys(MM_CONFIG.engines).forEach(function (k) {
      var sec = secByKey(k);
      (data[k] || []).forEach(function (r) {
        if (isEmpty(r) || rowErrors(sec, r)) return;
        items.push({ engine: k, launcher: normLauncher(r.launcher), motor: val(r, 'motor') || '—', date: parseDMY(r.date), tbc: !!r.tbc });
      });
    });
    return items;
  }
  function toBars(data) {
    if (!MM_CONFIG.bars.enabled) return [];
    var sec = secByKey('bars');
    return (data.bars || []).filter(function (r) { return !isEmpty(r) && !rowErrors(sec, r); }).map(function (r) {
      return { launcher: normLauncher(r.launcher), start: val(r, 'start') ? parseDMY(r.start) : null, end: val(r, 'end') ? parseDMY(r.end) : null, tbc: !!r.tbc };
    });
  }
  function draftFrom(data) {
    var d = {};
    sections().forEach(function (sec) {
      d[sec.key] = data && !data.demo && data[sec.key] ? clone(data[sec.key]) : [];
      if (!d[sec.key].length) for (var i = 0; i < (sec.engine ? 3 : 2); i++) d[sec.key].push(emptyRow(sec));
    });
    return d;
  }

  /* ------------------------------- stockage ------------------------------- */
  function ctx() { return meta('context-path'); }
  function dataPage(root) { return root.getAttribute('data-data-page') || MM_CONFIG.storage.pageId || meta('page-id'); }
  function lsKey() { return 'mmp:' + MM_CONFIG.storage.fileName; }

  function loadSaved(root) {
    var pid = dataPage(root);
    if (!pid) {
      var raw = null;
      try { raw = localStorage.getItem(lsKey()); } catch (e) { /* stockage bloqué */ }
      return Promise.resolve({ data: raw ? JSON.parse(raw) : null, mode: 'local' });
    }
    var url = ctx() + '/download/attachments/' + pid + '/' + encodeURIComponent(MM_CONFIG.storage.fileName) + '?t=' + Date.now();
    return fetch(url, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) {
      if (r.status === 404) return { data: null, mode: 'confluence' };
      if (!r.ok) throw new Error('lecture des données : HTTP ' + r.status);
      return r.text().then(function (txt) {
        if (/^\s*</.test(txt)) return { data: null, mode: 'confluence' };   // page d'erreur HTML = pas encore de fichier
        try { return { data: JSON.parse(txt), mode: 'confluence' }; }
        catch (e) { throw new Error('fichier ' + MM_CONFIG.storage.fileName + ' illisible (JSON invalide)'); }
      });
    });
  }

  function saveData(root, obj) {
    var pid = dataPage(root), body = JSON.stringify(obj, null, 1), F = MM_CONFIG.storage.fileName;
    if (!pid) {
      try { localStorage.setItem(lsKey(), body); return Promise.resolve(); }
      catch (e) { return Promise.reject(new Error('stockage local indisponible')); }
    }
    var base = ctx() + '/rest/api/content/' + pid + '/child/attachment';
    function form() {
      var f = new FormData();
      f.append('file', new Blob([body], { type: 'application/json' }), F);
      f.append('minorEdit', 'true');
      f.append('comment', 'Planning essais moteurs — mise à jour');
      return f;
    }
    return fetch(base + '?filename=' + encodeURIComponent(F), { credentials: 'same-origin', headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('lecture des pièces jointes : HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        var att = j.results && j.results[0];
        return fetch(att ? base + '/' + att.id + '/data' : base,
          { method: 'POST', credentials: 'same-origin', headers: { 'X-Atlassian-Token': 'no-check' }, body: form() });
      })
      .then(function (r) {
        if (r.status === 403) throw new Error("pas les droits pour ajouter une pièce jointe sur cette page (403)");
        if (r.status === 413) throw new Error('fichier trop volumineux (413)');
        if (!r.ok) throw new Error('HTTP ' + r.status);
      });
  }

  /* ---------------------------------- CSS ---------------------------------- */
  function injectCSS() {
    if (document.getElementById('mmp-style')) return;
    var C = MM_CONFIG.colors, L = MM_CONFIG.layout;
    var css = [
      '.mmp-root{--ink:' + C.ink + ';--accent:' + C.accent + ';--band:' + C.band + ';--bandDone:' + C.bandDone + ';--grid:' + C.grid + ';--gridStrong:' + C.gridStrong + ';--muted:' + C.muted + ';--today:' + C.today + ';--tbc:' + C.tbc + ';--ok:' + C.ok + ';--bg:' + C.bg + ';--now:' + C.currentMonth + ';--bh:' + L.bandHeight + 'px;--ms:' + L.markerSize + 'px;',
      'position:relative;display:block;width:100%;background:var(--bg);color:var(--ink);font-family:"Segoe UI",Inter,-apple-system,BlinkMacSystemFont,Roboto,"Helvetica Neue",Arial,sans-serif;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;line-height:1.3;text-align:left}',
      '.mmp-root *{box-sizing:border-box;margin:0;padding:0}',
      '.mmp-loading{padding:18px 0;font-size:13px;color:var(--muted)}',
      /* en-tête + onglets */
      '.mmp-top{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px 28px;border-top:3px solid var(--ink);padding:14px 2px 0 0;border-bottom:1px solid var(--ink)}',
      '.mmp-title{font-size:20px;font-weight:700;letter-spacing:-.01em;color:var(--ink)}',
      '.mmp-sub{font-size:12.5px;color:var(--muted);margin:3px 0 12px}',
      '.mmp-tabs{display:flex;gap:24px}',
      '.mmp-tab{position:relative;font:inherit;font-size:13.5px;font-weight:650;color:var(--muted);background:none;border:0;padding:4px 0 10px;cursor:pointer;transition:color .2s}',
      '.mmp-tab:hover{color:var(--ink)}',
      '.mmp-tab::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:3px;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .5s cubic-bezier(.34,1.7,.64,1)}',
      '.mmp-tab.on{color:var(--ink)}',
      '.mmp-tab.on::after{transform:scaleX(1)}',
      '.mmp-tab i{display:none;position:absolute;top:3px;right:-9px;width:6px;height:6px;background:var(--tbc)}',
      '.mmp-tab.is-dirty i{display:block;animation:mmp-pop .6s linear both}',
      '.mmp-view{animation:mmp-view .45s cubic-bezier(.34,1.5,.64,1) both}',
      /* légende */
      '.mmp-legrow{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px 20px;padding:10px 2px 10px 0}',
      '.mmp-count{font-size:12px;color:var(--muted)}',
      '.mmp-count b{color:var(--ink);font-weight:700}',
      '.mmp-legend{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;font-size:12px;color:var(--muted)}',
      '.mmp-lg{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}',
      '.mmp-chip{display:inline-flex;align-items:center;gap:7px;font:inherit;font-size:12.5px;font-weight:600;color:var(--ink);background:none;border:0;border-bottom:2px solid var(--c);padding:3px 1px 4px;cursor:pointer;transition:opacity .2s}',
      '.mmp-chip b{font-weight:700;color:var(--c)}',
      '.mmp-chip svg{width:15px;height:15px;transition:transform .45s cubic-bezier(.34,1.9,.5,1)}',
      '.mmp-chip:hover svg{transform:scale(1.3) rotate(-12deg)}',
      '.mmp-chip.is-off{opacity:.35;border-bottom-style:dotted}',
      '.mmp-sep{width:1px;height:16px;background:var(--gridStrong)}',
      '.mmp-sw-band{width:26px;height:10px;background:linear-gradient(90deg,var(--bandDone) 50%,var(--band) 50%);border-radius:2px}',
      '.mmp-sw-today{width:0;height:14px;border-left:2px dashed var(--today)}',
      '.mmp-lg svg{width:14px;height:14px}',
      /* bandeaux */
      '.mmp-banner{margin:10px 0 0;padding:7px 12px;font-size:12.5px;border-left:3px solid var(--tbc);background:#FFF5EC;color:#8A4B14}',
      '.mmp-banner.err{border-left-color:var(--today);background:#FDEEEF;color:#9B1C26}',
      '.mmp-banner.info{border-left-color:var(--accent);background:var(--now);color:var(--accent)}',
      /* grille planning */
      '.mmp-grid{display:flex;position:relative;border-top:1px solid var(--ink);border-bottom:1px solid var(--ink)}',
      '.mmp-left{flex:0 0 auto;position:relative;z-index:2;background:var(--bg);border-right:1px solid var(--gridStrong)}',
      '.mmp-lhead{display:flex;align-items:flex-end;padding:0 0 9px 2px;font-size:10.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);border-bottom:1px solid var(--gridStrong)}',
      '.mmp-lrow{display:flex;align-items:center;font-size:14.5px;font-weight:700;letter-spacing:.01em;border-bottom:1px solid var(--grid);transition:color .2s}',
      '.mmp-lrow::before{content:"";width:0;height:18px;margin-right:0;background:var(--accent);transition:width .4s cubic-bezier(.34,1.9,.5,1),margin .4s cubic-bezier(.34,1.9,.5,1)}',
      '.mmp-lrow.is-hot{color:var(--accent)}',
      '.mmp-lrow.is-hot::before{width:3px;margin-right:8px}',
      '.mmp-scroll{flex:1 1 auto;overflow-x:auto;overflow-y:hidden;position:relative;scrollbar-width:thin}',
      '.mmp-canvas{position:relative}',
      '.mmp-head{position:relative;border-bottom:1px solid var(--gridStrong)}',
      '.mmp-year{position:absolute;top:0;height:27px;line-height:27px;padding-left:8px;font-size:13px;font-weight:700;color:var(--ink);border-left:1px solid var(--gridStrong)}',
      '.mmp-month{position:absolute;top:27px;height:28px;line-height:28px;text-align:center;font-size:10.5px;font-weight:600;letter-spacing:.07em;color:var(--muted);border-left:1px solid var(--grid)}',
      '.mmp-month.is-y{border-left-color:var(--gridStrong)}',
      '.mmp-month.is-now{color:var(--accent);font-weight:800;background:var(--now)}',
      '.mmp-body{position:relative}',
      '.mmp-col{position:absolute;top:0;bottom:0;border-left:1px solid var(--grid)}',
      '.mmp-col.is-y{border-left-color:var(--gridStrong)}',
      '.mmp-col.is-now{background:var(--now)}',
      '.mmp-row{position:absolute;left:0;right:0;border-bottom:1px solid var(--grid);transition:background .25s}',
      '.mmp-row.is-hot{background:rgba(0,119,182,.05)}',
      '.mmp-band{position:absolute;height:var(--bh);border-radius:2px;background:var(--band);overflow:hidden;transform-origin:left center;animation:mmp-grow .95s cubic-bezier(.34,1.45,.64,1) both}',
      '.mmp-band i{position:absolute;left:0;top:0;bottom:0;background:var(--bandDone)}',
      '.mmp-band.is-tbc{background:repeating-linear-gradient(135deg,var(--band) 0 5px,#fff 5px 8px);outline:1.5px dashed var(--accent);outline-offset:-1.5px}',
      '.mmp-band.is-tbc i{opacity:.85}',
      '.mmp-sw-bartbc{width:26px;height:10px;background:repeating-linear-gradient(135deg,var(--band) 0 4px,#fff 4px 6px);outline:1.5px dashed var(--accent);outline-offset:-1.5px}',
      '.mmp-tip .v.sm{font-size:15px}',
      '.mmp-tip .d b span{font-weight:500;color:rgba(255,255,255,.6)}',
      '.mmp-ed-note{font-size:11.5px;color:var(--muted);padding:8px 0 0}',
      '.mmp-today{position:absolute;width:0;border-left:2px dashed var(--today);z-index:2;pointer-events:none}',
      '.mmp-today-tag{position:absolute;z-index:3;padding:1px 6px;font-size:10.5px;font-weight:700;letter-spacing:.03em;color:#fff;background:var(--today);white-space:nowrap}',
      '.mmp-mk{position:absolute;width:var(--ms);height:var(--ms);z-index:4;cursor:pointer;animation:mmp-pop .8s linear both}',
      '.mmp-mk svg{display:block;width:100%;height:100%;overflow:visible;transition:transform .45s cubic-bezier(.34,1.9,.5,1)}',
      '.mmp-mk:hover svg{transform:scale(1.38) rotate(-10deg)}',
      '.mmp-mk.is-off{animation:mmp-out .32s cubic-bezier(.6,-0.5,.7,.6) both;pointer-events:none}',
      '.mmp-lbl{position:absolute;z-index:3;white-space:nowrap;font-size:11.5px;font-weight:700;line-height:14px;pointer-events:none;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 2px #fff;animation:mmp-fade .5s cubic-bezier(.34,1.7,.64,1) both}',
      '.mmp-lbl.is-off{animation:mmp-fadeout .2s both}',
      '.mmp-lbl small{font-size:10.5px;font-weight:500;color:var(--muted);margin-left:4px}',
      '.mmp-tbc{display:inline-block;margin-left:4px;padding:0 4px;font-size:9.5px;font-weight:800;line-height:13px;letter-spacing:.05em;color:#9A4A12;background:#FDEBD9;vertical-align:1px;text-shadow:none}',
      '.mmp-empty{padding:40px 0;text-align:center;font-size:13px;color:var(--muted);border-bottom:1px solid var(--ink)}',
      /* tooltip */
      '.mmp-tip{position:absolute;z-index:20;min-width:176px;padding:10px 13px 11px;background:var(--ink);color:#fff;font-size:12px;pointer-events:none;opacity:0;transform:translateY(8px) scale(.94);transform-origin:50% 100%;transition:opacity .15s,transform .4s cubic-bezier(.34,1.8,.64,1)}',
      '.mmp-tip.on{opacity:1;transform:none}',
      '.mmp-tip::after{content:"";position:absolute;left:var(--ax,50%);bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:var(--ink)}',
      '.mmp-tip.below::after{bottom:auto;top:-6px;border-top:0;border-bottom:6px solid var(--ink)}',
      '.mmp-tip .k{font-size:10.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#90E0EF}',
      '.mmp-tip .v{font-size:19px;font-weight:700;margin:2px 0 6px;letter-spacing:.01em}',
      '.mmp-tip .d{display:flex;justify-content:space-between;gap:14px;padding-top:6px;border-top:1px solid rgba(255,255,255,.18)}',
      '.mmp-tip .d span{color:rgba(255,255,255,.65)}',
      '.mmp-tip .mmp-tbc{margin-left:6px}',
      '.mmp-foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;padding:7px 0 2px;font-size:11px;color:var(--muted)}',
      /* saisie */
      '.mmp-ed-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:20px 40px;padding-top:18px}',
      '.mmp-ed-h{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700;padding-bottom:9px;border-bottom:2px solid var(--c)}',
      '.mmp-ed-h svg{width:18px;height:18px;transition:transform .45s cubic-bezier(.34,1.9,.5,1)}',
      '.mmp-ed-box:hover .mmp-ed-h svg{transform:scale(1.2) rotate(-12deg)}',
      '.mmp-ed-n{margin-left:auto;font-size:12px;font-weight:600;color:var(--muted)}',
      '.mmp-ed-t{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}',
      '.mmp-ed-t th{text-align:left;font-size:10.5px;font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);padding:9px 6px 6px;border-bottom:1px solid var(--gridStrong)}',
      '.mmp-ed-t th.c{text-align:center}',
      '.mmp-ed-t td{padding:0 2px;border-bottom:1px solid var(--grid);height:36px}',
      '.mmp-ed-t input[type=text]{display:block;width:100%;font:inherit;font-size:13px;font-weight:500;color:var(--ink);background:transparent;border:0;border-bottom:2px solid transparent;border-radius:0;padding:7px 4px 5px;outline:none;box-shadow:none;transition:border-color .2s,background .2s}',
      '.mmp-ed-t input[type=text]::placeholder{color:#B9C6D2;font-weight:400}',
      '.mmp-ed-t input[type=text]:focus{border-bottom-color:var(--accent);background:var(--now)}',
      '.mmp-ed-t td.bad input[type=text]{border-bottom-color:var(--today);background:#FDEEEF}',
      '.mmp-ed-t input[type=checkbox]{-webkit-appearance:none;appearance:none;display:block;margin:auto;width:17px;height:17px;border:1.5px solid var(--gridStrong);background:#fff;cursor:pointer;transition:background .2s,border-color .2s}',
      '.mmp-ed-t input[type=checkbox]:hover{border-color:var(--tbc)}',
      '.mmp-ed-t input[type=checkbox]:checked{background:var(--tbc);border-color:var(--tbc);box-shadow:inset 0 0 0 3px #fff;animation:mmp-pop .5s linear}',
      '.mmp-ed-t tr.is-tbc input.mmp-in-date{color:#A4521A;font-style:italic}',
      '.mmp-del{display:block;width:26px;height:26px;margin:auto;font:inherit;font-size:17px;line-height:24px;color:var(--muted);background:none;border:0;cursor:pointer;opacity:0;transition:opacity .15s,color .15s,transform .35s cubic-bezier(.34,1.9,.5,1)}',
      '.mmp-ed-t tr:hover .mmp-del,.mmp-del:focus{opacity:1}',
      '.mmp-del:hover{color:var(--today);transform:scale(1.25) rotate(90deg)}',
      '.mmp-ed-t tr.mmp-new input{animation:mmp-fade .45s cubic-bezier(.34,1.7,.64,1) both}',
      '.mmp-ed-t tr.shake td{animation:mmp-shake .45s cubic-bezier(.36,.07,.19,.97) both}',
      '.mmp-ed-add{display:block;width:100%;margin-top:8px;padding:7px 8px;font:inherit;font-size:12.5px;font-weight:650;text-align:left;color:var(--c);background:none;border:1px dashed var(--c);cursor:pointer;transition:background .2s}',
      '.mmp-ed-add:hover{background:var(--now)}',
      '.mmp-ed-add span{display:inline-block;transition:transform .45s cubic-bezier(.34,1.9,.5,1)}',
      '.mmp-ed-add:hover span{transform:rotate(90deg) scale(1.2)}',
      '.mmp-ed-hint{margin-top:16px;font-size:12px;color:var(--muted)}',
      '.mmp-ed-bar{position:sticky;bottom:0;z-index:5;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 16px;margin-top:14px;padding:12px 0 6px;border-top:1px solid var(--ink);background:var(--bg)}',
      '.mmp-ed-status{font-size:12.5px;color:var(--muted)}',
      '.mmp-ed-status.dirty{color:#A4521A;font-weight:600}',
      '.mmp-ed-status.ok{color:var(--ok);font-weight:600}',
      '.mmp-ed-status.err{color:#9B1C26;font-weight:600}',
      '.mmp-ed-btns{display:flex;gap:10px}',
      '.mmp-btn{font:inherit;font-size:13px;font-weight:650;padding:8px 16px;color:var(--ink);background:none;border:1px solid var(--ink);border-radius:0;cursor:pointer;transition:transform .35s cubic-bezier(.34,1.9,.5,1),background .2s,opacity .2s}',
      '.mmp-btn:hover{transform:translateY(-1px)}',
      '.mmp-btn:active{transform:scale(.94)}',
      '.mmp-btn.primary{background:var(--ink);color:#fff}',
      '.mmp-btn[disabled]{opacity:.35;cursor:default;transform:none}',
      '.mmp-btn.done{background:var(--ok);border-color:var(--ok);animation:mmp-pop .6s linear}',
      /* animations */
      '@keyframes mmp-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}',
      '@keyframes mmp-pop{0%{transform:scale(0)}45%{transform:scale(1.3)}65%{transform:scale(.88)}82%{transform:scale(1.06)}100%{transform:scale(1)}}',
      '@keyframes mmp-out{from{transform:scale(1)}to{transform:scale(0)}}',
      '@keyframes mmp-fade{from{opacity:0;transform:translateY(var(--dy,4px))}to{opacity:1;transform:none}}',
      '@keyframes mmp-fadeout{to{opacity:0}}',
      '@keyframes mmp-view{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
      '@keyframes mmp-shake{0%,100%{transform:none}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}',
      '.mmp-introdone .mmp-mk,.mmp-introdone .mmp-lbl{animation-delay:0s!important}',
      '.mmp-still .mmp-mk,.mmp-still .mmp-lbl,.mmp-still .mmp-band,.mmp-still.mmp-view{animation-duration:0s!important;animation-delay:0s!important}',
      '@media (prefers-reduced-motion:reduce){.mmp-root *{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}}'
    ].join('\n');
    var s = document.createElement('style');
    s.id = 'mmp-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  /* --------------------------------- icônes --------------------------------- */
  function icon(engineKey, tbc) {
    var E = MM_CONFIG.engines[engineKey];
    var attrs = tbc
      ? 'fill="#fff" stroke="' + E.color + '" stroke-width="2" stroke-dasharray="3.2 2.2" stroke-linejoin="round"'
      : 'fill="' + E.color + '" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"';
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><g ' + attrs + '>' + (SHAPES[E.shape] || SHAPES.circle) + '</g></svg>';
  }

  /* ============================ VUE PLANNING ============================ */
  function renderPlanning(view, st, animate) {
    var C = MM_CONFIG, L = C.layout, t = T(), now = today(), root = st.root;
    var showingDraft = st.dirty;
    var src = showingDraft ? st.draft : (st.data || demoData());
    var items = toItems(src), bars = toBars(src), barMap = {};
    bars.forEach(function (b) { barMap[b.launcher] = b; });

    view.className = 'mmp-view' + (!animate || !C.animation.enabled || REDUCE ? ' mmp-still' : '');
    view.innerHTML = '';
    root.classList.remove('mmp-introdone');

    var launchers = [];
    items.forEach(function (i) { if (launchers.indexOf(i.launcher) < 0) launchers.push(i.launcher); });
    bars.forEach(function (b) { if (launchers.indexOf(b.launcher) < 0) launchers.push(b.launcher); });
    launchers.sort(function (a, b) { return lnum(a) - lnum(b); });

    // ----- légende + compteurs
    var legrow = el('div', 'mmp-legrow', view);
    var nTbc = items.filter(function (i) { return i.tbc; }).length;
    el('div', 'mmp-count', legrow, '<b>' + launchers.length + '</b> ' + t.launchers + ' · <b>' + items.length + '</b> ' + t.tests + (nTbc ? ' · <b>' + nTbc + '</b> TBC' : ''));
    var leg = el('div', 'mmp-legend', legrow), chips = {};
    Object.keys(C.engines).forEach(function (k) {
      var n = items.filter(function (i) { return i.engine === k; }).length;
      var b = el('button', 'mmp-chip' + (st.hidden[k] ? ' is-off' : ''), leg, icon(k, false) + esc(C.engines[k].label) + ' <b>' + n + '</b>');
      b.type = 'button';
      b.style.setProperty('--c', C.engines[k].color);
      b.title = 'Afficher / masquer ' + C.engines[k].label;
      b.addEventListener('click', function () { toggle(k); });
      chips[k] = b;
    });
    el('span', 'mmp-sep', leg);
    el('span', 'mmp-lg', leg, icon(Object.keys(C.engines)[0], true) + t.tbc);
    if (C.band.show && C.band.showProgress) el('span', 'mmp-lg', leg, '<span class="mmp-sw-band"></span>' + t.done);
    if (bars.some(function (b) { return b.tbc; })) el('span', 'mmp-lg', leg, '<span class="mmp-sw-bartbc"></span>' + t.barTbc);
    if (C.showToday) el('span', 'mmp-lg', leg, '<span class="mmp-sw-today"></span>' + t.today);

    if (showingDraft) el('div', 'mmp-banner info', view, esc(t.preview)).style.margin = '0 0 10px';
    else if (st.banner) el('div', 'mmp-banner' + (st.banner.level === 'err' ? ' err' : ''), view, esc(st.banner.msg)).style.margin = '0 0 10px';

    if (!launchers.length) { el('div', 'mmp-empty', view, '—'); return; }

    // ----- plage
    var dmin = null, dmax = null;
    function ext(d) { if (!d) return; if (!dmin || d < dmin) dmin = d; if (!dmax || d > dmax) dmax = d; }
    items.forEach(function (i) { ext(i.date); });
    bars.forEach(function (b) { ext(b.start); ext(b.end); });
    if (C.range.includeToday && C.showToday) { if (now < dmin) dmin = now; if (now > dmax) dmax = now; }
    var rs = C.range.start ? parseDMY('01/' + C.range.start) : null, re = C.range.end ? parseDMY('01/' + C.range.end) : null;
    var start = rs ? mIdx(rs) : mIdx(dmin) - C.range.padBefore;
    var end = re ? mIdx(re) : mIdx(dmax) + C.range.padAfter;
    var nM = Math.max(1, end - start + 1);

    // ----- grille (hauteurs explicites pour la layout macro)
    var headH = 56, axisH = C.showToday ? 22 : 0, rowH = L.rowHeight, bodyH = launchers.length * rowH;
    var grid = el('div', 'mmp-grid', view);
    grid.style.height = (headH + bodyH + axisH + 2) + 'px';

    var left = el('div', 'mmp-left', grid);
    left.style.width = L.launcherColWidth + 'px';
    el('div', 'mmp-lhead', left, t.launcher).style.height = headH + 'px';
    var lrows = launchers.map(function (l) { var r = el('div', 'mmp-lrow', left, esc(l)); r.style.height = rowH + 'px'; return r; });

    var scroll = el('div', 'mmp-scroll', grid);
    var avail = Math.max(200, view.clientWidth - L.launcherColWidth - 2);
    var mw = Math.max(L.monthMinWidth, avail / nM), W = nM * mw;
    var canvas = el('div', 'mmp-canvas', scroll);
    canvas.style.width = W + 'px';
    canvas.style.height = (headH + bodyH + axisH) + 'px';

    function X(d) { return (mIdx(d) - start + (d.getDate() - 0.5) / dim(d.getFullYear(), d.getMonth())) * mw; }

    var head = el('div', 'mmp-head', canvas); head.style.height = headH + 'px';
    var body = el('div', 'mmp-body', canvas); body.style.height = bodyH + 'px';
    var nowIdx = mIdx(now), yStart = 0;

    for (var m = 0; m < nM; m++) {
      var abs = start + m, mo = ((abs % 12) + 12) % 12, yr = Math.floor(abs / 12);
      var isY = mo === 0 || m === 0, isNow = abs === nowIdx && C.showToday;
      var mc = el('div', 'mmp-month' + (isY ? ' is-y' : '') + (isNow ? ' is-now' : ''), head, t.months[mo]);
      mc.style.left = m * mw + 'px'; mc.style.width = mw + 'px';
      var col = el('div', 'mmp-col' + (isY ? ' is-y' : '') + (isNow ? ' is-now' : ''), body);
      col.style.left = m * mw + 'px'; col.style.width = mw + 'px';
      if (mo === 11 || m === nM - 1) {
        var yc = el('div', 'mmp-year', head, String(yr));
        yc.style.left = yStart * mw + 'px'; yc.style.width = (m - yStart + 1) * mw + 'px';
        yStart = m + 1;
      }
    }

    var stagger = C.animation.stagger, mks = [], lbls = [], bandEls = [], ms = L.markerSize, bh = L.bandHeight, nowX = X(now);

    launchers.forEach(function (lName, r) {
      var row = el('div', 'mmp-row', body);
      row.style.top = r * rowH + 'px'; row.style.height = rowH + 'px';
      var cy = r * rowH + rowH / 2;
      var its = items.filter(function (i) { return i.launcher === lName; }).sort(function (a, b) { return a.date - b.date; });

      var bar = barMap[lName];
      if (C.band.show && (its.length || bar)) {
        // bord manuel = date exacte ; bord auto = 1er / dernier essai (+ marge autour de l'icône)
        var pad = ms / 2 + 8;
        var x0 = bar && bar.start ? X(bar.start) : its.length ? X(its[0].date) - pad : X(bar.end) - pad;
        var x1 = bar && bar.end ? X(bar.end) : its.length ? X(its[its.length - 1].date) + pad : X(bar.start) + pad;
        if (x1 < x0 + 8) x1 = x0 + 8;
        var band = el('div', 'mmp-band' + (bar && bar.tbc ? ' is-tbc' : ''), body);
        band._b = { launcher: lName, s: bar && bar.start ? bar.start : (its[0] ? its[0].date : null), e: bar && bar.end ? bar.end : (its.length ? its[its.length - 1].date : null),
                    ms: !!(bar && bar.start), me: !!(bar && bar.end), tbc: !!(bar && bar.tbc) };
        bandEls.push(band);
        band.style.left = x0 + 'px'; band.style.width = (x1 - x0) + 'px'; band.style.top = (cy - bh / 2) + 'px';
        band.style.animationDelay = (r * stagger) + 'ms';
        if (C.band.showProgress && nowX > x0) el('i', '', band).style.width = Math.min(x1 - x0, nowX - x0) + 'px';
      }

      its.forEach(function (it) {
        var x = X(it.date), E = C.engines[it.engine];
        var mk = el('div', 'mmp-mk' + (st.hidden[it.engine] ? ' is-off' : ''), body, icon(it.engine, it.tbc));
        mk.style.left = (x - ms / 2) + 'px'; mk.style.top = (cy - ms / 2) + 'px';
        var delay = 280 + r * stagger + (x / W) * 450;
        mk.style.animationDelay = delay + 'ms';
        mk._it = it;
        mks.push(mk);

        if (C.labels.showMotor || C.labels.showDate) {
          var html = '<span style="color:' + E.color + '">' + (C.labels.showMotor ? esc(it.motor) : '') + '</span>';
          if (C.labels.showDate) html += '<small>' + fmt(it.date).slice(0, 5) + '</small>';
          if (it.tbc && C.labels.showTbcTag) html += '<span class="mmp-tbc">TBC</span>';
          var lb = el('div', 'mmp-lbl' + (st.hidden[it.engine] ? ' is-off' : ''), body, html);
          var up = E.labelPos === 'top';
          lb.style.top = (up ? cy - ms / 2 - 15 : cy + ms / 2 + 1) + 'px';
          lb.style.setProperty('--dy', up ? '5px' : '-5px');
          lb.style.animationDelay = (delay + 160) + 'ms';
          lb._x = x; lb._lane = r + ':' + (up ? 't' : 'b'); lb._engine = it.engine;
          lbls.push(lb);
        }
      });
    });

    // anti-chevauchement des libellés (par bande + côté)
    var lanes = {};
    lbls.forEach(function (lb) { (lanes[lb._lane] = lanes[lb._lane] || []).push(lb); });
    Object.keys(lanes).forEach(function (k) {
      var prev = null;
      lanes[k].sort(function (a, b) { return a._x - b._x; }).forEach(function (lb) {
        var w = lb.offsetWidth, l = lb._x - w / 2;
        if (prev && l < prev._r + 4) {
          prev._l = Math.min(prev._l, prev._x + 6 - prev._w);
          prev._r = prev._l + prev._w; prev.style.left = prev._l + 'px';
          l = Math.max(lb._x - 6, prev._r + 4);
        }
        l = Math.max(2, Math.min(W - w - 2, l));
        lb._l = l; lb._w = w; lb._r = l + w; lb.style.left = l + 'px';
        prev = lb;
      });
    });

    // aujourd'hui
    if (C.showToday && nowX >= 0 && nowX <= W) {
      var tl = el('div', 'mmp-today', canvas);
      tl.style.left = (nowX - 1) + 'px'; tl.style.top = headH + 'px'; tl.style.height = (bodyH + 6) + 'px';
      var tag = el('div', 'mmp-today-tag', canvas, t.today + ' · ' + fmt(now).slice(0, 5));
      tag.style.top = (headH + bodyH + 3) + 'px'; tag.style.left = (nowX - 1) + 'px';
      if (nowX + 120 > W) { tag.style.left = 'auto'; tag.style.right = (W - nowX - 1) + 'px'; }
    }

    // pied
    var foot = el('div', 'mmp-foot', view);
    el('span', '', foot, st.data && !st.data.demo && st.data.updatedAt
      ? esc(t.lastSaved.replace('{d}', fmtTime(st.data.updatedAt)).replace('{u}', st.data.updatedBy ? t.by + st.data.updatedBy : ''))
      : (st.mode === 'local' ? esc(t.localMode) : ''));
    el('span', '', foot, Object.keys(C.engines).map(function (k) { return C.engines[k].label; }).join(' · '));

    // tooltip
    var tip = st.tip;
    mks.forEach(function (mk) {
      mk.addEventListener('mouseenter', function () { showTip(mk); });
      mk.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
    });
    bandEls.forEach(function (bd) {
      bd.addEventListener('mouseenter', function (e) { showBandTip(bd, e.clientX); });
      bd.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
    });
    function showBandTip(bd, mouseX) {
      var b = bd._b, fd = function (d, manual) { return d ? fmt(d) + (manual ? '' : ' <span>(' + t.auto + ')</span>') : '—'; };
      var days = b.s && b.e ? Math.round((b.e - b.s) / 864e5) : null;
      tip.innerHTML = '<div class="k">' + esc(t.bar) + ' · ' + esc(b.launcher) + '</div>'
        + '<div class="v sm">' + (b.s ? fmt(b.s).slice(0, 5) : '—') + ' → ' + (b.e ? fmt(b.e) : '—') + (b.tbc ? '<span class="mmp-tbc">TBC</span>' : '') + '</div>'
        + '<div class="d"><span>' + t.start + '</span><b>' + fd(b.s, b.ms) + '</b></div>'
        + '<div class="d" style="border:0;padding-top:2px"><span>' + t.end + '</span><b>' + fd(b.e, b.me) + '</b></div>'
        + (days != null ? '<div class="d" style="border:0;padding-top:2px"><span>' + t.duration + '</span><b>' + days + ' j</b></div>' : '');
      placeTip(bd.getBoundingClientRect(), mouseX);
    }
    function showTip(mk) {
      var it = mk._it, E = C.engines[it.engine];
      var dd = Math.round((it.date - now) / 864e5);
      var rel = dd === 0 ? t.isToday : dd > 0 ? t.inDays.replace('{n}', dd) : t.agoDays.replace('{n}', -dd);
      tip.innerHTML = '<div class="k"><span style="color:' + (E.color.toUpperCase() === MM_CONFIG.colors.ink.toUpperCase() ? '#90E0EF' : E.color) + '">' + esc(E.label) + '</span> · ' + esc(it.launcher) + '</div>'
        + '<div class="v">' + esc(it.motor) + (it.tbc ? '<span class="mmp-tbc">TBC</span>' : '') + '</div>'
        + '<div class="d"><span>' + t.results + '</span><b>' + fmt(it.date) + '</b></div>'
        + '<div class="d" style="border:0;padding-top:2px"><span></span><span>' + rel + '</span></div>';
      placeTip(mk.getBoundingClientRect());
    }
    function placeTip(mr, anchorX) {
      var rr = root.getBoundingClientRect();
      var cx = (anchorX != null ? anchorX : mr.left + mr.width / 2) - rr.left, tw = tip.offsetWidth, th = tip.offsetHeight;
      var lx = Math.max(0, Math.min(rr.width - tw, cx - tw / 2));
      var ty = mr.top - rr.top - th - 12, below = ty < 0;
      if (below) ty = mr.bottom - rr.top + 12;
      tip.classList.toggle('below', below);
      tip.style.left = lx + 'px'; tip.style.top = ty + 'px';
      tip.style.setProperty('--ax', (cx - lx) + 'px');
      tip.classList.add('on');
    }

    // survol de bande (synchro colonne lanceurs)
    var rowsEl = body.querySelectorAll('.mmp-row'), hot = -1;
    function setHot(i) {
      if (i === hot) return;
      if (hot >= 0) { lrows[hot].classList.remove('is-hot'); rowsEl[hot].classList.remove('is-hot'); }
      hot = i;
      if (hot >= 0) { lrows[hot].classList.add('is-hot'); rowsEl[hot].classList.add('is-hot'); }
    }
    body.addEventListener('mousemove', function (e) {
      var i = Math.floor((e.clientY - body.getBoundingClientRect().top) / rowH);
      setHot(i >= 0 && i < launchers.length ? i : -1);
    });
    body.addEventListener('mouseleave', function () { setHot(-1); });
    lrows.forEach(function (lr, i) {
      lr.addEventListener('mouseenter', function () { setHot(i); });
      lr.addEventListener('mouseleave', function () { setHot(-1); });
    });

    function toggle(k) {
      st.hidden[k] = !st.hidden[k];
      chips[k].classList.toggle('is-off', st.hidden[k]);
      mks.forEach(function (mk) { if (mk._it.engine === k) mk.classList.toggle('is-off', st.hidden[k]); });
      lbls.forEach(function (lb) { if (lb._engine === k) lb.classList.toggle('is-off', st.hidden[k]); });
    }

    setTimeout(function () { root.classList.add('mmp-introdone'); }, 280 + launchers.length * stagger + 1400);
    if (W > scroll.clientWidth && C.showToday) scroll.scrollLeft = Math.max(0, nowX - scroll.clientWidth * 0.35);
  }

  /* ============================ VUE SAISIE ============================ */
  function renderEditor(view, st) {
    var C = MM_CONFIG, t = T(), secs = sections();
    view.className = 'mmp-view';
    view.innerHTML = '';

    if (st.banner && st.banner.level === 'err') el('div', 'mmp-banner err', view, esc(st.banner.msg));
    if (st.mode === 'local') el('div', 'mmp-banner info', view, esc(t.localMode));

    var cols = el('div', 'mmp-ed-cols', view), bodies = {};
    secs.forEach(function (sec) {
      var box = el('section', 'mmp-ed-box' + (sec.engine ? '' : ' is-bars'), cols);
      box.style.setProperty('--c', sec.color);
      var h = el('div', 'mmp-ed-h', box, sec.iconHtml + '<span>' + esc(sec.label) + '</span>');
      var cnt = el('span', 'mmp-ed-n', h);
      var tbl = el('table', 'mmp-ed-t', box);
      tbl.innerHTML = '<colgroup>' + sec.cols.map(function (c) { return '<col style="width:' + c.w + '%">'; }).join('') + '<col></colgroup>'
        + '<thead><tr>' + sec.cols.map(function (c) { return '<th' + (c.type === 'check' ? ' class="c"' : '') + '>' + esc(c.label) + '</th>'; }).join('') + '<th></th></tr></thead>';
      var tb = el('tbody', '', tbl);
      bodies[sec.key] = { tb: tb, cnt: cnt, sec: sec };
      st.draft[sec.key].forEach(function (row) { addTr(sec, row, false); });
      var add = el('button', 'mmp-ed-add', box, '<span>+</span> ' + t.addRow);
      add.type = 'button';
      add.addEventListener('click', function () {
        var row = emptyRow(sec); st.draft[sec.key].push(row);
        addTr(sec, row, true).querySelector('input').focus();
        updateCounts(); markDirty();
      });
      if (sec.note) el('div', 'mmp-ed-note', box, esc(sec.note));
    });

    el('div', 'mmp-ed-hint', view, esc(t.hint));

    var bar = el('div', 'mmp-ed-bar', view);
    var status = el('div', 'mmp-ed-status', bar);
    var btns = el('div', 'mmp-ed-btns', bar);
    var bCancel = el('button', 'mmp-btn', btns, t.cancel); bCancel.type = 'button';
    var bSave = el('button', 'mmp-btn primary', btns, t.save); bSave.type = 'button';
    bCancel.addEventListener('click', function () { st.draft = draftFrom(st.data); setDirty(false); renderEditor(view, st); });
    bSave.addEventListener('click', save);
    refreshStatus();
    updateCounts();

    function addTr(sec, row, isNew) {
      var tr = el('tr', isNew ? 'mmp-new' : '', bodies[sec.key].tb);
      tr._row = row; tr._sec = sec;
      tr.innerHTML = sec.cols.map(function (c) {
        return c.type === 'check'
          ? '<td><input type="checkbox" data-f="' + c.f + '" title="TBC"></td>'
          : '<td><input type="text" data-f="' + c.f + '" class="mmp-in-' + c.f + (c.type === 'date' ? ' mmp-in-date' : '') + '" placeholder="' + esc(c.ph) + '"></td>';
      }).join('') + '<td><button type="button" class="mmp-del" title="Supprimer la ligne">×</button></td>';
      tr.classList.toggle('is-tbc', !!row.tbc);

      Array.prototype.forEach.call(tr.querySelectorAll('input'), function (inp) {
        var f = inp.getAttribute('data-f'), c = sec.cols.filter(function (x) { return x.f === f; })[0];
        if (c.type === 'check') {
          inp.checked = !!row[f];
          inp.addEventListener('change', function () { row[f] = inp.checked; tr.classList.toggle('is-tbc', inp.checked); changed(tr); });
          return;
        }
        inp.value = row[f] == null ? '' : row[f];
        inp.addEventListener('input', function () { row[f] = inp.value; changed(tr); });
        inp.addEventListener('blur', function () {
          var v = inp.value;
          if (c.type === 'launcher') { var n = normLauncher(v); if (n) v = n; }
          else if (c.type === 'upper') v = v.trim().toUpperCase();
          else if (c.type === 'date') {
            if (TBC_RE.test(v)) { row.tbc = true; tr.querySelector('input[type=checkbox]').checked = true; tr.classList.add('is-tbc'); }
            TBC_RE.lastIndex = 0;
            var d = parseDMY(v);
            v = d ? fmt(d) : v.replace(TBC_RE, '').trim();
            TBC_RE.lastIndex = 0;
          }
          if (v !== inp.value) inp.value = row[f] = v;
          if (!isEmpty(row)) validateTr(tr);
        });
        inp.addEventListener('paste', function (e) { onPaste(e, sec, row); });
        inp.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter') return;                // Entrée = même colonne, ligne suivante (créée si besoin)
          e.preventDefault();
          var next = tr.nextElementSibling;
          if (!next) { var nr = emptyRow(sec); st.draft[sec.key].push(nr); next = addTr(sec, nr, true); markDirty(); }
          next.querySelector('input[data-f="' + f + '"]').focus();
        });
      });

      tr.querySelector('.mmp-del').addEventListener('click', function () {
        var arr = st.draft[sec.key], i = arr.indexOf(row);
        if (i >= 0) arr.splice(i, 1);
        tr.remove(); updateCounts(); markDirty();
      });
      if (!isEmpty(row)) validateTr(tr);
      return tr;
    }

    function changed(tr) { if (tr.classList.contains('has-err')) validateTr(tr); updateCounts(); markDirty(); }

    function validateTr(tr) {
      var sec = tr._sec, e = rowErrors(sec, tr._row) || {};
      sec.cols.forEach(function (c, i) { tr.children[i].classList.toggle('bad', !!e[c.f]); });
      var bad = Object.keys(e).length > 0;
      tr.classList.toggle('has-err', bad);
      return !bad;
    }

    function updateCounts() {
      Object.keys(bodies).forEach(function (k) {
        var sec = bodies[k].sec;
        var n = st.draft[k].filter(function (r) { return !isEmpty(r) && !rowErrors(sec, r); }).length;
        bodies[k].cnt.textContent = n + ' ' + sec.unit;
      });
    }

    function cleanDate(s) { var d = parseDMY(s); var v = d ? fmt(d) : String(s || '').replace(TBC_RE, '').trim(); TBC_RE.lastIndex = 0; return v; }
    function hasTbc(s) { var r = TBC_RE.test(s); TBC_RE.lastIndex = 0; return r; }

    function onPaste(e, sec, row) {
      var text = (e.clipboardData || window.clipboardData).getData('text');
      if (!/\t|\n/.test(text.trim())) return;          // collage simple → comportement normal
      e.preventDefault();
      var lines = text.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
      var cursor = {};
      cursor[sec.key] = Math.max(0, st.draft[sec.key].indexOf(row));
      function place(dest, r) {
        var arr = st.draft[dest];
        if (cursor[dest] == null) cursor[dest] = 0;
        while (cursor[dest] < arr.length && !isEmpty(arr[cursor[dest]]) && arr[cursor[dest]] !== row) cursor[dest]++;
        if (cursor[dest] < arr.length) arr[cursor[dest]] = r; else arr.push(r);
        cursor[dest]++;
      }
      lines.forEach(function (line) {
        var cells = line.split('\t').map(function (c) { return c.trim(); });
        var launcher = normLauncher(cells[0]);
        if (!launcher && !/\d/.test(line)) return;      // ligne d'en-tête
        if (!sec.engine) {                               // barres : Lanceur · Début · Fin
          place(sec.key, { launcher: launcher || cells[0], start: cleanDate(cells[1]), end: cleanDate(cells[2]), tbc: hasTbc(line) });
          return;
        }
        var motor = cells.length >= 3 ? cells[1] : '', date = cells.length >= 3 ? cells[2] : (cells[1] || '');
        // moteur de destination : nom dans la ligne, sinon préfixe du n° moteur, sinon tableau courant
        var dest = sec.key;
        Object.keys(C.engines).some(function (ek) { if (C.engines[ek].match.test(line)) { dest = ek; return true; } return false; });
        if (dest === sec.key && motor && !C.engines[sec.key].motorMatch.test(motor))
          Object.keys(C.engines).some(function (ek) { if (C.engines[ek].motorMatch.test(motor)) { dest = ek; return true; } return false; });
        place(dest, { launcher: launcher || cells[0], motor: motor.toUpperCase(), date: cleanDate(date), tbc: hasTbc(line) });
      });
      markDirty();
      renderEditor(view, st);
    }

    function markDirty() { setDirty(true); refreshStatus(); }

    function refreshStatus(kind, msg) {
      status.className = 'mmp-ed-status' + (kind ? ' ' + kind : st.dirty ? ' dirty' : '');
      if (msg) status.textContent = msg;
      else if (st.dirty) status.textContent = t.dirty;
      else if (st.data && !st.data.demo && st.data.updatedAt)
        status.textContent = t.lastSaved.replace('{d}', fmtTime(st.data.updatedAt)).replace('{u}', st.data.updatedBy ? t.by + st.data.updatedBy : '');
      else status.textContent = st.mode === 'local' ? '' : t.neverSaved;
      bSave.disabled = !st.dirty; bCancel.disabled = !st.dirty;
    }

    function save() {
      var bad = 0;
      Array.prototype.forEach.call(view.querySelectorAll('.mmp-ed-t tbody tr'), function (tr) {
        if (!validateTr(tr)) { bad++; tr.classList.remove('shake'); void tr.offsetWidth; tr.classList.add('shake'); }
      });
      if (bad) { refreshStatus('err', t.invalid.replace('{n}', bad)); return; }

      var obj = { version: 3, updatedAt: new Date().toISOString(), updatedBy: meta('current-user-fullname') || meta('remote-user') || '' };
      secs.forEach(function (sec) {
        obj[sec.key] = st.draft[sec.key].filter(function (r) { return !isEmpty(r); }).map(function (r) {
          if (sec.engine) return { launcher: normLauncher(r.launcher), motor: val(r, 'motor').toUpperCase(), date: fmt(parseDMY(r.date)), tbc: !!r.tbc };
          return { launcher: normLauncher(r.launcher), start: val(r, 'start') ? fmt(parseDMY(r.start)) : '', end: val(r, 'end') ? fmt(parseDMY(r.end)) : '', tbc: !!r.tbc };
        }).sort(function (a, b) {
          return lnum(a.launcher) - lnum(b.launcher) || (a.date ? parseDMY(a.date) - parseDMY(b.date) : 0);
        });
      });

      bSave.disabled = bCancel.disabled = true;
      refreshStatus('', t.saving);
      // contrôle de conflit : quelqu'un a-t-il enregistré entre-temps ?
      loadSaved(st.root).then(function (cur) {
        var theirs = cur.data && cur.data.updatedAt, mine = st.data && !st.data.demo ? st.data.updatedAt : null;
        if (theirs && theirs !== mine && !window.confirm(t.conflict.replace('{d}', fmtTime(theirs) + (cur.data.updatedBy ? t.by + cur.data.updatedBy : ''))))
          throw { cancelled: true };
        return saveData(st.root, obj);
      }).then(function () {
        st.data = obj; st.banner = null;
        st.draft = draftFrom(obj);
        setDirty(false);
        renderEditor(view, st);
        var b = view.querySelector('.mmp-btn.primary');
        b.textContent = '✓ ' + t.saved; b.classList.add('done');
        setTimeout(function () { if (b.isConnected) { b.textContent = t.save; b.classList.remove('done'); } }, 1800);
      }).catch(function (e) {
        bSave.disabled = bCancel.disabled = false;
        if (e && e.cancelled) return refreshStatus();
        refreshStatus('err', 'Échec de l\'enregistrement : ' + (e && e.message ? e.message : e));
        if (window.console) console.error('[planning-moteurs]', e);
      });
    }

    function setDirty(v) { st.dirty = v; st.setDirtyTab(v); }
  }

  /* --------------------------------- boot --------------------------------- */
  function boot(root) {
    if (root.__mmp) return;
    root.__mmp = true;
    injectCSS();
    root.classList.add('mmp-root');
    root.innerHTML = '<div class="mmp-loading">' + T().loading + '</div>';

    var st = { root: root, data: null, draft: null, dirty: false, hidden: {}, banner: null, mode: 'confluence',
               tab: root.getAttribute('data-tab') || MM_CONFIG.defaultTab };

    loadSaved(root).catch(function (e) {
      return { data: null, mode: 'confluence', error: e };
    }).then(function (res) {
      st.mode = res.mode;
      st.data = res.data;
      if (res.error) st.banner = { level: 'err', msg: 'Erreur : ' + res.error.message + ' — données de démonstration affichées.' };
      else if (!res.data) st.banner = { level: 'warn', msg: T().demo };
      st.draft = draftFrom(st.data);
      build();
    });

    function build() {
      var t = T();
      root.innerHTML = '';
      var top = el('div', 'mmp-top', root);
      el('div', '', top, '<div class="mmp-title">' + esc(MM_CONFIG.title) + '</div><div class="mmp-sub">' + esc(MM_CONFIG.subtitle) + '</div>');
      var tabs = el('div', 'mmp-tabs', top), tabEls = {};
      [['planning', t.tabPlanning], ['saisie', t.tabEdit]].forEach(function (d) {
        var b = el('button', 'mmp-tab' + (st.tab === d[0] ? ' on' : ''), tabs, esc(d[1]) + '<i></i>');
        b.type = 'button';
        b.addEventListener('click', function () { if (st.tab !== d[0]) { st.tab = d[0]; show(true); } });
        tabEls[d[0]] = b;
      });
      st.setDirtyTab = function (v) { tabEls.saisie.classList.toggle('is-dirty', v); };
      var view = el('div', 'mmp-view', root);
      st.tip = el('div', 'mmp-tip', root);

      function show(animate) {
        Object.keys(tabEls).forEach(function (k) { tabEls[k].classList.toggle('on', k === st.tab); });
        st.tip.classList.remove('on');
        if (st.tab === 'saisie') renderEditor(view, st);
        else renderPlanning(view, st, animate);
      }
      show(true);

      var w = root.clientWidth;
      window.addEventListener('resize', debounce(function () {
        if (root.clientWidth !== w) { w = root.clientWidth; if (st.tab === 'planning') renderPlanning(view, st, false); }
      }, 200));
      window.addEventListener('beforeunload', function (e) { if (st.dirty) { e.preventDefault(); e.returnValue = ''; } });
    }
  }

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('#mm-planning-moteurs, [data-mmp-planning]'), boot);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
