// Isolated-world half of the YouTube quality feature: reads the setting from
// extension storage and hands it to ytQuality.js (page world), which is the
// only side that can reach YouTube's player API.
(() => {
  const publish = (q) => {
    document.documentElement.dataset.pipYtQuality = q || "off";
    window.postMessage({ __pipYtQuality: q || "off" }, location.origin);
  };
  chrome.storage.local.get({ ytQuality: "off" }, (s) => publish(s.ytQuality));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.ytQuality) publish(changes.ytQuality.newValue);
  });
})();
