(function(){
    var section = document.querySelector('.favoritas');
    var sticky = document.querySelector('.favoritas__sticky');
    var trackWrap = document.querySelector('.favoritas__track-wrap');
    var track = document.querySelector('.favoritas__track');

    if(!section || !sticky || !trackWrap || !track) return;

    var maxTranslate = 0;
    var ticking = false;

    function recalcHeight(){
        maxTranslate = Math.max(track.scrollWidth - trackWrap.clientWidth, 0);
        var scrollDistance = maxTranslate * 1.1;
        section.style.height = 'calc(100vh + ' + scrollDistance + 'px)';
    }

    function update(){
        var rect = section.getBoundingClientRect();
        var scrollRange = section.offsetHeight - sticky.offsetHeight;
        var scrolled = -rect.top;
        var progress = scrollRange > 0 ? scrolled / scrollRange : 0;
        progress = Math.min(Math.max(progress, 0), 1);

        track.style.transform = 'translateX(' + (-maxTranslate * progress) + 'px)';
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
