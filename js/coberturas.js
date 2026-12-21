(function(){
    var section = document.querySelector('.coberturas');
    if(!section) return;

    var tabs = Array.prototype.slice.call(section.querySelectorAll('.coberturas__tab'));
    var panels = Array.prototype.slice.call(section.querySelectorAll('.coberturas__panel'));
    var nextBtns = Array.prototype.slice.call(section.querySelectorAll('.coberturas__next'));

    var RATIO = 3; // múltiplo de 100vh de scroll por bloque de texto
    var RATIO_MOBILE = 1.6; // en móvil, menos scroll por bloque para que las cajas aparezcan más rápido
    var SLIDE = 36; // px de desplazamiento vertical al entrar/salir
    var mobileLayout = window.matchMedia('(max-width: 760px)');

    var stages = Array.prototype.slice.call(section.querySelectorAll('.coberturas__stage')).map(function(stage){
        var sticky = stage.querySelector('.coberturas__sticky');
        var imgs = Array.prototype.slice.call(stage.querySelectorAll('.coberturas__img'));
        var boxesWrap = stage.querySelector('.coberturas__boxes');
        var nextBtn = stage.querySelector('.coberturas__next');
        var boxes = Array.prototype.slice.call(stage.querySelectorAll('.coberturas__box')).sort(function(a, b){
            return (parseInt(a.dataset.step, 10) || 0) - (parseInt(b.dataset.step, 10) || 0);
        });

        return { stage: stage, sticky: sticky, imgs: imgs, boxesWrap: boxesWrap, nextBtn: nextBtn, boxes: boxes, count: boxes.length, scrollRange: 0 };
    });

    /* El bloque entra con fade + parallax de abajo hacia arriba, se mantiene y luego sale antes de que aparezca el siguiente */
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

    function recalcStage(s){
        if(!s.count) return;
        var ratio = mobileLayout.matches ? RATIO_MOBILE : RATIO;
        var unit = window.innerHeight * ratio;
        s.scrollRange = unit * s.count;
        var stickyHeight = s.sticky.offsetHeight;
        s.stage.style.height = (stickyHeight + s.scrollRange) + 'px';
    }

    function updateStage(s){
        if(!s.count) return;

        var rect = s.stage.getBoundingClientRect();
        var scrolled = -rect.top;
        var progress = s.scrollRange > 0 ? scrolled / s.scrollRange : 0;
        progress = Math.min(Math.max(progress, 0), 1);

        var raw = progress * s.count;
        var index = Math.min(Math.floor(raw), s.count - 1);
        var t = raw - index;
        var isLast = index === s.count - 1;

        var activeFrame = s.boxes[index] ? s.boxes[index].dataset.frame : '0';

        s.imgs.forEach(function(img){
            img.classList.toggle('is-active', (img.dataset.frame || '0') === activeFrame);
        });

        s.boxes.forEach(function(box, i){
            var state = { opacity: 0, y: SLIDE };
            if(i === index) state = isLast ? blockInHold(t) : blockInOut(t);
            box.style.opacity = state.opacity;
            box.style.transform = 'translateY(' + state.y + 'px)';
        });

        if(s.boxesWrap && s.boxes[index]){
            s.boxesWrap.style.height = mobileLayout.matches ? (s.boxes[index].offsetHeight + 'px') : '';
        }

        /* La flecha para avanzar solo aparece una vez que se terminó de leer
           el último bloque de información de la foto mostrada. */
        if(s.nextBtn){
            s.nextBtn.classList.toggle('is-visible', isLast && t >= 0.2);
        }
    }

    var ticking = false;
    function onScroll(){
        if(!ticking){
            requestAnimationFrame(function(){
                stages.forEach(updateStage);
                ticking = false;
            });
            ticking = true;
        }
    }

    function onResize(){
        stages.forEach(updateStage);
        stages.forEach(recalcStage);
        stages.forEach(updateStage);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    if(mobileLayout.addEventListener){
        mobileLayout.addEventListener('change', onResize);
    }

    onResize();

    if(document.fonts && document.fonts.ready){
        document.fonts.ready.then(onResize);
    }

    /* Pestañas: una sola cobertura visible a la vez */
    function activateTab(target){
        tabs.forEach(function(t){
            var active = t.dataset.tab === target;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        var activePanel = null;
        panels.forEach(function(p){
            var active = p.dataset.panel === target;
            p.classList.toggle('is-active', active);
            if(active) activePanel = p;
        });

        onResize();

        if(activePanel){
            requestAnimationFrame(function(){
                activePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }
    }

    tabs.forEach(function(tab){
        tab.addEventListener('click', function(){
            if(tab.classList.contains('is-active')) return;
            activateTab(tab.dataset.tab);
        });
    });

    /* Flecha: avanza a la siguiente cobertura, cíclicamente */
    nextBtns.forEach(function(btn){
        btn.addEventListener('click', function(){
            var currentIndex = tabs.findIndex(function(t){ return t.classList.contains('is-active'); });
            var nextIndex = (currentIndex + 1) % tabs.length;
            activateTab(tabs[nextIndex].dataset.tab);
        });
    });
})();
