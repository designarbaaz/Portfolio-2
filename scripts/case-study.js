/* ==========================================================================
   KAJARIA CASE STUDY — INTERACTIVE CONTROLS
   1. Before / After / Side-by-Side decision toggles
   2. 3-Tab PDP Iteration Archive switcher
   3. Click-to-enlarge Lightbox for annotated screens
   ========================================================================== */

(function () {
  'use strict';

  /* --- 1. Decision Story Before / After Switcher --- */
  function initDecisionCompare() {
    var groups = document.querySelectorAll('[data-compare-group]');
    groups.forEach(function (group) {
      var stage = group.querySelector('[data-compare-stage]');
      var buttons = group.querySelectorAll('[data-compare-mode]');
      var panels = group.querySelectorAll('[data-compare-panel]');
      if (!stage || !buttons.length || !panels.length) return;

      function applyMode(mode) {
        buttons.forEach(function (btn) {
          var active = btn.getAttribute('data-compare-mode') === mode;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        stage.classList.toggle('is-side-by-side', mode === 'both');

        panels.forEach(function (panel) {
          var which = panel.getAttribute('data-compare-panel');
          var show = mode === 'both' || which === mode;
          panel.hidden = !show;
        });
      }

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyMode(btn.getAttribute('data-compare-mode'));
        });
      });

      applyMode('after');
    });
  }

  /* --- 2. PDP Iteration Archive Tabs --- */
  function initIterationTabs() {
    var tabList = document.querySelector('[data-iter-tabs]');
    if (!tabList) return;

    var tabs = tabList.querySelectorAll('[data-iter-target]');
    var panels = document.querySelectorAll('[data-iter-panel]');

    function selectTab(target) {
      tabs.forEach(function (tab) {
        var active = tab.getAttribute('data-iter-target') === target;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });

      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-iter-panel') !== target;
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        selectTab(tab.getAttribute('data-iter-target'));
      });
    });

    selectTab('iter-3');
  }

  /* --- 2b. Reusable Multi-Screen Tab Switchers (Hero Homes Audit Sections) --- */
  function initScreenSwitchers() {
    var groups = document.querySelectorAll('[data-screen-switcher]');
    groups.forEach(function (group) {
      var tabs = group.querySelectorAll('[data-screen-tab]');
      var panels = group.querySelectorAll('[data-screen-panel]');
      if (!tabs.length || !panels.length) return;

      function selectScreen(id) {
        tabs.forEach(function (tab) {
          var active = tab.getAttribute('data-screen-tab') === id;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute('data-screen-panel') !== id;
        });
      }

      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          selectScreen(tab.getAttribute('data-screen-tab'));
        });
      });

      selectScreen(tabs[0].getAttribute('data-screen-tab'));
    });
  }

  /* --- 3. Lightbox Modal for Annotated Screenshots --- */
  function initLightbox() {
    var box = document.getElementById('cs-lightbox');
    if (!box) return;

    var img = box.querySelector('[data-lightbox-img]');
    var cap = box.querySelector('[data-lightbox-caption]');
    var closeBtn = box.querySelector('[data-lightbox-close]');
    var triggers = document.querySelectorAll('[data-zoom-src]');
    var lastFocus = null;

    function openBox(src, alt, caption) {
      lastFocus = document.activeElement;
      img.src = src;
      img.alt = alt || '';
      cap.textContent = caption || alt || '';
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeBox() {
      box.hidden = true;
      img.removeAttribute('src');
      document.body.style.overflow = '';
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openBox(
          btn.getAttribute('data-zoom-src'),
          btn.getAttribute('data-zoom-alt'),
          btn.getAttribute('data-zoom-caption')
        );
      });
    });

    closeBtn.addEventListener('click', closeBox);
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.hasAttribute('data-lightbox-stage')) closeBox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !box.hidden) closeBox();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDecisionCompare();
    initIterationTabs();
    initScreenSwitchers();
    initLightbox();
  });
})();
