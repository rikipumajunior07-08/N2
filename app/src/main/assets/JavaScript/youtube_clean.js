(function() {
    var host = location.hostname;
    if (!/(^|\.)youtube\.com$/.test(host)) return;

    if (window === window.top && /[?&]app=desktop/.test(location.search)) {
        var u = new URL(location.href);
        u.hostname = 'm.youtube.com';
        u.searchParams.set('app', 'm');
        u.searchParams.set('persist_app', '1');
        location.replace(u.href);
        return;
    }

    var AD_KEYS = ['adPlacements', 'playerAds', 'adSlots', 'adBreakHeartbeatParams'];
    function prune(o) {
        if (o && typeof o === 'object') {
            AD_KEYS.forEach(function(k) { delete o[k]; });
            if (o.playerResponse) AD_KEYS.forEach(function(k) { delete o.playerResponse[k]; });
        }
        return o;
    }

    var parse = JSON.parse;
    JSON.parse = function() { return prune(parse.apply(this, arguments)); };
    var json = Response.prototype.json;
    Response.prototype.json = function() { return json.apply(this, arguments).then(prune); };

    var initial;
    try {
        Object.defineProperty(window, 'ytInitialPlayerResponse', {
            configurable: true,
            get: function() { return initial; },
            set: function(v) { initial = prune(v); }
        });
    } catch (e) {}

    var HIDE = 'ytm-promoted-sparkles-web-renderer,ytm-promoted-video-renderer,ytm-companion-ad-renderer,' +
        'ad-slot-renderer,ytm-ad-slot-renderer,ytd-ad-slot-renderer,ytd-display-ad-renderer,#masthead-ad,.ytp-ad-overlay-container';

    function tick() {
        if (!document.getElementById('clint-yt-clean') && document.documentElement) {
            var s = document.createElement('style');
            s.id = 'clint-yt-clean';
            s.textContent = HIDE + '{display:none!important}';
            document.documentElement.appendChild(s);
        }
        if (document.querySelector('.ad-showing')) {
            var v = document.querySelector('video');
            if (v && isFinite(v.duration)) v.currentTime = v.duration;
            var skip = document.querySelector('.ytp-ad-skip-button,.ytp-ad-skip-button-modern,.ytp-skip-ad-button');
            if (skip) skip.click();
        }
    }
    setInterval(tick, 500);
})();
