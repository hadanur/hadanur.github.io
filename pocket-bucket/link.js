// Pocket Bucket: the shared links' landing pages. Each page says its kind on <body data-kind="...">:
//   invite /davet?from=NICK   lobby /lobi?k=CODE   club /kulup?t=TAG[&k=CODE]   player /oyuncu?u=username
//   match /mac?id=MATCHID     moment /an?id=ID     news /haber?id=ID
// With the game installed the link opens the game itself (Android App Links / iOS Universal Links) and this page is
// never seen. Otherwise:
//   "Oyunu aç"    Android: intent:// (no game: Play Store); iPhone: avp3game:// (no game: TestFlight)
//   "Oyunu indir" copies the link to the clipboard first (the game offers it once on its first launch: the deferred
//                 link), then goes to TestFlight (iPhone) or Google Play (Android); elsewhere the store buttons stay.
// Values are shown with textContent only.
(function () {
  "use strict";
  var PKG = "com.avp3gaming.avp3game";
  var SITE = "https://hadanur.github.io/";
  var KINDS = { invite: ["davet", "from"], lobby: ["lobi", "k"], club: ["kulup", "t"], player: ["oyuncu", "u"],
                match: ["mac", "id"], moment: ["an", "id"], news: ["haber", "id"] };
  var kind = document.body.getAttribute("data-kind") || "invite";
  var spec = KINDS[kind] || KINDS.invite;
  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { params = { get: function () { return null; } }; }
  var value = (params.get(spec[1]) || "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 40);
  var tr = (navigator.language || "").toLowerCase().indexOf("tr") === 0;
  var T = tr ? {
    tag: { invite: "Davet", lobby: "Lobi daveti", club: "Kulüp", player: "Oyuncu kartı", match: "Maç özeti", moment: "Paylaşılan an", news: "Duyuru" },
    title: {
      invite: value ? value + " seni Pocket Bucket'a çağırıyor!" : "Pocket Bucket'a davetlisin!",
      lobby: "Bir lobi davetin var!",
      club: value ? value + " kulübüne davetlisin!" : "Bir kulübe davetlisin!",
      player: value ? "@" + value + " oyuncu kartı" : "Bir oyuncu kartı",
      match: "Bir maçın özeti",
      moment: "Maçtan bir an paylaşıldı!",
      news: "Pocket Bucket duyurusu"
    },
    game: "Tam saha piksel basketbol: 2v2 ve 3v3. Oyunu açınca ne yapmak istediğini sorar.",
    open: "Oyunu aç", get: "Oyunu indir",
    copied: "Bağlantı kopyalandı: oyunu kurup ilk açtığında sana soracak.",
    note: "Google Play ve App Store sayfaları oyun yayımlanınca açılacak; iPhone'da TestFlight ile hemen oynayabilirsin."
  } : {
    tag: { invite: "Invite", lobby: "Lobby invite", club: "Club", player: "Player card", match: "Match summary", moment: "Shared moment", news: "Notice" },
    title: {
      invite: value ? value + " invites you to Pocket Bucket!" : "You're invited to Pocket Bucket!",
      lobby: "You have a lobby invite!",
      club: value ? "You're invited to the " + value + " club!" : "You're invited to a club!",
      player: value ? "@" + value + "'s player card" : "A player card",
      match: "A match summary",
      moment: "A moment from a match was shared!",
      news: "A Pocket Bucket notice"
    },
    game: "Full-court pixel basketball: 2v2 and 3v3. The game asks what you want to do when it opens.",
    open: "Open the game", get: "Get the game",
    copied: "Link copied: the game offers it the first time you open it.",
    note: "The Google Play and App Store pages open once the game is published; on iPhone you can play now with TestFlight."
  };
  var $ = function (id) { return document.getElementById(id); };
  var PLAY = $("play").href;
  var TESTFLIGHT = $("testflight").href;
  document.documentElement.lang = tr ? "tr" : "en";
  document.title = T.title[kind] + " · Pocket Bucket";
  $("kind").textContent = T.tag[kind];
  $("title").textContent = T.title[kind];
  $("game").textContent = T.game;
  $("note").textContent = T.note;
  var open = $("open"), get = $("get");
  open.textContent = T.open;
  get.textContent = T.get;
  // the link the game reads (the page's own address, always on the https host)
  var link = SITE + spec[0] + (location.search || "");
  var q = spec[0] + (location.search || "");
  var ua = navigator.userAgent || "";
  var android = /Android/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (android) {
    open.href = "intent://" + q + "#Intent;scheme=avp3game;package=" + PKG +
      ";S.browser_fallback_url=" + encodeURIComponent(PLAY) + ";end";
    open.hidden = false;
  } else if (ios) {
    open.href = "avp3game://" + q;
    open.hidden = false;
    open.addEventListener("click", function (ev) {
      ev.preventDefault();
      var started = Date.now();
      location.href = open.href;              // installed: the game opens and this page goes to the background
      setTimeout(function () {
        if (!document.hidden && Date.now() - started < 2500) location.href = TESTFLIGHT;
      }, 1500);
    });
  }
  function copy(text, done) {
    var fallback = function () {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }
  get.hidden = !(android || ios);
  get.addEventListener("click", function () {
    copy(link, function () {
      $("copied").textContent = T.copied;
      $("copied").hidden = false;
      setTimeout(function () { location.href = ios ? TESTFLIGHT : PLAY; }, 900);
    });
  });
})();
