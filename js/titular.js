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
        var trackSection = panel.querySelector('.titular__track-section');
        var trackSticky = panel.querySelector('.titular__track-sticky');
        var trackWrap = panel.querySelector('.titular__track-wrap');
        var track = panel.querySelector('.titular__track');
        var video = panel.querySelector('.aprendizaje__video');
        var mediaWrap = panel.querySelector('.aprendizaje__media--video');
        var playBtn = panel.querySelector('.aprendizaje__play-btn');
        var hasTrack = !!(trackSection && trackSticky && trackWrap && track);
        var maxTranslate = 0;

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

        function recalcHeight(){
            if(!hasTrack) return;
            var wrapStyle = getComputedStyle(trackWrap);
            var wrapInnerWidth = trackWrap.clientWidth - parseFloat(wrapStyle.paddingLeft) - parseFloat(wrapStyle.paddingRight);
            maxTranslate = Math.max(track.scrollWidth - wrapInnerWidth, 0);
            var scrollDistance = maxTranslate * 1.1;

            /* En mobile cada ítem pasa a apilarse en columna y es mucho más alto que el 70vh pensado
               para la fila de escritorio: la pestaña sticky toma la altura real del ítem más alto para
               que el texto no quede cortado ni sobre espacio vacío debajo de los ítems más cortos */
            if(window.matchMedia('(max-width: 700px)').matches){
                var items = Array.prototype.slice.call(track.children);
                var tallest = items.reduce(function(max, item){
                    return Math.max(max, item.offsetHeight);
                }, 0);
                trackSticky.style.height = tallest + 'px';
            } else {
                trackSticky.style.height = '';
            }

            trackSection.style.height = (trackSticky.offsetHeight + scrollDistance) + 'px';
        }

        function update(){
            if(!hasTrack) return;
            var rect = trackSection.getBoundingClientRect();
            var scrollRange = trackSection.offsetHeight - trackSticky.offsetHeight;
            var scrolled = -rect.top;
            var progress = scrollRange > 0 ? scrolled / scrollRange : 0;
            progress = Math.min(Math.max(progress, 0), 1);
            track.style.transform = 'translateX(' + (-maxTranslate * progress) + 'px)';
        }

        // Panels without a horizontal track have nothing to gate on, so they're
        // always considered "in view" once active. Panels with a track rely on the
        // sticky video wrapper's own visibility (set via stickyObserver below),
        // since the outer .titular section is too tall/variable for a meaningful
        // intersection ratio.
        var data = {
            hasTrack: hasTrack,
            inView: !hasTrack,
            recalcHeight: recalcHeight,
            update: update,
            updatePlayState: updatePlayState
        };

        panelData[name] = data;

        if(hasTrack && stickyObserver){
            trackSticky.dataset.panelName = name;
            stickyObserver.observe(trackSticky);
        }
    });

    function currentData(){
        return panelData[activePanelName];
    }

    var ticking = false;
    function onScroll(){
        if(!ticking){
            requestAnimationFrame(function(){
                var d = currentData();
                if(d && d.hasTrack) d.update();
                ticking = false;
            });
            ticking = true;
        }
    }

    function onResize(){
        var d = currentData();
        if(d && d.hasTrack){
            d.recalcHeight();
            d.update();
        }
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
                if(incoming.hasTrack){
                    incoming.recalcHeight();
                    incoming.update();
                }
                incoming.updatePlayState(true);
            }
        });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    function recalcAllTracks(){
        panels.forEach(function(panel){
            var d = panelData[panel.dataset.panel];
            if(d && d.hasTrack){
                d.recalcHeight();
                d.update();
            }
        });
    }

    recalcAllTracks();

    if(document.fonts && document.fonts.ready){
        document.fonts.ready.then(recalcAllTracks);
    }
})();
