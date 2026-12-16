(function(){
    var hero = document.querySelector('.hero');
    var sticky = document.querySelector('.hero__sticky');
    var titular = document.querySelector('.hero__titular');
    var scrollBtn = document.querySelector('.hero__scroll');
    var siguiente = document.querySelector('.cupula');
    var bajada = document.querySelector('.bajada');

    if(!hero || !sticky || !titular) return;

    var maxTranslate = 0;
    var ticking = false;

    function recalcHeight(){
        maxTranslate = Math.max(titular.scrollWidth - sticky.offsetWidth, 0);
        var scrollDistance = maxTranslate * 1.15;
        hero.style.height = 'calc(100vh + ' + scrollDistance + 'px)';
    }

    function update(){
        var rect = hero.getBoundingClientRect();
        var scrollRange = hero.offsetHeight - sticky.offsetHeight;
        var scrolled = -rect.top;
        var progress = scrollRange > 0 ? scrolled / scrollRange : 0;
        progress = Math.min(Math.max(progress, 0), 1);

        titular.style.transform = 'translateX(' + (-maxTranslate * progress) + 'px)';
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

    if(scrollBtn && siguiente){
        scrollBtn.addEventListener('click', function(){
            bajada.scrollIntoView({ behavior: 'smooth' });
        });
    }
})();
