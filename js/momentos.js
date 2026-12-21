(function(){
    /* Contador animado de suscripciones */
    var counter = document.querySelector('.momentos__stat-counter');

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

    /* Galería "12 momentos" controlada por scroll */
    var section = document.querySelector('.momentos__gallery');
    var sticky = document.querySelector('.momentos__gallery-sticky');
    var stage = document.querySelector('.momentos__stage');
    var toggleWrap = document.querySelector('.momentos__toggle');
    var toggleBtns = toggleWrap ? Array.prototype.slice.call(toggleWrap.querySelectorAll('.momentos__toggle-btn')) : [];
    var toggleSwitch = toggleWrap ? toggleWrap.querySelector('.momentos__toggle-switch') : null;

    if(!section || !sticky || !stage) return;

    var region = 'peru';

    var slidesByRegion = {
        peru: Array.prototype.slice.call(stage.querySelectorAll('.momentos__slide[data-region="peru"]')),
        mundo: Array.prototype.slice.call(stage.querySelectorAll('.momentos__slide[data-region="mundo"]'))
    };

    var count = slidesByRegion.peru.length;
    var SLIDE_RATIO = 1.6; // múltiplo de 100vh de scroll por mes
    var scrollRange = 0;
    var ticking = false;

    /* La foto aparece y desaparece con un fundido suave y progresivo, dando paso al siguiente mes */
    function photoFadeInOut(t){
        if(t < 0.18) return t / 0.18;
        if(t > 0.82) return Math.max(0, (1 - t) / 0.18);
        return 1;
    }

    function photoFadeInHold(t){
        return t < 0.18 ? t / 0.18 : 1;
    }

    /* El mes, el texto y el crédito aparecen poco después de la foto y se quedan
       visibles buen tiempo antes de desvanecerse, para dar tiempo a leer */
    function captionFadeInOut(t){
        if(t < 0.22) return 0;
        if(t < 0.32) return (t - 0.22) / 0.10;
        if(t < 0.74) return 1;
        if(t < 0.84) return Math.max(0, 1 - (t - 0.74) / 0.10);
        return 0;
    }

    function captionFadeInHold(t){
        if(t < 0.22) return 0;
        if(t < 0.32) return (t - 0.22) / 0.10;
        return 1;
    }

    function recalcHeight(){
        var unit = window.innerHeight * SLIDE_RATIO;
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

        var slides = slidesByRegion[region];

        slides.forEach(function(slide, i){
            var imgWrap = slide.querySelector('.momentos__slide-img-wrap');
            var caption = slide.querySelector('.momentos__slide-caption');
            var photoOp = 0;
            var capOp = 0;

            if(i === index){
                photoOp = isLast ? photoFadeInHold(t) : photoFadeInOut(t);
                capOp = isLast ? captionFadeInHold(t) : captionFadeInOut(t);
            }

            if(imgWrap) imgWrap.style.opacity = photoOp;
            if(caption) caption.style.opacity = capOp;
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

    function setRegion(newRegion){
        if(newRegion === region) return;
        region = newRegion;

        toggleBtns.forEach(function(b){ b.classList.toggle('is-active', b.dataset.region === region); });
        if(toggleWrap) toggleWrap.classList.toggle('is-mundo', region === 'mundo');
        stage.setAttribute('data-region', region);

        // Al cambiar de galería, siempre se empieza a ver desde enero: sin esto,
        // el índice se mantiene atado al scroll actual y mostraría el mes en el
        // que iba la galería anterior, no el primero de la nueva.
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });

        update();
    }

    toggleBtns.forEach(function(btn){
        btn.addEventListener('click', function(){
            setRegion(btn.dataset.region);
        });
    });

    if(toggleSwitch){
        toggleSwitch.style.cursor = 'pointer';
        toggleSwitch.addEventListener('click', function(){
            setRegion(region === 'peru' ? 'mundo' : 'peru');
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    stage.setAttribute('data-region', region);
    recalcHeight();
    update();

    if(document.fonts && document.fonts.ready){
        document.fonts.ready.then(onResize);
    }
})();
