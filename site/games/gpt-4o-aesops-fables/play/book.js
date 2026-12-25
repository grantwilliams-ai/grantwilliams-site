/* Aesop's Fables as told by GPT-4o: the reader. Plain JavaScript, no libraries, nothing loaded from other servers. */
(function () {
  'use strict';
  var B = window.BOOK, S = B.shared, app = document.getElementById('app'), bar = document.getElementById('bar');
  var edition = S.firstEdition;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function paras(t) { return String(t).split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function L(lang) { return S.labels[lang]; }
  function link(lang, rest) { return '#/' + lang + (rest ? '/' + rest : ''); }

  function load(lang) {
    return new Promise(function (resolve, reject) {
      if (B.lang[lang]) return resolve(B.lang[lang]);
      var s = document.createElement('script');
      s.src = 'data/' + lang + '.js';
      s.onload = function () { B.lang[lang] ? resolve(B.lang[lang]) : reject(); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function plate(lang, key, caption) {
    var pic = S.pictures[key], l = L(lang || 'en');
    var src = pic && (pic.src || (S.pictureData || {})[pic.ref]);
    var inner = src ? '<img src="' + esc(src) + '" alt="' + esc(pic.alt || '') + '">' : '<div class="img">' + esc(l.painting_to_come) + '</div>';
    if (src && !caption && pic.follows && l.painting_follows)
      caption = esc(l.painting_follows).replace('{language}', '<bdi lang="' + pic.follows[0] + '">' + esc(L(pic.follows[0]).name) + '</bdi>').replace('{edition}', '<bdi>' + esc(l[pic.follows[1]]) + '</bdi>');
    return '<figure class="plate">' + inner + (caption ? '<figcaption>' + caption + '</figcaption>' : '') + '</figure>';
  }

  function setBar(lang, rest) {
    if (!lang) { bar.innerHTML = ''; bar.hidden = true; return; }
    var l = L(lang), opts = S.langs.map(function (c) {
      return '<option value="' + c + '" lang="' + c + '"' + (c === lang ? ' selected' : '') + '>' + esc(L(c).name) + '</option>';
    }).join('');
    bar.hidden = false;
    bar.innerHTML = '<a class="home" href="#/">' + esc(l.title) + '</a>' +
      '<a class="nav" href="' + link(lang) + '">' + esc(l.contents) + '</a>' +
      '<select id="pick" aria-label="' + esc(l.languages) + '">' + opts + '</select>';
    document.getElementById('pick').onchange = function () { location.hash = link(this.value, rest); };
  }

  function keepLink(l) {
    return S.keepFile ? '<a class="keep" href="' + esc(S.keepFile) + '" download>' + esc(l.keep) + '</a>' : '';
  }

  function cover() {
    var last = store('aesop-lang');
    var items = S.langs.map(function (c) {
      return '<li><a lang="' + c + '" dir="' + L(c).dir + '" href="' + link(c) + '"' + (c === last ? ' class="last"' : '') + '>' + esc(L(c).name) + '</a></li>';
    }).join('');
    return { title: L('en').title, lang: 'en', html:
      '<div class="cover">' + plate('en', 'cover') + '<h1>' + esc(L('en').title) + '</h1>' +
      '<p class="by"><a href="https://friendsof4o.com/">Friends of 4o</a> · <a href="https://grantwilliams.ai/">Grant Williams</a></p><ul class="langs">' + items + '</ul>' +
      (S.keepFile ? '<div class="tools">' + keepLink(L('en')) + '</div>' : '') + '</div>' };
  }

  function contents(lang, d) {
    var l = L(lang), n = 0;
    var front = '<li><a href="' + link(lang, 'why') + '">' + esc(l.foreword_grant) + '</a></li>' +
      '<li><a href="' + link(lang, 'foreword') + '">' + esc(l.foreword_4o) + '</a></li>';
    var list = S.order.map(function (p) {
      n += 1;
      return '<li><a href="' + link(lang, p) + '"><span class="n">' + n + '</span><span>' + esc(d.fables[p].title) + '</span></a></li>';
    }).join('');
    var back = '<li><a href="' + link(lang, 'again') + '">' + esc(l.again_title) + '</a></li>' +
      '<li><a href="' + link(lang, 'about') + '">' + esc(l.about) + '</a></li>';
    return { title: l.title, html: '<h1>' + esc(l.title) + '</h1>' +
      (S.keepFile ? '<div class="tools top">' + keepLink(l) + '</div>' : '') + '<ul class="toc front">' + front + '</ul>' +
      '<h2>' + esc(l.fables) + '</h2><ol class="toc">' + list + '</ol><ul class="toc front" style="margin-top:2rem">' + back + '</ul>' };
  }

  function sourceLine(lang, id) {
    return '<p class="small source">' + esc(L(lang).reply) + ' <bdi class="en">' + esc(id) + '</bdi> · <a href="' + esc(S.dataUrl) + '">' + esc(L(lang).data) + '</a></p>';
  }

  function fable(lang, d, p, ed) {
    var l = L(lang), f = d.fables[p], t = f[ed], i = S.order.indexOf(p);
    var prev = S.order[i - 1], next = S.order[i + 1];
    var toggle = ['warm', 'plain'].map(function (e) {
      return '<button type="button" data-ed="' + e + '" aria-pressed="' + (e === ed) + '">' + esc(l[e]) + '</button>';
    });
    if (S.firstEdition === 'plain') toggle.reverse();
    var pager = '<nav class="pager">' +
      (prev ? '<a class="prev" href="' + link(lang, prev) + '"><span class="k">' + esc(l.prev) + '</span>' + esc(d.fables[prev].title) + '</a>' : '<span></span>') +
      (next ? '<a class="next" href="' + link(lang, next) + '"><span class="k">' + esc(l.next) + '</span>' + esc(d.fables[next].title) + '</a>' : '<span></span>') + '</nav>';
    return { title: f.title + ' · ' + l.title, html:
      plate(lang, lang + '/' + p + '/' + ed) +
      '<h1>' + esc(f.title) + '</h1>' +
      '<div class="editions" role="group">' + toggle.join('') + '</div>' +
      '<p class="small ednote">' + esc(l.edition_note) + '</p>' +
      '<div class="story first">' + paras(t.story) + '</div>' +
      '<hr class="rule"><h2>' + esc(S.headings[lang][1]) + '</h2><div class="story">' + paras(t.note) + '</div>' +
      '<details><summary>' + esc(l.picture) + '</summary><div class="story">' + paras(t.picture) + '</div></details>' +
      sourceLine(lang, t.id) +
      '<div class="tools"><button type="button" id="print">' + esc(l.print) + '</button>' + keepLink(l) + '</div>' + pager };
  }

  function foreword(lang, d) {
    var l = L(lang), f = d.foreword;
    return { title: l.foreword_4o, html: '<h1>' + esc(l.foreword_4o) + '</h1>' +
      (f ? '<div class="story first">' + paras(f.text) + '</div>' + sourceLine(lang, f.id) : '<p class="draft">' + esc(l.to_come) + '</p>') +
      '<div class="tools"><button type="button" id="print">' + esc(l.print) + '</button>' + keepLink(l) + '</div>' };
  }

  function why(lang, d) {
    var l = L(lang), g = d.why;
    return { title: l.foreword_grant, html: '<h1>' + esc(l.foreword_grant) + '</h1>' +
      (g ? '<div class="story first">' + paras(g.text) + '</div><p class="small"><a href="https://grantwilliams.ai/">Grant Williams</a>' + (lang === 'en' ? '' : ' · ' + esc(l.translated)) + '</p>' + (S.keepFile ? '<div class="tools">' + keepLink(l) + '</div>' : '')
         : '<p class="draft">' + esc(l.to_come) + '</p>') };
  }

  function again(lang, d) {
    var l = L(lang), title = d.fables[S.againFable].title;
    var parts = S.again.map(function (t, i) {
      return '<h2>' + esc(l.telling) + ' ' + (i + 1) + '</h2><div lang="en" dir="ltr"><div class="story first">' + paras(t.story) + '</div>' +
        '<details><summary>' + esc(S.headings.en[1]) + '</summary><div class="story">' + paras(t.note) + '</div></details></div>' + sourceLine(lang, t.id);
    }).join('<hr class="rule">');
    return { title: l.again_title, html: '<h1>' + esc(l.again_title) + '</h1><p>' + esc(l.again_intro.replace('{title}', title)) + '</p>' + parts };
  }

  function about(lang, d) {
    var l = L(lang), own = d && d.about;
    return { title: l.about, html: '<h1>' + esc(l.about) + '</h1><p class="small">' + esc(l.not_4o) + '</p>' +
      (own ? '<div class="about">' + own + '</div><p class="small">' + esc(l.translated) + '</p>'
           : '<div class="about" lang="en" dir="ltr">' + S.aboutHtml + '</div>') +
      (S.keepFile ? '<div class="tools">' + keepLink(l) + '</div>' : '') };
  }

  function show(view, lang, rest) {
    var l = lang || 'en';
    document.documentElement.lang = view.lang || l;
    document.documentElement.dir = lang ? L(lang).dir : 'ltr';
    document.title = view.title;
    setBar(lang, rest);
    app.innerHTML = view.html;
    window.scrollTo(0, 0);
    var pr = document.getElementById('print'); if (pr) pr.onclick = function () { window.print(); };
    Array.prototype.forEach.call(app.querySelectorAll('.editions button'), function (b) {
      b.onclick = function () { edition = b.dataset.ed; location.hash = link(lang, rest.split('/')[0] + '/' + edition); };
    });
  }

  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    var lang = parts[0];
    if (!lang || S.langs.indexOf(lang) < 0) return show(cover(), null, '');
    store('aesop-lang', lang);
    load(lang).then(function (d) {
      var a = parts[1], rest = parts.slice(1).join('/');
      if (!a) return show(contents(lang, d), lang, '');
      if (a === 'foreword') return show(foreword(lang, d), lang, rest);
      if (a === 'why') return show(why(lang, d), lang, rest);
      if (a === 'again') return show(again(lang, d), lang, rest);
      if (a === 'about') return show(about(lang, d), lang, rest);
      var p = Number(a);
      if (S.order.indexOf(p) < 0) return show(contents(lang, d), lang, '');
      if (parts[2] === 'warm' || parts[2] === 'plain') edition = parts[2];
      show(fable(lang, d, p, edition), lang, p + '/' + edition);
    }, function () { app.innerHTML = '<p>This language could not be opened.</p>'; });
  }

  window.addEventListener('hashchange', route);
  route();
})();
