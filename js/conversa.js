(function () {
    var items = document.querySelectorAll('.conversa__item');
    if (!items.length) return;

    items.forEach(function (item) {
        var wrap = item.querySelector('.conversa__video-wrap');
        var video = item.querySelector('.conversa__video');
        var btn = item.querySelector('.conversa__play-btn');
        if (!wrap || !video || !btn) return;

        if (window.VideoManager) window.VideoManager.register(video);

        video.addEventListener('play', function () {
            video.muted = false;
            wrap.classList.add('is-playing');
            btn.setAttribute('aria-label', 'Pausar video');
        });

        video.addEventListener('pause', function () {
            video.muted = true;
            wrap.classList.remove('is-playing');
            btn.setAttribute('aria-label', 'Reproducir video');
        });

        btn.addEventListener('click', function () {
            if (video.paused) {
                var result = video.play();
                if (result && result.catch) result.catch(function () {});
            } else {
                video.pause();
            }
        });
    });
})();

(function () {
    var trackSection = document.querySelector('.conversa__track-section');
    var trackSticky = document.querySelector('.conversa__track-sticky');
    var trackWrap = document.querySelector('.conversa__track-wrap');
    var track = document.querySelector('.conversa__track');
    if (!trackSection || !trackSticky || !trackWrap || !track) return;

    var maxTranslate = 0;

    function recalcHeight() {
        var wrapStyle = getComputedStyle(trackWrap);
        var wrapInnerWidth = trackWrap.clientWidth - parseFloat(wrapStyle.paddingLeft) - parseFloat(wrapStyle.paddingRight);
        maxTranslate = Math.max(track.scrollWidth - wrapInnerWidth, 0);
        var scrollDistance = maxTranslate * 1.1;
        trackSection.style.height = (trackSticky.offsetHeight + scrollDistance) + 'px';
    }

    function update() {
        var rect = trackSection.getBoundingClientRect();
        var scrollRange = trackSection.offsetHeight - trackSticky.offsetHeight;
        var scrolled = -rect.top;
        var progress = scrollRange > 0 ? scrolled / scrollRange : 0;
        progress = Math.min(Math.max(progress, 0), 1);
        track.style.transform = 'translateX(' + (-maxTranslate * progress) + 'px)';
    }

    var ticking = false;
    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(function () {
                update();
                ticking = false;
            });
            ticking = true;
        }
    }

    function onResize() {
        recalcHeight();
        update();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    recalcHeight();
    update();

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            recalcHeight();
            update();
        });
    }
})();
