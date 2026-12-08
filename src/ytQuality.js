// Page-world half: applies the chosen quality through YouTube's player API
// (#movie_player.setPlaybackQualityRange). Runs on load, on YouTube's in-page
// navigation and whenever a new video loads. If the exact quality isn't
// offered, the highest one below it is used.
(() => {
  const ORDER = ["tiny", "small", "medium", "large", "hd720", "hd1080", "hd1440", "hd2160", "hd2880", "highres"];
  const target = () => document.documentElement.dataset.pipYtQuality || "off";

  const pick = (want, avail) => {
    if (avail.includes(want)) return want;
    const wi = ORDER.indexOf(want);
    let best = null;
    for (const q of avail) {
      const i = ORDER.indexOf(q);
      if (i >= 0 && i <= wi && (best === null || i > ORDER.indexOf(best))) best = q;
    }
    return best;
  };

  const player = () =>
    document.getElementById("movie_player") || document.querySelector(".html5-video-player");

  // Returns true once the player is on the wanted quality.
  const apply = () => {
    const want = target();
    if (!want || want === "off") return true;
    const p = player();
    if (!p || typeof p.getAvailableQualityLevels !== "function") return false;
    const avail = p.getAvailableQualityLevels() || [];
    if (!avail.length) return false;
    const q = pick(want, avail);
    if (!q) return true;
    if (p.getPlaybackQuality() !== q) {
      try { p.setPlaybackQualityRange(q, q); } catch (_) {}
      try { p.setPlaybackQuality(q); } catch (_) {}
      return false;
    }
    return true;
  };

  // YouTube can reset quality while a video spins up, so keep checking for a
  // short window after each trigger, then leave manual changes alone.
  let timer = 0;
  const schedule = () => {
    clearInterval(timer);
    let ticks = 0, settled = 0;
    timer = setInterval(() => {
      ticks++;
      settled = apply() ? settled + 1 : 0;
      if (settled >= 3 || ticks >= 40) clearInterval(timer);
    }, 500);
  };

  schedule();
  document.addEventListener("yt-navigate-finish", schedule);
  document.addEventListener("yt-player-updated", schedule);
  document.addEventListener("loadedmetadata", (e) => {
    if (e.target instanceof HTMLVideoElement) schedule();
  }, true);
  window.addEventListener("message", (e) => {
    if (e.source === window && e.data && "__pipYtQuality" in e.data) schedule();
  });
})();
