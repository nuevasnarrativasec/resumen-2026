(function(){
    var counter = document.querySelector('.hito__counter');
    if(!counter || !('IntersectionObserver' in window)) return;

    var target = parseInt(counter.dataset.target, 10) || 0;
    var done = false;

    var observer = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
            if(!entry.isIntersecting || done) return;
            done = true;

            var start = null;
            var duration = 1600;

            function step(timestamp){
                if(start === null) start = timestamp;
                var progress = Math.min((timestamp - start) / duration, 1);
                var eased = 1 - Math.pow(1 - progress, 3);
                counter.textContent = Math.round(eased * target);
                if(progress < 1) requestAnimationFrame(step);
            }

            requestAnimationFrame(step);
            observer.disconnect();
        });
    }, { threshold: 0.5 });

    observer.observe(counter);
})();
