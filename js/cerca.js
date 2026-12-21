(function(){
    /* Scroll horizontal nativo de los "cerca__card", con arrastre de mouse */
    var trackWrap = document.querySelector('.cerca__track-wrap');

    if(!trackWrap) return;

    var isDown = false;
    var startX = 0;
    var startScroll = 0;

    trackWrap.addEventListener('pointerdown', function(e){
        if(e.pointerType === 'touch') return;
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
})();
