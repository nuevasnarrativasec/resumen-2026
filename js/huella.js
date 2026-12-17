(function(){
    var btn = document.getElementById('huellaBtn');
    var extra = document.getElementById('huellaTextoExtra');

    if(!btn || !extra) return;

    btn.addEventListener('click', function(){
        var isOpen = !extra.hidden;
        extra.hidden = isOpen;
        btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        btn.textContent = isOpen ? 'Ver más' : 'Ver menos';
    });
})();
