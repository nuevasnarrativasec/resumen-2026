(function(){
    var nav = document.getElementById('sideNav');
    var toggle = document.getElementById('sideNavToggle');
    var scrim = document.getElementById('sideNavScrim');
    var trigger = document.getElementById('tus-favoritas');
    var links = Array.prototype.slice.call(document.querySelectorAll('.side-nav__list a'));

    if(!nav || !toggle || !trigger) return;

    function setOpen(open){
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function setVisible(visible){
        if(nav.classList.contains('is-visible') === visible) return;
        nav.classList.toggle('is-visible', visible);
        if(!visible) setOpen(false);
    }

    function checkScroll(){
        var rect = trigger.getBoundingClientRect();
        setVisible(rect.top <= window.innerHeight * 0.5);
    }

    toggle.addEventListener('click', function(){
        setOpen(!nav.classList.contains('is-open'));
    });

    scrim.addEventListener('click', function(){
        setOpen(false);
    });

    links.forEach(function(link){
        link.addEventListener('click', function(){
            setOpen(false);
        });
    });

    document.addEventListener('keydown', function(e){
        if(e.key === 'Escape') setOpen(false);
    });

    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    checkScroll();
})();
