(function(){
    /* Contador animado "Somos 121" */
    var counter = document.querySelector('.adn__stat-counter');

    if(counter && 'IntersectionObserver' in window){
        var target = parseInt(counter.dataset.target, 10) || 0;
        var done = false;

        var counterObserver = new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                if(!entry.isIntersecting || done) return;
                done = true;

                var start = null;
                var duration = 1400;

                function step(timestamp){
                    if(start === null) start = timestamp;
                    var progress = Math.min((timestamp - start) / duration, 1);
                    var eased = 1 - Math.pow(1 - progress, 3);
                    counter.textContent = Math.round(eased * target);
                    if(progress < 1) requestAnimationFrame(step);
                }

                requestAnimationFrame(step);
                counterObserver.disconnect();
            });
        }, { threshold: 0.5 });

        counterObserver.observe(counter);
    }

    /* Bloques de datos sobre la foto, uno a la vez, controlados por el scroll */
    var section = document.querySelector('.adn__photo-section');
    var sticky = document.querySelector('.adn__photo-sticky');
    var blocks = Array.prototype.slice.call(document.querySelectorAll('.adn__block'));

    if(!section || !sticky || !blocks.length) return;

    var count = blocks.length;
    var RATIO = 1.3; // múltiplo de 100vh de scroll por bloque
    var SLIDE = 28; // px de desplazamiento vertical al entrar/salir
    var scrollRange = 0;
    var ticking = false;

    function blockInOut(t){
        if(t < 0.2) return { opacity: t / 0.2, y: (1 - t / 0.2) * SLIDE };
        if(t > 0.8){
            var p = (t - 0.8) / 0.2;
            return { opacity: Math.max(0, 1 - p), y: -p * SLIDE };
        }
        return { opacity: 1, y: 0 };
    }

    function blockInHold(t){
        if(t < 0.2) return { opacity: t / 0.2, y: (1 - t / 0.2) * SLIDE };
        return { opacity: 1, y: 0 };
    }

    function recalcHeight(){
        var unit = window.innerHeight * RATIO;
        scrollRange = unit * count;
        section.style.height = 'calc(100vh + ' + scrollRange + 'px)';
    }

    function update(){
        var rect = section.getBoundingClientRect();
        var scrolled = -rect.top;
        var progress = scrollRange > 0 ? scrolled / scrollRange : 0;
        progress = Math.min(Math.max(progress, 0), 1);

        var raw = progress * count;
        var index = Math.min(Math.floor(raw), count - 1);
        var t = raw - index;
        var isLast = index === count - 1;

        blocks.forEach(function(block, i){
            var state = { opacity: 0, y: SLIDE };
            if(i === index) state = isLast ? blockInHold(t) : blockInOut(t);

            block.style.opacity = state.opacity;
            block.style.transform = 'translate(-50%, -50%) translateY(' + state.y + 'px)';
        });

        ticking = false;
    }

    function onScroll(){
        if(!ticking){
            requestAnimationFrame(update);
            ticking = true;
        }
    }

    function onResize(){
        recalcHeight();
        update();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    recalcHeight();
    update();

    if(document.fonts && document.fonts.ready){
        document.fonts.ready.then(onResize);
    }
})();
