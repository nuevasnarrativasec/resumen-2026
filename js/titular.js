(function(){
    var section = document.querySelector('.titular');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.titular__tab'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.titular__panel'));

    var inView = false;
    var activePanelName = null;
    var panelData = {};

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
                    var result = video.play();
                    if(result && result.catch) result.catch(function(){});
                } else {
                    video.pause();
                }
            });
        }

        function updatePlayState(){
            if(!video) return;
            if(activePanelName === name && inView){
                var result = video.play();
                if(result && result.catch) result.catch(function(){});
            } else {
                video.pause();
            }
        }

        function recalcHeight(){
            if(!hasTrack) return;
            var wrapStyle = getComputedStyle(trackWrap);
            var wrapInnerWidth = trackWrap.clientWidth - parseFloat(wrapStyle.paddingLeft) - parseFloat(wrapStyle.paddingRight);
            maxTranslate = Math.max(track.scrollWidth - wrapInnerWidth, 0);
            var scrollDistance = maxTranslate * 1.1;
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

        panelData[name] = {
            hasTrack: hasTrack,
            recalcHeight: recalcHeight,
            update: update,
            updatePlayState: updatePlayState
        };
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

    if(section && 'IntersectionObserver' in window){
        var sectionObserver = new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                inView = entry.isIntersecting;
                var d = currentData();
                if(d) d.updatePlayState();
            });
        }, { threshold: 0.3 });
        sectionObserver.observe(section);
    }

    var initialTab = tabs.filter(function(t){ return t.classList.contains('is-active'); })[0];
    activePanelName = initialTab ? initialTab.dataset.tab : (panels[0] && panels[0].dataset.panel);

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
                if(incoming.hasTrack){
                    incoming.recalcHeight();
                    incoming.update();
                }
                incoming.updatePlayState();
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
