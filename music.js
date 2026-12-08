(function () {
  "use strict";

  const button = document.getElementById("musicToggle");
  if (!button) return;

  let player;
  let ready = false;
  let requested = false;
  let audible = false;
  let retryTimer = 0;
  let attempts = 0;

  function paint() {
    button.textContent = audible ? "🔊" : "🔇";
    button.setAttribute("aria-pressed", String(audible));
    button.setAttribute("aria-label", audible ? "إيقاف الموسيقى" : "تشغيل الموسيقى");
  }

  function tryPlay() {
    if (!ready || !requested) return;
    if (attempts++ > 30) return;
    try {
      player.unMute();
      player.setVolume(70);
      player.playVideo();
    } catch (_) {
      return;
    }

    window.clearTimeout(retryTimer);
    retryTimer = window.setTimeout(function () {
      try {
        audible = player.getPlayerState() === 1 && !player.isMuted();
      } catch (_) {
        audible = false;
      }
      paint();
      if (!audible && requested && attempts <= 30) retryTimer = window.setTimeout(tryPlay, 180);
    }, 280);
  }

  function requestMusic() {
    requested = true;
    attempts = 0;
    button.classList.add("is-visible");
    tryPlay();
  }

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player("musicPlayer", {
      videoId: "Hp8WTVqR_0U",
      playerVars: {
        autoplay: 0,
        mute: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        playlist: "Hp8WTVqR_0U",
        playsinline: 1,
        modestbranding: 1,
        rel: 0
      },
      events: {
        onReady: function () {
          ready = true;
          try { player.mute(); } catch (_) {}
          tryPlay();
        },
        onStateChange: function (event) {
          if (event.data === 1) {
            try { audible = !player.isMuted(); } catch (_) { audible = false; }
            paint();
          }
        }
      }
    });
  };

  const api = document.createElement("script");
  api.src = "https://www.youtube.com/iframe_api";
  api.async = true;
  document.head.appendChild(api);

  const openButton = document.getElementById("openBtn");
  if (openButton) {
    openButton.addEventListener("pointerdown", requestMusic, { once: true });
    openButton.addEventListener("click", requestMusic, { once: true });
  }

  button.addEventListener("click", function (event) {
    event.stopPropagation();
    if (!ready) {
      requestMusic();
      return;
    }
    if (audible) {
      requested = false;
      try { player.pauseVideo(); } catch (_) {}
      audible = false;
      paint();
    } else {
      requestMusic();
    }
  });

  paint();
})();
