(function () {
    var section = document.querySelector('.pasiones');
    if (!section) return;

    var tabsRow = section.querySelector('.pasiones__tabs');
    var tabsScroll = section.querySelector('.pasiones__tabs-scroll');
    var tabs = section.querySelectorAll('.pasiones__tab');
    var tail = section.querySelector('.pasiones__tail');
    var panelsWrap = section.querySelector('.pasiones__panels');
    var panels = section.querySelectorAll('.pasiones__panel');

    var activeTab = null;

    function positionTail(tab) {
        var tabRect = tab.getBoundingClientRect();
        var rowRect = tabsRow.getBoundingClientRect();
        var rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        var overhang = rootFontSize * 0.3;
        tail.style.left = (tabRect.left - rowRect.left - overhang) + 'px';
        tail.style.top = (tabRect.top - rowRect.top + tabRect.height) + 'px';
        tail.style.width = (tabRect.width + overhang * 2) + 'px';

        var threshold = 2;
        var flushLeft = (tabRect.left - rowRect.left) <= threshold;
        var flushRight = (rowRect.right - tabRect.right) <= threshold;
        panels.forEach(function (p) {
            var isActive = p.classList.contains('is-active');
            p.classList.toggle('pasiones__panel--flush-left', isActive && flushLeft);
            p.classList.toggle('pasiones__panel--flush-right', isActive && flushRight);
        });
    }

    function activate(tab) {
        var key = tab.dataset.pasionesTab;
        var accent = getComputedStyle(tab).getPropertyValue('--tab-accent').trim() || '#111';
        activeTab = tab;

        tabs.forEach(function (t) {
            var isActive = t === tab;
            t.classList.toggle('is-active', isActive);
            var img = t.querySelector('.pasiones__tab-img');
            if (img && img.dataset.active && img.dataset.inactive) {
                img.src = isActive ? img.dataset.active : img.dataset.inactive;
            }
        });

        panels.forEach(function (p) {
            p.classList.toggle('is-active', p.dataset.pasionesPanel === key);
        });

        panelsWrap.classList.add('is-visible');
        panelsWrap.style.setProperty('--accent', accent);

        tail.style.background = accent;
        tail.classList.add('is-visible');
        positionTail(tab);

        if (tabsScroll) {
            centerTabInScroll(tab);
            trackTailDuringScroll(600);
        }
    }

    function centerTabInScroll(tab) {
        var maxScroll = tabsScroll.scrollWidth - tabsScroll.clientWidth;
        if (maxScroll <= 0) return;
        var target = tab.offsetLeft - (tabsScroll.clientWidth - tab.offsetWidth) / 2;
        target = Math.max(0, Math.min(target, maxScroll));
        tabsScroll.scrollTo({ left: target, behavior: 'smooth' });
    }

    function trackTailDuringScroll(ms) {
        var start = performance.now();
        function step(now) {
            if (activeTab) positionTail(activeTab);
            if (now - start < ms) {
                requestAnimationFrame(step);
            }
        }
        requestAnimationFrame(step);
    }

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            activate(tab);
        });
    });

    window.addEventListener('resize', function () {
        if (activeTab) positionTail(activeTab);
    });

    if (tabsScroll) {
        var scrollSettleTimer = null;
        tabsScroll.addEventListener('scroll', function () {
            if (!activeTab) return;
            positionTail(activeTab);
            if (scrollSettleTimer) clearTimeout(scrollSettleTimer);
            scrollSettleTimer = setTimeout(function () {
                if (activeTab) positionTail(activeTab);
            }, 150);
        }, { passive: true });
    }

    var defaultTab = section.querySelector('.pasiones__tab[data-pasiones-tab="luces"]') || tabs[0];
    if (defaultTab) activate(defaultTab);
})();
