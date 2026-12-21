(function(){
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.titular__tab'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.titular__panel'));

    var activePanelName = null;
    var panelData = {};
    var stickyObserver = null;

    if('IntersectionObserver' in window){
        stickyObserver = new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                var name = entry.target.dataset.panelName;
                var d = panelData[name];
                if(!d) return;
                d.inView = entry.isIntersecting;
                if(activePanelName === name) d.updatePlayState();
            });
        }, { threshold: 0.15 });
    }

    panels.forEach(function(panel){
        var name = panel.dataset.panel;
        var trackSticky = panel.querySelector('.titular__track-sticky');
        var trackWrap = panel.querySelector('.titular__track-wrap');
        var track = panel.querySelector('.titular__track');
        var video = panel.querySelector('.aprendizaje__video');
        var mediaWrap = panel.querySelector('.aprendizaje__media--video');
        var playBtn = panel.querySelector('.aprendizaje__play-btn');
        var hasTrack = !!(trackSticky && trackWrap && track);

        if(video && window.VideoManager) window.VideoManager.register(video);

        if(video && mediaWrap){
            video.addEventListener('play', function(){ mediaWrap.classList.add('is-playing'); });
            video.addEventListener('pause', function(){ mediaWrap.classList.remove('is-playing'); });
        }

        if(playBtn && video){
            playBtn.addEventListener('click', function(){
                if(video.paused){
                    video.muted = false;
                    var result = video.play();
                    if(result && result.catch) result.catch(function(){});
                } else {
                    video.pause();
                }
            });
        }

        function updatePlayState(unmute){
            if(!video) return;
            if(activePanelName === name && data.inView){
                if(unmute) video.muted = false;
                var result = video.play();
                if(result && result.catch) result.catch(function(){});
            } else {
                video.pause();
                video.muted = true;
            }
        }

        // Panels without a horizontal track have nothing to gate on, so they're
        // always considered "in view" once active. Panels with a track rely on the
        // sticky video wrapper's own visibility (set via stickyObserver below),
        // since the outer .titular section is too tall/variable for a meaningful
        // intersection ratio.
        var data = {
            hasTrack: hasTrack,
            inView: !hasTrack,
            updatePlayState: updatePlayState
        };

        panelData[name] = data;

        if(hasTrack && stickyObserver){
            trackSticky.dataset.panelName = name;
            stickyObserver.observe(trackSticky);
        }

        /* Arrastrar con el mouse para desplazar el track; el táctil usa el scroll nativo */
        if(hasTrack){
            var isDown = false;
            var startX = 0;
            var startScroll = 0;

            trackWrap.addEventListener('pointerdown', function(e){
                if(e.pointerType === 'touch') return;
                // No arrancar el drag sobre el botón de play/pausa: si lo capturamos
                // acá, el pointerup (y el click) se redirige al track en vez de al
                // botón, y el video deja de poder pausarse/reproducirse con el mouse.
                if(e.target.closest('.aprendizaje__play-btn')) return;
                isDown = true;
                trackWrap.classList.add('is-dragging');
                startX = e.clientX;
                startScroll = trackWrap.scrollLeft;
                trackWrap.setPointerCapture(e.pointerId);
            });

            trackWrap.addEventListener('pointermove', function(e){
                if(!isDown) return;
                trackWrap.scrollLeft = startScroll - (e.clientX - startX);
            });

            function stopDrag(){
                isDown = false;
                trackWrap.classList.remove('is-dragging');
            }

            trackWrap.addEventListener('pointerup', stopDrag);
            trackWrap.addEventListener('pointercancel', stopDrag);
            trackWrap.addEventListener('pointerleave', stopDrag);
        }
    });

    function currentData(){
        return panelData[activePanelName];
    }

    var initialTab = tabs.filter(function(t){ return t.classList.contains('is-active'); })[0];
    activePanelName = initialTab ? initialTab.dataset.tab : null;

    tabs.forEach(function(tab){
        tab.addEventListener('click', function(){
            var target = tab.dataset.tab;
            if(tab.classList.contains('is-active')) return;

            tabs.forEach(function(t){
                var active = t === tab;
                t.classList.toggle('is-active', active);
                t.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            panels.forEach(function(p){ p.classList.toggle('is-active', p.dataset.panel === target); });

            var outgoing = currentData();
            activePanelName = target;
            var incoming = currentData();

            if(outgoing) outgoing.updatePlayState();
            if(incoming){
                // The tab the user just pressed is, by definition, visible: don't
                // wait for the IntersectionObserver (which only fires after the
                // browser re-measures layout) before honoring the click.
                incoming.inView = true;
                incoming.updatePlayState(true);
            }
        });
    });
})();
