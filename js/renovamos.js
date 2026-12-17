(function(){
    var section = document.querySelector('.renovamos');
    if(!section) return;

    var tabs = Array.prototype.slice.call(section.querySelectorAll('.renovamos__tab'));
    var panels = Array.prototype.slice.call(section.querySelectorAll('.renovamos__panel'));
    var video = section.querySelector('.renovamos__video');

    if(video && window.VideoManager) window.VideoManager.register(video);

    var initialTab = tabs.filter(function(t){ return t.classList.contains('is-active'); })[0];
    var activeTab = initialTab ? initialTab.dataset.tab : null;
    var inView = false;

    function updateVideoState(){
        if(!video) return;
        if(activeTab === 'web' && inView){
            var result = video.play();
            if(result && result.catch) result.catch(function(){});
        } else {
            video.pause();
        }
    }

    tabs.forEach(function(tab){
        tab.addEventListener('click', function(){
            if(tab.classList.contains('is-active')) return;

            var target = tab.dataset.tab;

            tabs.forEach(function(t){
                var active = t === tab;
                t.classList.toggle('is-active', active);
                t.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            panels.forEach(function(p){ p.classList.toggle('is-active', p.dataset.panel === target); });

            activeTab = target;
            updateVideoState();
        });
    });

    if(video && 'IntersectionObserver' in window){
        var observer = new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                inView = entry.isIntersecting;
                updateVideoState();
            });
        }, { threshold: 0.3 });
        observer.observe(section);
    }

    /* Arrastrar con el mouse para desplazar las galerías de papel; el táctil usa el scroll nativo */
    var scrollers = Array.prototype.slice.call(section.querySelectorAll('.renovamos__gallery-scroll'));
    scrollers.forEach(function(scroller){
        var isDown = false;
        var startX = 0;
        var startScroll = 0;

        scroller.addEventListener('pointerdown', function(e){
            if(e.pointerType === 'touch') return;
            isDown = true;
            scroller.classList.add('is-dragging');
            startX = e.clientX;
            startScroll = scroller.scrollLeft;
            scroller.setPointerCapture(e.pointerId);
        });

        scroller.addEventListener('pointermove', function(e){
            if(!isDown) return;
            scroller.scrollLeft = startScroll - (e.clientX - startX);
        });

        function stopDrag(){
            isDown = false;
            scroller.classList.remove('is-dragging');
        }

        scroller.addEventListener('pointerup', stopDrag);
        scroller.addEventListener('pointercancel', stopDrag);
        scroller.addEventListener('pointerleave', stopDrag);
    });
})();
