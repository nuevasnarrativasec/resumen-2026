(function () {
    var counters = document.querySelectorAll('.sociales__numero[data-target]');
    if (!counters.length || !('IntersectionObserver' in window)) return;

    var formatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

    counters.forEach(function (counter) {
        var target = parseFloat(counter.dataset.target) || 0;
        var done = false;

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting || done) return;
                done = true;

                var start = null;
                var duration = 1600;

                function step(timestamp) {
                    if (start === null) start = timestamp;
                    var progress = Math.min((timestamp - start) / duration, 1);
                    var eased = 1 - Math.pow(1 - progress, 3);
                    counter.textContent = formatter.format(eased * target);
                    if (progress < 1) requestAnimationFrame(step);
                }

                requestAnimationFrame(step);
                observer.disconnect();
            });
        }, { threshold: 0.4 });

        observer.observe(counter);
    });
})();
