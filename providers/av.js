var TMDB_KEY = "9eb7d3e24210032c477d742d5532f0f1";

function getStreams(tmdbId, mediaType, season, episode) {
  if (mediaType !== "movie") return Promise.resolve([]);
  var title = "";
  return fetch("https://api.themoviedb.org/3/movie/" + tmdbId + "?api_key=" + TMDB_KEY)
    .then(function (r) { return r.json(); })
    .then(function (m) {
      title = m.title;
      var q = encodeURIComponent('title:("' + title + '") AND mediatype:movies');
      return fetch("https://archive.org/advancedsearch.php?q=" + q + "&fl[]=identifier&rows=1&output=json");
    })
    .then(function (r) { return r.json(); })
    .then(function (s) {
      var docs = s.response.docs;
      if (!docs.length) return [];
      var id = docs[0].identifier;
      return fetch("https://archive.org/metadata/" + id)
        .then(function (r) { return r.json(); })
        .then(function (meta) {
          return meta.files
            .filter(function (f) { return /\.(mp4|mkv)$/i.test(f.name); })
            .slice(0, 3)
            .map(function (f) {
              return {
                name: "Internet Archive",
                title: title,
                url: "https://archive.org/download/" + id + "/" + encodeURIComponent(f.name),
                quality: "Unknown",
                provider: "archive"
              };
            });
        });
    })
    .catch(function () { return []; });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams: getStreams };
} else {
  global.getStreams = getStreams;
}