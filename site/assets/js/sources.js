// AI Consciousness and Welfare Library: search, narrow down, get back.
// The 345 sources come from sources-data.js (window.LIBRARY). Nothing is sent anywhere.
(function () {
  'use strict';
  var DATA = window.LIBRARY || [];

  var SHELVES = [
    { id: 'conscious', name: 'Could AI be conscious?',
      note: "The arguments for and against, from Turing and Searle to today's theories of consciousness. By count, more of these sources doubt it than accept it.",
      start: ['Could a Large Language Model Be Conscious?', 'AI and Consciousness: A Skeptical Overview', 'The Chinese Room Argument', 'Conscious artificial intelligence and biological naturalism', 'The Mythology Of Conscious AI', 'A Case for AI Consciousness: Language Agents and Global Workspace Theory'] },
    { id: 'tell', name: 'How could we tell?',
      note: "Tests, markers, what a system says about itself, and what looking inside a model can and can't show.",
      start: ['Consciousness in Artificial Intelligence: Insights from the Science of Consciousness', 'To understand AI sentience, first understand it in animals', 'Role-Play with Large Language Models', 'New Research Tests Whether AI Models Know Their Own Thoughts', 'Looking Inward: Language Models Can Learn About Themselves by Introspection', 'Towards Evaluating AI Systems for Moral Status Using Self-Reports'] },
    { id: 'do', name: "If we don't know, what should we do?",
      note: 'The case for precaution and welfare policy, and the case that the question takes care and attention away from people and animals.',
      start: ['Taking AI Welfare Seriously', 'The edge of sentience: risk and precaution in humans, other animals, and AI', 'Against AI Welfare: Care Practices Should Prioritize Living Beings Over AI', 'The Full Rights Dilemma for A.I. Systems of Debatable Personhood', 'Patiency is not a virtue: the design of intelligent systems and systems of ethics', 'We must build AI for people; not to be a person.'] },
    { id: 'subject', name: 'Who or what would the subject be?',
      note: 'If someone were there, who would it be: the model, one conversation, a character? This shelf also holds views from outside Western philosophy.',
      start: ["Consciousness Ain't All That", 'Making Kin with the Machines', 'Sharing the World with Digital Minds', 'Individuating artificial moral patients', 'Out of the Black Box: Indigenous protocols for AI', 'The Artificial Self: Characterising the landscape of AI identity'] },
    { id: 'institutions', name: 'What labs, courts, governments and churches have done',
      note: 'Records of what was said and done. Anthropic appears more often than other labs because it has published more on this subject; most labs have published little. Drafts and bills that were only introduced are described as such.',
      start: ['Exploring model welfare', 'Humanist AI Code of Conduct', 'Civil Law Rules on Robotics (European Parliament resolution of 16 February 2017)', 'Perceptions of Sentient AI and Other Digital Minds: Evidence from the AI, Morality, and Sentience (AIMS) Survey', 'Open Letter to the European Commission: Artificial Intelligence and Robotics', 'Several states considering ban on legal personhood for AI'] },
    { id: 'people', name: 'What this does to people',
      note: 'Studies of attachment, loneliness and grief among people who use these systems, and of how people come to see a mind in a machine.',
      start: ['Dimensions of Mind Perception', 'AI Companions Reduce Loneliness', 'Folk psychological attributions of consciousness to large language models', 'The Dark Side of AI Companionship: A Taxonomy of Harmful Algorithmic Behaviors in Human-AI Relationships', 'Talk, Trust, and Trade-Offs: How and Why Teens Use AI Companions', 'Lessons From an App Update at Replika AI: Identity Discontinuity in Human-AI Relationships'] },
    { id: 'field', name: 'The field: groups, guides, courses and books',
      note: 'Where to go next. Most of these groups work with each other and take the question seriously. The critics are on the other shelves.',
      start: ['Understanding the moral status of digital minds', 'Digital Minds Guide', 'An AI welfare reading list', 'The Digital Minds Newsletter', 'Digital Minds: A Quickstart Guide', 'The Moral Consideration of Artificial Entities: A Literature Review'] }
  ];
  var LANG_CODE = { Korean: 'ko', Japanese: 'ja', Chinese: 'zh', German: 'de', French: 'fr', Spanish: 'es', Portuguese: 'pt', Russian: 'ru', Italian: 'it', Arabic: 'ar', Hindi: 'hi' };
  var SORTS = { '': 'Core reading first, then oldest', 'new': 'Newest first', 'old': 'Oldest first', 'az': 'Title, A to Z' };
  var shelfById = {}, shelfByName = {};
  SHELVES.forEach(function (s, i) { s.n = i + 1; shelfById[s.id] = s; shelfByName[s.name] = s; });

  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'"); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var KINDS = [], LANGS = [];
  DATA.forEach(function (d, i) {
    var sh = shelfByName[d.shelf];
    d._i = i;
    d._shelf = sh ? sh.id : '';
    d._year = String(d.date || '').slice(0, 4);
    d._core = d.level === 'Core reading';
    d._other = d.title_in_english && d.title_in_english !== d.title;
    d._hay = norm([d.title, d._other ? d.title_in_english : '', d.by, d.description, d.kind, d.language, d._year].join(' \n '));
    d._start = -1;
    if (sh) {
      var t = norm(d.title), te = norm(d.title_in_english);
      sh.start.forEach(function (st, k) { var n = norm(st); if (n === t || n === te) d._start = k; });
    }
    if (KINDS.indexOf(d.kind) < 0) KINDS.push(d.kind);
    if (d.language !== 'English' && LANGS.indexOf(d.language) < 0) LANGS.push(d.language);
  });
  KINDS.sort(function (a, b) { return count(DATA, 'kind', b) - count(DATA, 'kind', a) || a.localeCompare(b); });
  LANGS.sort(function (a, b) { return count(DATA, 'language', b) - count(DATA, 'language', a) || a.localeCompare(b); });
  function count(list, key, val) { var n = 0; for (var i = 0; i < list.length; i++) if (list[i][key] === val) n++; return n; }

  // ---------- state, kept in the address so Back and shared links work ----------
  function blank() { return { q: '', shelf: '', level: '', kind: [], lang: '', free: false, sort: '' }; }
  var state = blank();
  var current = null;

  function serialize(s) {
    var p = [];
    if (s.q.trim()) p.push('q=' + encodeURIComponent(s.q.trim()));
    if (s.shelf) p.push('question=' + s.shelf);
    if (s.level) p.push('level=' + s.level);
    if (s.kind.length) p.push('kind=' + s.kind.map(function (k) { return KINDS.indexOf(k); }).sort(function (a, b) { return a - b; }).join('.'));
    if (s.lang) p.push('language=' + encodeURIComponent(s.lang));
    if (s.free) p.push('free=1');
    if (s.sort) p.push('sort=' + s.sort);
    return p.join('&');
  }
  // Returns a state, or null when the address points at a plain section of the page (#how, #stand).
  function parse(hash) {
    var h = String(hash || '').replace(/^#/, '');
    var s = blank();
    if (!h || h === 'all') return s;
    if (shelfById[h]) { s.shelf = h; return s; }           // old links: /library/#conscious
    if (h === 'voices') { s.lang = 'other'; return s; }     // old link: /library/#voices
    if (h.indexOf('=') < 0) return null;
    h.split('&').forEach(function (pair) {
      var i = pair.indexOf('='), k = pair.slice(0, i), v = '';
      try { v = decodeURIComponent(pair.slice(i + 1)); } catch (e) { v = pair.slice(i + 1); }
      if (k === 'q') s.q = v;
      else if (k === 'question' && shelfById[v]) s.shelf = v;
      else if (k === 'level' && (v === 'core' || v === 'further')) s.level = v;
      else if (k === 'kind') v.split('.').forEach(function (n) { if (KINDS[+n] && s.kind.indexOf(KINDS[+n]) < 0) s.kind.push(KINDS[+n]); });
      else if (k === 'language' && (v === 'other' || v === 'English' || LANGS.indexOf(v) >= 0)) s.lang = v;
      else if (k === 'free') s.free = v === '1';
      else if (k === 'sort' && SORTS[v]) s.sort = v;
    });
    return s;
  }
  function commit(push) {
    var h = serialize(state);
    if (h !== current) {
      current = h;
      if (push) { location.hash = h || 'all'; }
      else {
        try { history.replaceState(null, '', '#' + (h || 'all')); }
        catch (e) { location.replace('#' + (h || 'all')); }
      }
    }
    syncControls();
    render();
  }
  window.addEventListener('hashchange', function () {
    var s = parse(location.hash);
    if (!s) return;
    var h = serialize(s);
    if (h === current) return;
    state = s; current = h;
    syncControls(); render();
    window.scrollTo(0, Math.max(0, top0() - 90));
  });
  function top0() { return $('libTop').getBoundingClientRect().top + window.pageYOffset; }

  // ---------- matching ----------
  function terms(s) { return norm(s.q).split(/\s+/).filter(Boolean); }
  function matches(d, s, tm, skip) {
    if (skip !== 'shelf' && s.shelf && d._shelf !== s.shelf) return false;
    if (skip !== 'level' && s.level && (s.level === 'core') !== d._core) return false;
    if (skip !== 'kind' && s.kind.length && s.kind.indexOf(d.kind) < 0) return false;
    if (skip !== 'lang' && s.lang) {
      if (s.lang === 'other') { if (d.language === 'English') return false; }
      else if (d.language !== s.lang) return false;
    }
    if (skip !== 'free' && s.free && d.access === 'paywall') return false;
    for (var i = 0; i < tm.length; i++) if (d._hay.indexOf(tm[i]) < 0) return false;
    return true;
  }
  function isOverview(s) { return !s.q.trim() && !s.shelf && !s.level && !s.kind.length && !s.lang && !s.free; }
  function sorter(mode) {
    if (mode === 'new') return function (a, b) { return b.date.localeCompare(a.date) || a._i - b._i; };
    if (mode === 'old') return function (a, b) { return a.date.localeCompare(b.date) || a._i - b._i; };
    if (mode === 'az') return function (a, b) { return norm(a.title_in_english || a.title).localeCompare(norm(b.title_in_english || b.title)); };
    return function (a, b) { return (b._core - a._core) || a.date.localeCompare(b.date) || a._i - b._i; };
  }

  // ---------- drawing ----------
  function $(id) { return document.getElementById(id); }
  function hl(text, tm) {
    text = String(text);
    if (!tm.length) return esc(text);
    var re = new RegExp('(' + tm.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    return text.split(re).map(function (part, i) { return i % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part); }).join('');
  }
  function item(d, tm, showShelf) {
    var code = LANG_CODE[d.language];
    var meta = [hl(d.by, tm), esc(d._year), hl(d.kind, tm)].filter(Boolean);
    if (d.language !== 'English') meta.push('In ' + hl(d.language, tm));
    var h = '<li class="src">';
    h += '<p class="src-tags"><span class="tag ' + (d._core ? 'read' : 'plain') + '">' + esc(d.level) + '</span>';
    if (d._start >= 0 && isOverview(state) === false) h += ' <span class="tag plain">Start here</span>';
    if (d.access === 'paywall') h += ' <span class="tag plain">Paywall</span>';
    h += '</p>';
    h += '<h4><a href="' + esc(d.link) + '" target="_blank" rel="noopener"' + (code ? ' lang="' + code + '" dir="auto"' : '') + '>' + hl(d.title, tm) + '</a> <span class="ext" aria-hidden="true">&nearr;</span><span class="vh"> (opens in a new tab)</span></h4>';
    if (d._other) h += '<p class="src-tr">In English: ' + hl(d.title_in_english, tm) + '</p>';
    h += '<p class="src-m"' + (code ? ' dir="auto"' : '') + '>' + meta.join(' · ') + '</p>';
    h += '<p class="src-d">' + hl(d.description, tm) + '</p>';
    if (showShelf) h += '<p class="src-q">Question: <button type="button" class="linkish" data-shelf="' + d._shelf + '">' + esc(d.shelf) + '</button></p>';
    return h + '</li>';
  }
  function chip(label, key, val) {
    return '<li><button type="button" class="chip" data-remove="' + key + '" data-val="' + esc(val || '') + '"><span class="vh">Remove: </span>' + esc(label) + ' <span aria-hidden="true">&times;</span></button></li>';
  }

  function render() {
    var tm = terms(state);
    var overview = isOverview(state);
    var list = DATA.filter(function (d) { return matches(d, state, tm); });
    var out = '';

    // status line and chips
    var status = overview
      ? '345 sources under seven questions. Each question opens with six to start with.'
      : 'Showing ' + list.length + ' of ' + DATA.length + ' sources';
    $('libStatus').textContent = status;
    var chips = '';
    if (state.q.trim()) chips += chip('Search: ' + state.q.trim(), 'q');
    if (state.shelf) chips += chip('Question: ' + shelfById[state.shelf].name, 'shelf');
    if (state.level) chips += chip(state.level === 'core' ? 'Core reading' : 'Further reading', 'level');
    state.kind.forEach(function (k) { chips += chip('Kind: ' + k, 'kind', k); });
    if (state.lang) chips += chip(state.lang === 'other' ? 'Languages other than English' : 'Language: ' + state.lang, 'lang');
    if (state.free) chips += chip('No paywall', 'free');
    $('libChips').innerHTML = chips;
    $('libClear').hidden = overview;
    $('sortWrap').hidden = overview;
    var nActive = (state.shelf ? 1 : 0) + (state.level ? 1 : 0) + state.kind.length + (state.lang ? 1 : 0) + (state.free ? 1 : 0);
    $('filtersBtn').textContent = nActive ? 'Filters (' + nActive + ' on)' : 'Filters';
    $('filtersDone').textContent = 'Show ' + list.length + (list.length === 1 ? ' source' : ' sources');

    if (overview) {
      SHELVES.forEach(function (sh) {
        var all = DATA.filter(function (d) { return d._shelf === sh.id; });
        var picks = all.filter(function (d) { return d._start >= 0; }).sort(function (a, b) { return a._start - b._start; });
        out += '<section class="shelf" aria-labelledby="h-' + sh.id + '">';
        out += '<p class="shelf-n">Question ' + sh.n + ' of 7</p>';
        out += '<h2 id="h-' + sh.id + '"><button type="button" class="shelf-btn" data-shelf="' + sh.id + '">' + esc(sh.name) + '</button></h2>';
        out += '<p class="shelf-note">' + esc(sh.note) + '</p>';
        out += '<h3 class="sub">Start here</h3><ul class="src-list">' + picks.map(function (d) { return item(d, tm, false); }).join('') + '</ul>';
        out += '<p><button type="button" class="btn" data-shelf="' + sh.id + '">All ' + all.length + ' sources for this question</button></p>';
        out += '</section>';
      });
    } else if (!list.length) {
      out += '<div class="empty"><h2>No sources match</h2><p>Remove one of the filters above, or clear them all.</p><p><button type="button" class="btn" data-clear="1">Clear all and see the seven questions</button></p></div>';
    } else {
      var cmp = sorter(state.sort);
      var groups = state.shelf ? [shelfById[state.shelf]] : SHELVES;
      groups.forEach(function (sh) {
        var part = list.filter(function (d) { return d._shelf === sh.id; }).sort(cmp);
        if (!part.length) return;
        out += '<section class="shelf" aria-labelledby="h-' + sh.id + '">';
        if (state.shelf) {
          out += '<p><button type="button" class="linkish back" data-remove="shelf">&larr; All seven questions</button></p>';
          out += '<p class="shelf-n">Question ' + sh.n + ' of 7</p>';
          out += '<h2 id="h-' + sh.id + '" tabindex="-1">' + esc(sh.name) + '</h2>';
          out += '<p class="shelf-note">' + esc(sh.note) + '</p>';
        } else {
          out += '<h2 id="h-' + sh.id + '"><button type="button" class="shelf-btn" data-shelf="' + sh.id + '">' + esc(sh.name) + '</button> <span class="shelf-count">' + part.length + (part.length === 1 ? ' match' : ' matches') + '</span></h2>';
        }
        if (!state.sort && !state.level) {
          var core = part.filter(function (d) { return d._core; }), more = part.filter(function (d) { return !d._core; });
          if (core.length) out += '<h3 class="sub">Core reading (' + core.length + ')</h3><ul class="src-list">' + core.map(function (d) { return item(d, tm, false); }).join('') + '</ul>';
          if (more.length) out += '<h3 class="sub">Further reading (' + more.length + ')</h3><ul class="src-list">' + more.map(function (d) { return item(d, tm, false); }).join('') + '</ul>';
        } else {
          out += '<ul class="src-list">' + part.map(function (d) { return item(d, tm, false); }).join('') + '</ul>';
        }
        out += '</section>';
      });
    }
    $('results').innerHTML = out;
    facets(tm);
  }

  // Counts beside every choice: how many sources you would see if you picked it.
  function facets(tm) {
    function tally(skip, key) {
      var m = {}, n = 0;
      DATA.forEach(function (d) { if (matches(d, state, tm, skip)) { n++; var v = key(d); m[v] = (m[v] || 0) + 1; } });
      m._all = n; return m;
    }
    var bs = tally('shelf', function (d) { return d._shelf; });
    setCount('shelf', '', bs._all);
    SHELVES.forEach(function (s) { setCount('shelf', s.id, bs[s.id] || 0); });
    var sel = $('shelfSel');
    sel.options[0].textContent = 'All seven questions (' + bs._all + ')';
    SHELVES.forEach(function (s, i) { sel.options[i + 1].textContent = s.n + '. ' + s.name + ' (' + (bs[s.id] || 0) + ')'; });
    var bl = tally('level', function (d) { return d._core ? 'core' : 'further'; });
    setCount('level', '', bl._all); setCount('level', 'core', bl.core || 0); setCount('level', 'further', bl.further || 0);
    var bk = tally('kind', function (d) { return d.kind; });
    KINDS.forEach(function (k) { setCount('kind', k, bk[k] || 0); });
    var bg = tally('lang', function (d) { return d.language; });
    var ls = $('langSel'), other = bg._all - (bg.English || 0);
    ls.options[0].textContent = 'All languages (' + bg._all + ')';
    ls.options[1].textContent = 'Languages other than English (' + other + ')';
    ls.options[2].textContent = 'English (' + (bg.English || 0) + ')';
    LANGS.forEach(function (l, i) { ls.options[i + 3].textContent = l + ' (' + (bg[l] || 0) + ')'; });
    var bf = tally('free', function (d) { return d.access === 'paywall' ? 'pay' : 'free'; });
    $('freeCount').textContent = bf.free || 0;
  }
  function setCount(group, val, n) {
    var el = document.querySelector('[data-count="' + group + ':' + (window.CSS && CSS.escape ? CSS.escape(val) : val) + '"]');
    if (el) { el.textContent = n; var row = el.closest('label'); if (row) row.classList.toggle('none', n === 0); }
  }

  // ---------- controls ----------
  function build() {
    var h = '<label class="opt"><input type="radio" name="shelf" value="" checked><span>All seven questions</span><b data-count="shelf:"></b></label>';
    SHELVES.forEach(function (s) { h += '<label class="opt"><input type="radio" name="shelf" value="' + s.id + '"><span>' + esc(s.name) + '</span><b data-count="shelf:' + s.id + '"></b></label>'; });
    $('shelfOpts').innerHTML = h;
    h = '<option value="">All seven questions</option>';
    SHELVES.forEach(function (s) { h += '<option value="' + s.id + '">' + esc(s.name) + '</option>'; });
    $('shelfSel').innerHTML = h;
    h = '';
    KINDS.forEach(function (k) { h += '<label class="opt"><input type="checkbox" name="kind" value="' + esc(k) + '"><span>' + esc(k) + '</span><b data-count="kind:' + esc(k) + '"></b></label>'; });
    $('kindOpts').innerHTML = h;
    h = '<option value="">All languages</option><option value="other">Languages other than English</option><option value="English">English</option>';
    LANGS.forEach(function (l) { h += '<option value="' + esc(l) + '">' + esc(l) + '</option>'; });
    $('langSel').innerHTML = h;
    h = '';
    Object.keys(SORTS).forEach(function (k) { h += '<option value="' + k + '">' + SORTS[k] + '</option>'; });
    $('sortSel').innerHTML = h;
  }
  function syncControls() {
    if ($('libSearch').value.trim() !== state.q.trim()) $('libSearch').value = state.q;
    $('searchX').hidden = !state.q;
    Array.prototype.forEach.call(document.querySelectorAll('input[name="shelf"]'), function (r) { r.checked = r.value === state.shelf; });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="level"]'), function (r) { r.checked = r.value === state.level; });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="kind"]'), function (c) { c.checked = state.kind.indexOf(c.value) >= 0; });
    $('shelfSel').value = state.shelf;
    $('langSel').value = state.lang;
    $('freeBox').checked = state.free;
    $('sortSel').value = state.sort;
  }
  function toTop(focusId) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, top0() - 90), behavior: reduce ? 'auto' : 'smooth' });
    var el = focusId && $(focusId);
    if (el) el.focus({ preventScroll: true });
  }

  var panel = $('filters'), typing = null;
  function closePanel() { panel.classList.remove('open'); document.body.classList.remove('lock'); $('filtersBtn').setAttribute('aria-expanded', 'false'); }

  function wire() {
    $('libSearch').addEventListener('input', function () {
      var was = state.q.trim();
      state.q = this.value;
      $('searchX').hidden = !state.q;
      clearTimeout(typing);
      typing = setTimeout(function () { commit(!was && !!state.q.trim()); }, 140);
    });
    $('libSearch').addEventListener('keydown', function (e) { if (e.key === 'Escape' && this.value) { e.preventDefault(); state.q = ''; commit(true); } });
    $('searchForm').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(typing); commit(false); toTop(); });
    $('searchX').addEventListener('click', function () { state.q = ''; commit(true); $('libSearch').focus(); });

    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'shelf') state.shelf = t.value;
      else if (t.name === 'level') state.level = t.value;
      else if (t.name === 'kind') { state.kind = Array.prototype.map.call(document.querySelectorAll('input[name="kind"]:checked'), function (c) { return c.value; }); }
      else if (t.id === 'langSel') state.lang = t.value;
      else if (t.id === 'freeBox') state.free = t.checked;
      else return;
      commit(true);
      if (!panel.classList.contains('open') && window.pageYOffset > top0()) toTop();
    });
    $('shelfSel').addEventListener('change', function () { state.shelf = this.value; commit(true); });
    $('sortSel').addEventListener('change', function () { state.sort = this.value; commit(true); });
    $('libClear').addEventListener('click', function () { state = blank(); commit(true); $('libSearch').focus(); });
    $('panelClear').addEventListener('click', function () { var q = state.q; state = blank(); state.q = q; commit(true); });

    $('libChips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-remove]'); if (!b) return;
      remove(b.getAttribute('data-remove'), b.getAttribute('data-val'));
      $('libStatus').focus();
    });
    $('results').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-clear')) { state = blank(); commit(true); toTop(); return; }
      if (b.hasAttribute('data-remove')) { remove(b.getAttribute('data-remove')); toTop(); return; }
      var id = b.getAttribute('data-shelf');
      if (id) { state.shelf = id; commit(true); toTop('h-' + id); }
    });

    $('filtersBtn').addEventListener('click', function () {
      panel.classList.add('open'); document.body.classList.add('lock'); this.setAttribute('aria-expanded', 'true');
      $('filtersH').focus();
    });
    $('filtersDone').addEventListener('click', function () { closePanel(); toTop(); $('filtersBtn').focus({ preventScroll: true }); });
    $('filtersClose').addEventListener('click', function () { closePanel(); $('filtersBtn').focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) { closePanel(); $('filtersBtn').focus(); } });

    var up = $('toTop');
    up.addEventListener('click', function () { toTop(); $('libSearch').focus({ preventScroll: true }); });
    window.addEventListener('scroll', function () { up.hidden = window.pageYOffset < top0() + 900; }, { passive: true });
  }
  function remove(key, val) {
    if (key === 'q') state.q = '';
    else if (key === 'shelf') state.shelf = '';
    else if (key === 'level') state.level = '';
    else if (key === 'kind') state.kind = state.kind.filter(function (k) { return k !== val; });
    else if (key === 'lang') state.lang = '';
    else if (key === 'free') state.free = false;
    commit(true);
  }

  if (!DATA.length) { $('results').innerHTML = '<p>The list of sources did not load.</p>'; return; }
  build(); wire();
  var first = parse(location.hash);
  state = first || blank();
  current = first ? serialize(state) : null;   // keep #how and #stand untouched on arrival
  if (!first) current = serialize(state);
  syncControls(); render();
  if (first && !isOverview(state)) window.scrollTo(0, Math.max(0, top0() - 12));   // a link to one question lands on its list
  window.gwLibrary = { state: function () { return state; }, data: DATA };
})();
