(function () {
  "use strict";
  function origin(value) {
    if (typeof value !== "string" || /[\s\\]/.test(value)) return null;
    var m = /^https:\/\/([a-z0-9.-]+(?::[0-9]{1,5})?)(?:[/?#]|$)/i.exec(value);
    return m ? m[1].toLowerCase() : null;
  }
  function norm(value) {
    return typeof value === "string" ? value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase() : "";
  }
  function isrc(value) {
    var s = typeof value === "string" ? value.replace(/-/g, "").toUpperCase() : "";
    return /^[A-Z]{2}[A-Z0-9]{3}[0-9]{7}$/.test(s) ? s : "";
  }
  function duration(value) {
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  }
  function closeDuration(a, b) {
    return a > 0 && b > 0 && Math.abs(a - b) <= 2000;
  }
  function resolve(track) {
    if (!track || typeof track !== "object") return null;
    var catalog = myspoti.settings.get("catalog_url");
    var allowed = origin(catalog);
    if (!allowed) return null;
    var response;
    try {
      response = myspoti.http.get(catalog);
      if (!response.ok) return null;
      if (typeof response.body === "string" && response.body.length > 2000000) return null;
      response = response.json();
    } catch (_) { return null; }
    if (!response || !Array.isArray(response.tracks) || response.tracks.length > 1000) return null;
    var wanted = isrc(track.isrc);
    var title = norm(track.title);
    var artist = norm(track.artist);
    var length = duration(track.durationMs || track.duration_ms);
    var candidates = response.tracks.filter(function (item) {
      return item && typeof item === "object" && origin(item.url) === allowed &&
        norm(item.codec) === "flac" && duration(item.durationMs) > 0;
    });
    var hits = wanted ? candidates.filter(function (item) { return isrc(item.isrc) === wanted; }) : [];
    if (hits.length === 0 && title && artist && length) {
      hits = candidates.filter(function (item) {
        if (wanted && isrc(item.isrc) && isrc(item.isrc) !== wanted) return false;
        if (norm(item.title) !== title || norm(item.artist) !== artist ||
            !closeDuration(length, duration(item.durationMs))) return false;
        return !norm(track.album) || !norm(item.album) || norm(track.album) === norm(item.album);
      });
    }
    if (hits.length !== 1) return null;
    var hit = hits[0];
    if (length && !closeDuration(length, duration(hit.durationMs))) return null;
    return {url: hit.url, provider: "Personal FLAC Catalog", codec: "flac",
      mimeType: "audio/flac", lossless: true, durationMs: hit.durationMs};
  }
  myspoti.provide("audio.source", resolve);
})();
