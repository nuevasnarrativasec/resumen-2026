(function () {
    var section = document.querySelector('.director');
    var wrap = document.querySelector('.director__video-wrap');
    var video = document.querySelector('.director__video');
    var btn = document.querySelector('.director__btn');
    var muteBtn = document.querySelector('.director__mute-btn');
    if (!section || !wrap || !video || !btn || !muteBtn) return;

    if (window.VideoManager) window.VideoManager.register(video);

    function play() {
        var result = video.play();
        if (result && result.catch) result.catch(function () {});
        wrap.classList.add('is-playing');
        btn.setAttribute('aria-label', 'Pausar video');
    }

    function pause() {
        video.pause();
        wrap.classList.remove('is-playing');
        btn.setAttribute('aria-label', 'Reproducir video');
    }

    btn.addEventListener('click', function () {
        if (video.paused) {
            play();
        } else {
            pause();
        }
    });

    muteBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        video.muted = !video.muted;
        muteBtn.classList.toggle('is-muted', video.muted);
    });

    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        play();
                    } else {
                        pause();
                    }
                });
            },
            { threshold: 0.5 }
        );
        observer.observe(section);
    }
})();
