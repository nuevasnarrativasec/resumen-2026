/* Evita que dos videos de la página se reproduzcan a la vez */
window.VideoManager = (function(){
    var videos = [];

    function register(video){
        if(!video || videos.indexOf(video) !== -1) return;
        videos.push(video);
        video.addEventListener('play', function(){
            videos.forEach(function(other){
                if(other !== video && !other.paused) other.pause();
            });
        });
    }

    return { register: register };
})();
