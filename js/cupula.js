(function(){
    var menuTrack = document.querySelector('.cupula__menu-track');
    var menuList = document.querySelector('.cupula__menu-list');
    var indicator = document.querySelector('.cupula__menu-indicator');
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.cupula__menu-list button'));

    if(!menuTrack || !menuList || !indicator || !buttons.length) return;

    function updateTrailingSpace(){
        menuList.style.paddingRight = '0px';
        var lastBtn = buttons[buttons.length - 1];
        var space = Math.max(0, menuTrack.clientWidth - lastBtn.offsetWidth);
        menuList.style.paddingRight = space + 'px';
    }

    function clampScroll(value){
        var max = menuTrack.scrollWidth - menuTrack.clientWidth;
        return Math.max(0, Math.min(value, max));
    }

    function moveIndicatorTo(btn, scrollLeft){
        var left = btn.offsetLeft + btn.offsetWidth / 2 - indicator.offsetWidth / 2 - scrollLeft;
        indicator.style.left = left + 'px';
    }

    function setActive(btn, opts){
        opts = opts || {};
        buttons.forEach(function(b){ b.classList.remove('is-active'); });
        btn.classList.add('is-active');

        var scrollLeft = menuTrack.scrollLeft;

        if(opts.center){
            scrollLeft = clampScroll(btn.offsetLeft + btn.offsetWidth / 2 - menuTrack.clientWidth / 2);
            menuTrack.scrollTo({ left: scrollLeft, behavior: 'smooth' });
        }

        moveIndicatorTo(btn, scrollLeft);
    }

    function getActive(){
        return document.querySelector('.cupula__menu-list button.is-active') || buttons[0];
    }

    buttons.forEach(function(btn){
        btn.addEventListener('click', function(){
            if(menuTrack.dataset.dragged === 'true') return;
            var target = document.getElementById(btn.dataset.target);
            setActive(btn, { center: true });
            if(target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    menuTrack.addEventListener('wheel', function(e){
        if(Math.abs(e.deltaY) > Math.abs(e.deltaX)){
            menuTrack.scrollLeft += e.deltaY;
            e.preventDefault();
        }
    }, { passive: false });

    /* Drag horizontal con mouse */
    var isDown = false;
    var startX = 0;
    var startScroll = 0;

    menuTrack.addEventListener('mousedown', function(e){
        isDown = true;
        menuTrack.dataset.dragged = 'false';
        menuTrack.classList.add('is-dragging');
        startX = e.pageX;
        startScroll = menuTrack.scrollLeft;
    });

    window.addEventListener('mousemove', function(e){
        if(!isDown) return;
        var delta = e.pageX - startX;
        if(Math.abs(delta) > 5) menuTrack.dataset.dragged = 'true';
        menuTrack.scrollLeft = startScroll - delta;
    });

    function endDrag(){
        if(!isDown) return;
        isDown = false;
        menuTrack.classList.remove('is-dragging');
    }

    window.addEventListener('mouseup', endDrag);
    menuTrack.addEventListener('mouseleave', endDrag);

    window.addEventListener('resize', function(){
        updateTrailingSpace();
        moveIndicatorTo(getActive(), menuTrack.scrollLeft);
    });

    if(document.fonts && document.fonts.ready){
        document.fonts.ready.then(function(){
            updateTrailingSpace();
            moveIndicatorTo(getActive(), menuTrack.scrollLeft);
        });
    }

    updateTrailingSpace();
    moveIndicatorTo(buttons[0], 0);
})();
