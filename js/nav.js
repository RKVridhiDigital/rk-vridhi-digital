/* ============================================================
   nav.js — single source of navigation behaviour for every page
   that uses the main header (#siteHeader). Replaces the three
   separate implementations that used to live in main.js and the
   homepage's inline script.

   Desktop (mouse):  hover opens a dropdown (CSS handles this, with a
                     hover "bridge" so the pointer can cross the gap);
                     clicking the toggle follows its link to the hub page.
   Touch / tablet:   first tap opens the dropdown, second tap follows the link.
   Keyboard:         focus-within opens it; Escape closes it and returns focus.
   Mobile drawer:    hamburger, overlay, close button, accordion groups.
   ============================================================ */
(function () {
  'use strict';

  var header = document.getElementById('siteHeader');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- header scroll state ---------- */
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 30); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- mobile drawer ---------- */
  var hamburger = document.getElementById('hamburgerBtn');
  var closeBtn  = document.getElementById('menuCloseBtn');
  var drawer    = document.getElementById('mobileMenu');
  var overlay   = document.getElementById('menuOverlay');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    if (overlay) overlay.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (hamburger) {
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (open && closeBtn) closeBtn.focus();
    if (!open && hamburger && document.activeElement && drawer.contains(document.activeElement)) hamburger.focus();
  }
  if (hamburger) hamburger.addEventListener('click', function () { setDrawer(true); });
  if (closeBtn)  closeBtn.addEventListener('click', function () { setDrawer(false); });
  if (overlay)   overlay.addEventListener('click', function () { setDrawer(false); });
  if (drawer) {
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setDrawer(false); });
    });
    /* accordion groups inside the drawer (Automation, Business Services) */
    drawer.querySelectorAll('.mobile-drop-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.closest('.mobile-drop');
        var open = !group.classList.contains('open');
        drawer.querySelectorAll('.mobile-drop.open').forEach(function (g) {
          if (g !== group) {
            g.classList.remove('open');
            var t = g.querySelector('.mobile-drop-toggle');
            if (t) t.setAttribute('aria-expanded', 'false');
          }
        });
        group.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  }
  /* leaving the mobile breakpoint with the drawer open must not leave the page locked */
  window.matchMedia('(min-width: 1101px)').addEventListener('change', function (e) {
    if (e.matches) setDrawer(false);
  });

  /* ---------- desktop dropdowns ---------- */
  var drops = Array.prototype.slice.call(document.querySelectorAll('.nav-links .nav-drop'));

  function setDrop(drop, open) {
    drop.classList.toggle('open', open);
    var t = drop.querySelector('.nav-drop-toggle');
    if (t) t.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeAll(except) {
    drops.forEach(function (d) { if (d !== except) setDrop(d, false); });
  }

  drops.forEach(function (drop) {
    var toggle = drop.querySelector('.nav-drop-toggle');
    if (!toggle) return;
    toggle.setAttribute('aria-haspopup', 'true');
    toggle.setAttribute('aria-expanded', 'false');

    /* Touch devices have no hover: first tap opens, second tap navigates. */
    toggle.addEventListener('click', function (e) {
      if (finePointer.matches) return;                 /* mouse: just follow the link */
      if (!drop.classList.contains('open')) {
        e.preventDefault();
        closeAll(drop);
        setDrop(drop, true);
      }
    });

    /* Mouse: keep aria-expanded honest and make sure only one menu is ever shown. */
    drop.addEventListener('mouseenter', function () {
      if (!finePointer.matches) return;
      closeAll(drop);
      drop.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'true');
    });
    drop.addEventListener('mouseleave', function () {
      if (!finePointer.matches) return;
      toggle.setAttribute('aria-expanded', 'false');
    });

    /* Keyboard: ArrowDown from the toggle moves into the menu. */
    drop.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(drop.querySelectorAll('.nav-drop-menu a'));
      var idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDrop(drop, true);
        (items[idx + 1] || items[0]).focus();
      } else if (e.key === 'ArrowUp' && idx > -1) {
        e.preventDefault();
        (items[idx - 1] || toggle).focus();
      }
    });
  });

  document.addEventListener('click', function (e) {
    drops.forEach(function (d) { if (!d.contains(e.target)) setDrop(d, false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openDrop = drops.filter(function (d) { return d.classList.contains('open') || d.matches(':focus-within, :hover'); })[0];
    closeAll();
    if (openDrop) {
      var t = openDrop.querySelector('.nav-drop-toggle');
      if (t) t.focus();
      openDrop.classList.add('esc');           /* suppress hover/:focus-within reopen until the user moves on */
      if (document.activeElement && openDrop.contains(document.activeElement)) { /* keep focus on toggle, release when it leaves */ }
      var clear = function () {
        if (openDrop.contains(document.activeElement) || openDrop.matches(':hover')) return;
        openDrop.classList.remove('esc');
        openDrop.removeEventListener('mouseleave', clear); openDrop.removeEventListener('focusout', clear);
      };
      openDrop.addEventListener('mouseleave', function(){ setTimeout(clear,0); });
      openDrop.addEventListener('focusout', function(){ setTimeout(clear,0); });
    }
    setDrawer(false);
  });

  /* ---------- footer year (all pages use #year) ---------- */
  var y = document.getElementById('year');
  if (y && !y.textContent.trim()) y.textContent = new Date().getFullYear();
})();
