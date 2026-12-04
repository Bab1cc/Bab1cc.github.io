/* Ognjen Babic: portfolio interactions.
   Everything here is progressive enhancement: without JavaScript the page
   still shows all content, with the clean headline and a working email link. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  /* Runs cb once when el is at least `threshold` visible.
     For tall elements pass threshold 0 and a rootMargin instead, because
     a tall element may never be 35% on screen at once (e.g. on phones). */
  function whenVisible(el, cb, threshold, rootMargin) {
    if (!hasIO) { cb(); return function () {}; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { io.disconnect(); cb(); }
      });
    }, { threshold: threshold == null ? 0.35 : threshold, rootMargin: rootMargin || '0px' });
    io.observe(el);
    return function () { io.disconnect(); };
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Belgrade local time ---------- */
  (function clock() {
    var clockWrap = document.querySelector('.hero-clock');
    var timeEl = document.querySelector('[data-clock]');
    var utcEls = document.querySelectorAll('[data-utc]');
    if (!clockWrap || !timeEl || !window.Intl) return;

    var timeFmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Belgrade', hour: '2-digit', minute: '2-digit', hour12: false
    });

    function offsetLabel(now) {
      // Belgrade is UTC+1 in winter and UTC+2 in summer; show the one in effect.
      try {
        var parts = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Europe/Belgrade', timeZoneName: 'shortOffset'
        }).formatToParts(now);
        var tz = parts.find(function (p) { return p.type === 'timeZoneName'; });
        if (tz && /^GMT[+-]\d/.test(tz.value)) return tz.value.replace('GMT', 'UTC');
      } catch (e) { /* older browsers: keep the label in the HTML */ }
      return null;
    }

    function tick() {
      var now = new Date();
      timeEl.textContent = timeFmt.format(now);
      var label = offsetLabel(now);
      if (label) utcEls.forEach(function (el) { el.textContent = label; });
    }

    tick();
    clockWrap.hidden = false;
    setInterval(tick, 20000);
  })();

  /* ---------- Header: border on scroll, mobile menu, current section ---------- */
  (function header() {
    var headerEl = document.querySelector('.site-header');
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!headerEl || !nav) return;

    function onScroll() { headerEl.classList.toggle('is-scrolled', window.scrollY > 8); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    function setOpen(open) {
      if (!toggle) return;
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
      });
      nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) setOpen(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
          toggle.focus();
        }
      });
      document.addEventListener('click', function (e) {
        if (!headerEl.contains(e.target)) setOpen(false);
      });
      window.matchMedia('(min-width: 48em)').addEventListener('change', function (mq) {
        if (mq.matches) setOpen(false);
      });
    }

    // Underline the nav link of the section in the middle of the screen.
    if (!hasIO) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var watched = ['top', 'work', 'process', 'about', 'contact']
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        var link = byId[entry.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    watched.forEach(function (el) { spy.observe(el); });
  })();

  /* ---------- Hero: the headline gets "cleaned" cell by cell ---------- */
  (function hero() {
    var title = document.querySelector('.title-anim');
    var status = document.querySelector('.hero-status');
    if (!title) return;

    if (!root.classList.contains('hero-pending')) {
      // Reduced motion, or the safety net already showed the clean headline.
      if (status) status.hidden = true;
      return;
    }
    clearTimeout(window.__heroFailsafe);

    var words = Array.prototype.slice.call(title.querySelectorAll('.w'));
    var cursor = title.querySelector('.cell-cursor');
    var PAD = 5;

    function place(word, instant) {
      if (instant) cursor.style.transition = 'none';
      cursor.style.width = (word.offsetWidth + PAD * 2) + 'px';
      cursor.style.height = (word.offsetHeight + PAD * 2) + 'px';
      cursor.style.transform = 'translate(' + (word.offsetLeft - PAD) + 'px,' + (word.offsetTop - PAD) + 'px)';
      if (instant) {
        void cursor.offsetWidth; // apply the position before turning transitions back on
        cursor.style.transition = '';
      }
    }

    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();

    Promise.race([fontsReady, wait(1500)])
      .then(function () {
        words.forEach(function (w) { w.classList.add('is-dirty'); });
        root.classList.remove('hero-pending');
        return wait(650);
      })
      .then(function () {
        place(words[0], true);
        cursor.classList.add('is-visible');
        return wait(320);
      })
      .then(function () {
        // Visit each messy cell in order and fix it.
        return words.reduce(function (chain, word, i) {
          return chain.then(function () {
            if (i > 0) { place(word); return wait(360); }
          }).then(function () {
            word.classList.remove('is-dirty');
            word.classList.add('is-fixed');
            place(word); // the clean word has a different width
            setTimeout(function () { word.classList.remove('is-fixed'); }, 750);
            return wait(300);
          });
        }, Promise.resolve());
      })
      .then(function () { return wait(350); })
      .then(function () {
        cursor.classList.remove('is-visible');
        if (status) status.classList.add('is-shown');
      })
      .catch(function () {
        words.forEach(function (w) { w.classList.remove('is-dirty', 'is-fixed'); });
        root.classList.remove('hero-pending');
      });
  })();

  /* ---------- Mini SQL Engine: result rows stream out ---------- */
  (function sqlStream() {
    var term = document.querySelector('.terminal.stream');
    if (!term) return;
    var lines = Array.prototype.slice.call(term.querySelectorAll('.t-out'));
    var rerun = document.querySelector('[data-rerun]');
    var running = false;

    function showAll() { lines.forEach(function (l) { l.classList.add('is-shown'); }); }

    function run() {
      if (running) return;
      if (reduceMotion) { showAll(); return; }
      running = true;
      lines.forEach(function (l) { l.classList.remove('is-shown'); });
      lines.reduce(function (chain, line) {
        return chain.then(function () { line.classList.add('is-shown'); return wait(170); });
      }, wait(400)).then(function () { running = false; });
    }

    if (reduceMotion) showAll();
    else whenVisible(term, run, 0.5);

    if (rerun) {
      rerun.hidden = false;
      rerun.addEventListener('click', run);
    }
  })();

  /* ---------- Excel Data Cleaner: before/after table ---------- */
  (function cleanDemo() {
    var demo = document.querySelector('[data-clean-demo]');
    if (!demo) return;
    var cells = Array.prototype.slice.call(demo.querySelectorAll('[data-raw]'));
    var button = demo.querySelector('[data-toggle-clean]');
    var stateLabel = demo.querySelector('[data-sheet-state]');
    var state = 'clean';
    var busy = false;

    function columnOf(cell) {
      var c = cell.closest('th, td');
      return c ? c.cellIndex : 0;
    }

    function updateUI() {
      if (stateLabel) stateLabel.textContent = state === 'clean' ? 'Cleaned rows' : 'Raw rows';
      if (button) button.textContent = state === 'clean' ? 'Show raw export' : 'Run the cleaner';
    }

    function showRaw() {
      cells.forEach(function (c) {
        c.textContent = c.getAttribute('data-raw');
        c.classList.remove('is-fixed');
        c.classList.add('is-raw');
      });
      state = 'raw';
      updateUI();
    }

    function clean() {
      if (busy) return Promise.resolve();
      busy = true;
      if (button) button.disabled = true;

      // Sweep left to right, one column at a time.
      var columns = {};
      cells.forEach(function (c) {
        var col = columnOf(c);
        (columns[col] = columns[col] || []).push(c);
      });
      var order = Object.keys(columns).map(Number).sort(function (a, b) { return a - b; });
      var step = reduceMotion ? 0 : 170;

      return order.reduce(function (chain, col) {
        return chain.then(function () {
          columns[col].forEach(function (c) {
            c.textContent = c.getAttribute('data-clean');
            c.classList.remove('is-raw');
            c.classList.add('is-fixed');
            setTimeout(function () { c.classList.remove('is-fixed'); }, reduceMotion ? 0 : 900);
          });
          return wait(step);
        });
      }, Promise.resolve()).then(function () {
        state = 'clean';
        updateUI();
        busy = false;
        if (button) button.disabled = false;
      });
    }

    if (button) {
      button.hidden = false;
      button.addEventListener('click', function () {
        if (state === 'clean') showRaw();
        else clean();
      });
    }

    if (!reduceMotion) {
      showRaw();
      whenVisible(demo, function () { wait(500).then(clean); }, 0.6);
    }
    updateUI();
  })();

  /* ---------- Case study tabs ---------- */
  (function caseTabs() {
    var tablist = document.querySelector('[role="tablist"]');
    if (!tablist) return;
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var stopWatching = function () {};

    function draw(panel) {
      panel.classList.remove('is-drawn');
      void panel.offsetWidth; // restart the transition
      requestAnimationFrame(function () { panel.classList.add('is-drawn'); });
    }

    function select(tab, opts) {
      opts = opts || {};
      var panel;
      tabs.forEach(function (t, i) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
        if (on) panel = panels[i];
        else panels[i].classList.remove('is-drawn');
      });
      if (opts.focus) tab.focus();
      stopWatching();
      if (reduceMotion) { panel.classList.add('is-drawn'); return; }
      if (opts.drawWhenVisible) {
        // Draw once the top of the panel is in the upper three quarters of the screen.
        stopWatching = whenVisible(panel, function () { draw(panel); }, 0, '0px 0px -25% 0px');
      }
      else draw(panel);
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, { focus: true }); }
      });
    });

    // "Read the case study" links on the project cards open the matching tab.
    document.querySelectorAll('[data-case]').forEach(function (link) {
      link.addEventListener('click', function () {
        var tab = document.getElementById('tab-' + link.getAttribute('data-case'));
        if (tab) select(tab, { drawWhenVisible: true });
      });
    });

    // Draw the first case study the first time the section comes into view.
    var current = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    select(current, { drawWhenVisible: true });
  })();

  /* ---------- Copy email ---------- */
  (function copyEmail() {
    var btn = document.querySelector('[data-copy]');
    var status = document.querySelector('.copy-status');
    if (!btn) return;
    btn.hidden = false;
    var resetTimer;

    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
    }

    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var attempt = (navigator.clipboard && window.isSecureContext)
        ? navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); })
        : fallbackCopy(text);

      attempt.then(function () {
        btn.textContent = 'Copied';
        if (status) status.textContent = 'Email address copied.';
      }, function () {
        if (status) status.textContent = 'Copying didn\'t work here. Select the address above and copy it.';
      }).then(function () {
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          btn.textContent = 'Copy email';
          if (status) status.textContent = '';
        }, 3000);
      });
    });
  })();

  /* ---------- Contact form ---------- */
  (function contactForm() {
    var form = document.querySelector('.contact-form');
    if (!form) return;
    var statusEl = form.querySelector('.form-status');
    var submit = form.querySelector('[type="submit"]');
    var to = form.getAttribute('data-email');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var rules = {
      name: function (v) { return v ? '' : 'Enter your name.'; },
      email: function (v) {
        if (!v) return 'Enter your email address.';
        return EMAIL_RE.test(v) ? '' : 'Enter an email address like name@example.com.';
      },
      message: function (v) { return v ? '' : 'Write a message.'; }
    };

    function check(field) {
      var msg = rules[field.name](field.value.trim());
      var errorEl = document.getElementById(field.getAttribute('aria-describedby'));
      if (msg) {
        field.setAttribute('aria-invalid', 'true');
        errorEl.textContent = msg;
        errorEl.hidden = false;
      } else {
        field.removeAttribute('aria-invalid');
        errorEl.textContent = '';
        errorEl.hidden = true;
      }
      return !msg;
    }

    var fields = Object.keys(rules).map(function (name) { return form.elements[name]; });

    fields.forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') check(field);
      });
      field.addEventListener('blur', function () {
        if (field.value.trim()) check(field);
      });
    });

    function setStatus(text, kind) {
      statusEl.textContent = text;
      statusEl.classList.toggle('is-ok', kind === 'ok');
      statusEl.classList.toggle('is-error', kind === 'error');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var invalid = fields.filter(function (f) { return !check(f); });
      if (invalid.length) {
        invalid[0].focus();
        setStatus('', null);
        return;
      }

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();

      // Bots fill the hidden field; quietly ignore them.
      if (form.elements._gotcha && form.elements._gotcha.value) {
        setStatus('Message sent. Thanks for reaching out.', 'ok');
        form.reset();
        return;
      }

      var endpoint = (form.getAttribute('data-endpoint') || '').trim();

      if (!endpoint) {
        // No form service set up: open the visitor's email app with everything filled in.
        var subject = 'Portfolio message from ' + name;
        var body = message + '\n\n' + name + '\n' + email;
        window.location.href = 'mailto:' + to +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(body);
        setStatus('Your email app should open with the message ready to send. If it doesn\'t, email ' + to + ' directly.', 'ok');
        return;
      }

      var data = new FormData(form);
      data.append('_subject', 'Portfolio message from ' + name);
      submit.disabled = true;
      submit.textContent = 'Sending…';
      setStatus('', null);

      fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          setStatus('Message sent. Thanks for reaching out.', 'ok');
          form.reset();
        })
        .catch(function () {
          setStatus('The message didn\'t send. Please email ' + to + ' directly.', 'error');
        })
        .then(function () {
          submit.disabled = false;
          submit.textContent = 'Send message';
        });
    });
  })();
})();
