(function(){
    /* Scroll horizontal de los "cerca__card", controlado por el scroll vertical */
    var trackSection = document.querySelector('.cerca__track-section');
    var trackSticky = document.querySelector('.cerca__track-sticky');
    var trackWrap = document.querySelector('.cerca__track-wrap');
    var track = document.querySelector('.cerca__track');

    if(!trackSection || !trackSticky || !trackWrap || !track) return;

    var maxTranslate = 0;
    var pinStartOffset = 0;
    var ticking = false;

    function recalcHeight(){
        maxTranslate = Math.max(track.scrollWidth - trackWrap.clientWidth, 0);
        var scrollDistance = maxTranslate * 1.1;

        /* El bloque (titular + cards) se fija cuando su borde inferior toca el borde inferior del viewport */
        pinStartOffset = Math.max(window.innerHeight - trackSticky.offsetHeight, 0);
        trackSticky.style.top = pinStartOffset + 'px';

        /* Si el contenido (intro + card) es más alto que el viewport, agregamos scroll extra
           para que al despegarse el sticky alcance a revelar por completo el texto del card
           antes de pasar a la siguiente sección */
        var verticalOverflow = Math.max(trackSticky.offsetHeight - window.innerHeight, 0);

        trackSection.style.height = (trackSticky.offsetHeight + scrollDistance + verticalOverflow) + 'px';
    }

    function update(){
        var rect = trackSection.getBoundingClientRect();
        var scrollRange = trackSection.offsetHeight - trackSticky.offsetHeight;
        var scrolled = pinStartOffset - rect.top;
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
