/* Forest celebrations for the stepping-stones game.
 * A different woodland animal turns up for streaks (10, 20, 30… in a row) and for
 * milestones (10, 50, 100, 500, 1000 stones crossed), each with its own entrance.
 * window.AndForestCele.play({ animal, title, sub })
 * Animals: hedgehog, rabbit, squirrel, owl, badger, fox, bear, stag.
 * Drawn as SVG (front-facing, 160×160, feet on y≈150); moving parts carry classes
 * (fc-arm-r, fc-ears, fc-tail, fc-wing-l/-r, fc-eyes, fc-mouth-open…) that styles.css animates. */
(function () {
  "use strict";

  var INK = "#1f2430";

  function eye(x, y, r) {
    r = r || 4.2;
    return (
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + INK + '"/>' +
      '<circle cx="' + (x + r * 0.35) + '" cy="' + (y - r * 0.4) + '" r="' + r * 0.36 + '" fill="#fff"/>'
    );
  }
  function eyes(y, gap, r) {
    y = y || 66;
    gap = gap || 11;
    return '<g class="fc-eyes">' + eye(80 - gap, y, r) + eye(80 + gap, y, r) + "</g>";
  }
  function cheeks(y, gap, col) {
    y = y || 76;
    gap = gap || 19;
    col = col || "rgba(240,120,120,0.35)";
    return (
      '<ellipse cx="' + (80 - gap) + '" cy="' + y + '" rx="5" ry="3" fill="' + col + '"/>' +
      '<ellipse cx="' + (80 + gap) + '" cy="' + y + '" rx="5" ry="3" fill="' + col + '"/>'
    );
  }
  function smile(y, w) {
    y = y || 82;
    w = w || 5;
    return (
      '<path d="M' + (80 - w) + " " + y + " Q80 " + (y + w) + " " + (80 + w) + " " + y +
      '" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/>'
    );
  }
  /** Arms pivot at the shoulder: the right one (on screen) waves. */
  function arms(col, y) {
    y = y || 104;
    return (
      '<ellipse class="fc-arm-l" cx="52" cy="' + (y + 12) + '" rx="8" ry="15" fill="' + col + '" style="transform-origin:52px ' + y + 'px"/>' +
      '<ellipse class="fc-arm-r" cx="108" cy="' + (y + 12) + '" rx="8" ry="15" fill="' + col + '" style="transform-origin:108px ' + y + 'px"/>'
    );
  }
  function feet(col) {
    return (
      '<ellipse cx="66" cy="148" rx="12" ry="6" fill="' + col + '"/>' +
      '<ellipse cx="94" cy="148" rx="12" ry="6" fill="' + col + '"/>'
    );
  }

  var ANIMALS = {
    hedgehog: function () {
      var spikes = "";
      for (var i = 0; i <= 16; i += 1) {
        var a = Math.PI + (i / 16) * Math.PI;
        var a2 = a + Math.PI / 32;
        var x1 = 80 + Math.cos(a - Math.PI / 32) * 46;
        var y1 = 92 + Math.sin(a - Math.PI / 32) * 54;
        var x2 = 80 + Math.cos(a) * 66;
        var y2 = 92 + Math.sin(a) * 74;
        var x3 = 80 + Math.cos(a2) * 46;
        var y3 = 92 + Math.sin(a2) * 54;
        spikes += '<path d="M' + x1.toFixed(1) + " " + y1.toFixed(1) + " L" + x2.toFixed(1) + " " + y2.toFixed(1) + " L" + x3.toFixed(1) + " " + y3.toFixed(1) + 'Z" fill="#6b4a33"/>';
      }
      return (
        '<g class="fc-body">' +
        spikes +
        '<path d="M22 150 C14 104 34 40 80 40 C126 40 146 104 138 150 Z" fill="#7b5638"/>' +
        feet("#5a3d28") +
        '<ellipse cx="80" cy="116" rx="30" ry="32" fill="#e9cfa8"/>' +
        arms("#d9b98c") +
        '<ellipse cx="80" cy="72" rx="30" ry="26" fill="#efd8b4"/>' +
        '<circle cx="56" cy="50" r="8" fill="#d9b98c"/><circle cx="104" cy="50" r="8" fill="#d9b98c"/>' +
        eyes(68, 11) +
        '<ellipse cx="80" cy="80" rx="5.5" ry="4.5" fill="' + INK + '"/>' +
        cheeks(80, 20) +
        smile(87, 4) +
        "</g>"
      );
    },
    rabbit: function () {
      return (
        '<g class="fc-ears" style="transform-origin:80px 50px">' +
        '<ellipse cx="66" cy="24" rx="9" ry="28" fill="#d8d2cb" transform="rotate(-10 66 24)"/>' +
        '<ellipse cx="66" cy="26" rx="4.5" ry="20" fill="#f2b6c0" transform="rotate(-10 66 26)"/>' +
        '<ellipse cx="94" cy="24" rx="9" ry="28" fill="#d8d2cb" transform="rotate(10 94 24)"/>' +
        '<ellipse cx="94" cy="26" rx="4.5" ry="20" fill="#f2b6c0" transform="rotate(10 94 26)"/>' +
        "</g>" +
        feet("#c9c2ba") +
        '<ellipse cx="80" cy="116" rx="30" ry="32" fill="#e4dfd9"/>' +
        '<ellipse cx="80" cy="122" rx="18" ry="22" fill="#f7f4f0"/>' +
        arms("#d8d2cb") +
        '<circle cx="80" cy="70" r="28" fill="#e4dfd9"/>' +
        eyes(66, 11) +
        '<path d="M76 76 L84 76 L80 80 Z" fill="#e48a9a"/>' +
        '<path d="M80 80 Q77 85 73 84 M80 80 Q83 85 87 84" stroke="' + INK + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<rect x="77" y="84" width="6" height="6" rx="1.5" fill="#fff" stroke="#cfc8c0" stroke-width="0.8"/>' +
        cheeks(78, 19)
      );
    },
    squirrel: function () {
      return (
        '<path class="fc-tail" style="transform-origin:110px 140px" d="M104 144 C150 140 158 96 140 70 C124 48 140 24 122 14 C150 16 166 50 160 86 C156 120 138 150 104 150 Z" fill="#c4622d"/>' +
        '<path d="M150 40 C156 60 152 84 146 100" stroke="#e08a52" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>' +
        feet("#a9501f") +
        '<ellipse cx="80" cy="116" rx="28" ry="31" fill="#d0703a"/>' +
        '<ellipse cx="80" cy="122" rx="16" ry="21" fill="#f6e3cc"/>' +
        '<g class="fc-arm-l" style="transform-origin:58px 104px"><ellipse cx="66" cy="114" rx="8" ry="12" fill="#b85e2c"/></g>' +
        '<g class="fc-arm-r" style="transform-origin:102px 104px"><ellipse cx="94" cy="114" rx="8" ry="12" fill="#b85e2c"/></g>' +
        '<ellipse cx="80" cy="116" rx="8" ry="9" fill="#a8743f"/><path d="M71 112 Q80 102 89 112 Z" fill="#6b4a2a"/>' +
        '<path d="M57 52 L54 28 L70 44 Z" fill="#c4622d"/><path d="M103 52 L106 28 L90 44 Z" fill="#c4622d"/>' +
        '<circle cx="80" cy="70" r="27" fill="#d0703a"/>' +
        '<ellipse cx="80" cy="80" rx="14" ry="11" fill="#f6e3cc"/>' +
        eyes(66, 11) +
        '<ellipse cx="80" cy="76" rx="4" ry="3" fill="' + INK + '"/>' +
        smile(83, 4)
      );
    },
    owl: function () {
      var chevrons = "";
      for (var r = 0; r < 3; r += 1) {
        for (var c = 0; c < 3; c += 1) {
          var x = 68 + c * 12 + (r % 2 ? 6 : 0);
          var y = 112 + r * 10;
          if (x > 98) continue;
          chevrons += '<path d="M' + (x - 4) + " " + y + " Q" + x + " " + (y + 5) + " " + (x + 4) + " " + y + '" stroke="#a37a52" stroke-width="2" fill="none"/>';
        }
      }
      return (
        '<g class="fc-wing-l" style="transform-origin:52px 92px"><path d="M52 90 C26 96 22 130 40 148 C46 132 52 116 56 100 Z" fill="#7a5436"/></g>' +
        '<g class="fc-wing-r" style="transform-origin:108px 92px"><path d="M108 90 C134 96 138 130 120 148 C114 132 108 116 104 100 Z" fill="#7a5436"/></g>' +
        '<path d="M52 44 L56 22 L68 38 Z" fill="#8a6142"/><path d="M108 44 L104 22 L92 38 Z" fill="#8a6142"/>' +
        '<ellipse cx="80" cy="96" rx="34" ry="54" fill="#8a6142"/>' +
        '<ellipse cx="80" cy="120" rx="22" ry="26" fill="#e9d6b8"/>' +
        chevrons +
        '<circle cx="67" cy="66" r="15" fill="#f3e6cf"/><circle cx="93" cy="66" r="15" fill="#f3e6cf"/>' +
        '<g class="fc-eyes">' +
        '<circle cx="67" cy="66" r="8" fill="#f3b23a"/><circle cx="93" cy="66" r="8" fill="#f3b23a"/>' +
        eye(67, 66, 4.6) + eye(93, 66, 4.6) +
        "</g>" +
        '<path d="M76 76 L84 76 L80 86 Z" fill="#e0952d"/>' +
        '<path d="M66 150 l-4 -6 M70 150 l0 -7 M74 150 l4 -6 M86 150 l-4 -6 M90 150 l0 -7 M94 150 l4 -6" stroke="#e0952d" stroke-width="3" stroke-linecap="round"/>'
      );
    },
    badger: function () {
      return (
        feet("#2b2b2e") +
        '<ellipse cx="80" cy="116" rx="32" ry="32" fill="#8f939a"/>' +
        '<ellipse cx="80" cy="122" rx="18" ry="22" fill="#c9ccd1"/>' +
        arms("#2f3034") +
        '<circle cx="58" cy="48" r="8" fill="#2f3034"/><circle cx="102" cy="48" r="8" fill="#2f3034"/>' +
        '<circle cx="58" cy="48" r="4" fill="#e7e7e7"/><circle cx="102" cy="48" r="4" fill="#e7e7e7"/>' +
        '<ellipse cx="80" cy="70" rx="30" ry="28" fill="#f2f2f0"/>' +
        '<path d="M60 46 C64 60 66 74 72 88 L62 86 C56 74 54 60 56 50 Z" fill="#2f3034"/>' +
        '<path d="M100 46 C96 60 94 74 88 88 L98 86 C104 74 106 60 104 50 Z" fill="#2f3034"/>' +
        '<g class="fc-eyes">' + eye(67, 68, 3.6) + eye(93, 68, 3.6) + "</g>" +
        '<circle cx="67" cy="66.5" r="1.2" fill="#fff"/><circle cx="93" cy="66.5" r="1.2" fill="#fff"/>' +
        '<ellipse cx="80" cy="86" rx="6" ry="4.5" fill="' + INK + '"/>' +
        smile(92, 4)
      );
    },
    fox: function () {
      return (
        '<g class="fc-tail" style="transform-origin:104px 138px">' +
        '<path d="M100 140 C140 146 160 118 152 88 C148 112 130 126 100 128 Z" fill="#e2702f"/>' +
        '<path d="M152 88 C156 100 152 114 144 122 C146 110 148 98 152 88 Z" fill="#fbf4ec"/>' +
        "</g>" +
        feet("#3a2a26") +
        '<ellipse cx="80" cy="116" rx="28" ry="32" fill="#e57a3b"/>' +
        '<path d="M64 98 C70 110 90 110 96 98 C98 120 92 142 80 146 C68 142 62 120 64 98 Z" fill="#fbf4ec"/>' +
        arms("#d9692e") +
        '<path d="M54 56 L54 20 L74 42 Z" fill="#d9692e"/><path d="M106 56 L106 20 L86 42 Z" fill="#d9692e"/>' +
        '<path d="M57 48 L57 28 L68 41 Z" fill="#3a2a26"/><path d="M103 48 L103 28 L92 41 Z" fill="#3a2a26"/>' +
        '<path d="M50 66 C50 48 64 40 80 40 C96 40 110 48 110 66 C110 82 96 96 80 98 C64 96 50 82 50 66 Z" fill="#e57a3b"/>' +
        '<path d="M51 70 C62 72 72 76 80 86 C88 76 98 72 109 70 C106 86 94 96 80 98 C66 96 54 86 51 70 Z" fill="#fbf4ec"/>' +
        eyes(66, 12) +
        '<ellipse cx="80" cy="84" rx="4.5" ry="3.4" fill="' + INK + '"/>' +
        '<path d="M80 88 Q77 92 73 91 M80 88 Q83 92 87 91" stroke="' + INK + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      );
    },
    bear: function () {
      return (
        feet("#5a3a26") +
        '<ellipse cx="80" cy="114" rx="36" ry="36" fill="#8b5a3c"/>' +
        '<ellipse cx="80" cy="120" rx="22" ry="24" fill="#c99b72"/>' +
        arms("#7a4d32", 98) +
        '<circle cx="52" cy="44" r="12" fill="#8b5a3c"/><circle cx="108" cy="44" r="12" fill="#8b5a3c"/>' +
        '<circle cx="52" cy="44" r="6" fill="#c99b72"/><circle cx="108" cy="44" r="6" fill="#c99b72"/>' +
        '<circle cx="80" cy="68" r="32" fill="#8b5a3c"/>' +
        '<ellipse cx="80" cy="80" rx="15" ry="12" fill="#d8b48e"/>' +
        eyes(62, 13) +
        '<ellipse cx="80" cy="74" rx="6" ry="4.5" fill="' + INK + '"/>' +
        '<g class="fc-mouth-shut">' + smile(84, 5) + "</g>" +
        '<g class="fc-mouth-open"><ellipse cx="80" cy="86" rx="7" ry="6" fill="#5b2a2a"/><ellipse cx="80" cy="89" rx="4" ry="2.4" fill="#e07c7c"/></g>'
      );
    },
    stag: function () {
      var antler = function (s) {
        // s = -1 left, 1 right
        var x = 80 + s * 14;
        return (
          '<path d="M' + x + " 42 C" + (x + s * 6) + " 26 " + (x + s * 14) + " 18 " + (x + s * 30) + " 8" +
          " M" + (x + s * 8) + " 28 C" + (x + s * 4) + " 18 " + (x + s * 2) + " 12 " + (x + s * 2) + " 4" +
          " M" + (x + s * 18) + " 18 C" + (x + s * 20) + " 10 " + (x + s * 18) + " 4 " + (x + s * 16) + " -2" +
          " M" + (x + s * 24) + " 13 C" + (x + s * 32) + " 16 " + (x + s * 38) + " 20 " + (x + s * 42) + " 24" +
          '" stroke="#e8d3a6" stroke-width="5" fill="none" stroke-linecap="round"/>'
        );
      };
      return (
        antler(-1) + antler(1) +
        '<g class="fc-sparkles">' +
        '<path d="M46 0 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffd75a"/>' +
        '<path d="M116 -4 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffd75a"/>' +
        '<path d="M80 -8 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 Z" fill="#fff4c2"/>' +
        "</g>" +
        feet("#4a3020") +
        '<ellipse cx="80" cy="116" rx="28" ry="33" fill="#a86c3f"/>' +
        '<ellipse cx="80" cy="112" rx="15" ry="20" fill="#f3e6d2"/>' +
        arms("#94592f") +
        '<path d="M50 54 C38 48 34 40 40 36 C48 38 56 44 60 52 Z" fill="#a86c3f"/>' +
        '<path d="M110 54 C122 48 126 40 120 36 C112 38 104 44 100 52 Z" fill="#a86c3f"/>' +
        '<path d="M80 40 C98 40 106 54 104 68 C102 84 92 98 80 100 C68 98 58 84 56 68 C54 54 62 40 80 40 Z" fill="#b5784a"/>' +
        '<ellipse cx="80" cy="88" rx="12" ry="10" fill="#e8d2b4"/>' +
        eyes(64, 11) +
        '<ellipse cx="80" cy="86" rx="5" ry="3.6" fill="' + INK + '"/>' +
        smile(92, 4)
      );
    },
  };

  /* Things in the scene around the animal. */
  var PROPS = {
    bush:
      '<svg class="fc-prop fc-prop--bush" viewBox="0 0 200 80" aria-hidden="true">' +
      '<ellipse cx="40" cy="58" rx="40" ry="28" fill="#4f8d4a"/><ellipse cx="100" cy="46" rx="48" ry="38" fill="#5fa257"/>' +
      '<ellipse cx="160" cy="58" rx="40" ry="28" fill="#4f8d4a"/><rect x="0" y="62" width="200" height="18" fill="#3f7a3c"/>' +
      '<circle cx="78" cy="36" r="4" fill="#e85c5c"/><circle cx="124" cy="44" r="4" fill="#e85c5c"/><circle cx="46" cy="50" r="3.5" fill="#e85c5c"/></svg>',
    hole:
      '<svg class="fc-prop fc-prop--hole" viewBox="0 0 200 40" aria-hidden="true">' +
      '<ellipse cx="100" cy="20" rx="92" ry="16" fill="#6b4a2f"/><ellipse cx="100" cy="18" rx="72" ry="10" fill="#2e2015"/></svg>',
    branch:
      '<svg class="fc-prop fc-prop--branch" viewBox="0 0 260 40" aria-hidden="true">' +
      '<path d="M0 22 C60 16 140 28 260 18 L260 30 C140 40 60 28 0 34 Z" fill="#6e4a2e"/>' +
      '<ellipse cx="40" cy="14" rx="14" ry="6" fill="#5fa257" transform="rotate(-20 40 14)"/>' +
      '<ellipse cx="220" cy="12" rx="14" ry="6" fill="#5fa257" transform="rotate(20 220 12)"/></svg>',
    vine: '<span class="fc-prop fc-prop--vine" aria-hidden="true"></span>',
    glow: '<span class="fc-prop fc-prop--glow" aria-hidden="true"></span>',
  };

  var SCENES = {
    hedgehog: { back: "", front: "bush", clip: true, leaves: 16 },
    rabbit: { back: "", front: "", clip: false, leaves: 16 },
    squirrel: { back: "vine", front: "", clip: false, leaves: 18 },
    owl: { back: "", front: "branch", clip: false, leaves: 22 },
    badger: { back: "hole", front: "", clip: true, leaves: 22, dirt: true },
    fox: { back: "", front: "", clip: false, leaves: 26 },
    bear: { back: "", front: "", clip: true, leaves: 30, shake: true },
    stag: { back: "glow", front: "", clip: false, leaves: 44, gold: true },
  };

  var DURATION = { stag: 4600, bear: 4000 };

  var LEAF_COLOURS = ["#5fa257", "#3f7a3c", "#8cc56b", "#c9a23a", "#d9772f", "#a8c94f"];
  var GOLD = ["#ffd75a", "#f2b632", "#fff0a8"];

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  var activeOverlay = null;

  function play(opts) {
    opts = opts || {};
    var animal = ANIMALS[opts.animal] ? opts.animal : "hedgehog";
    var scene = SCENES[animal];
    if (activeOverlay && activeOverlay.parentNode) activeOverlay.parentNode.removeChild(activeOverlay);

    var o = document.createElement("div");
    o.className = "fc-overlay fc--" + animal + (reducedMotion() ? " fc--still" : "");
    o.setAttribute("role", "status");
    o.setAttribute("aria-live", "polite");

    // Falling leaves (and gold for the big one)
    var leaves = document.createElement("div");
    leaves.className = "fc-leaves";
    leaves.setAttribute("aria-hidden", "true");
    var n = reducedMotion() ? 0 : scene.leaves;
    for (var i = 0; i < n; i += 1) {
      var leaf = document.createElement("span");
      var gold = scene.gold && i % 3 === 0;
      leaf.className = "fc-leaf" + (gold ? " fc-leaf--gold" : "");
      leaf.style.left = Math.random() * 100 + "%";
      leaf.style.background = gold
        ? GOLD[i % GOLD.length]
        : LEAF_COLOURS[Math.floor(Math.random() * LEAF_COLOURS.length)];
      leaf.style.setProperty("--fc-sway", (Math.random() * 120 - 60).toFixed(0) + "px");
      leaf.style.setProperty("--fc-spin", (Math.random() * 720 - 360).toFixed(0) + "deg");
      leaf.style.animationDelay = (0.2 + Math.random() * 1.4).toFixed(2) + "s";
      leaf.style.animationDuration = (2.2 + Math.random() * 1.6).toFixed(2) + "s";
      var size = 8 + Math.random() * 10;
      leaf.style.width = size + "px";
      leaf.style.height = size * 0.62 + "px";
      leaves.appendChild(leaf);
    }
    o.appendChild(leaves);

    var stage = document.createElement("div");
    stage.className = "fc-stage";

    var bubble = document.createElement("div");
    bubble.className = "fc-bubble";
    var t = document.createElement("strong");
    t.textContent = opts.title || "";
    bubble.appendChild(t);
    if (opts.sub) {
      var s = document.createElement("span");
      s.textContent = opts.sub;
      bubble.appendChild(s);
    }
    stage.appendChild(bubble);

    var spot = document.createElement("div");
    spot.className = "fc-spot";
    if (scene.back) spot.insertAdjacentHTML("beforeend", PROPS[scene.back]);
    var clip = document.createElement("div");
    clip.className = "fc-clip" + (scene.clip ? " is-clipped" : "");
    var actor = document.createElement("div");
    actor.className = "fc-actor";
    actor.innerHTML =
      '<svg viewBox="0 -12 160 166" class="fc-animal" aria-hidden="true">' + ANIMALS[animal]() + "</svg>";
    clip.appendChild(actor);
    spot.appendChild(clip);
    if (scene.front) spot.insertAdjacentHTML("beforeend", PROPS[scene.front]);
    if (scene.dirt && !reducedMotion()) {
      for (var d = 0; d < 12; d += 1) {
        var clod = document.createElement("span");
        clod.className = "fc-dirt";
        clod.style.setProperty("--fc-dx", (Math.random() * 220 - 110).toFixed(0) + "px");
        clod.style.setProperty("--fc-dy", (-60 - Math.random() * 110).toFixed(0) + "px");
        clod.style.animationDelay = (0.15 + Math.random() * 0.25).toFixed(2) + "s";
        spot.appendChild(clod);
      }
    }
    stage.appendChild(spot);
    o.appendChild(stage);

    document.body.appendChild(o);
    activeOverlay = o;
    if (scene.shake && !reducedMotion()) {
      setTimeout(function () {
        document.body.classList.add("fc-shake");
        setTimeout(function () {
          document.body.classList.remove("fc-shake");
        }, 500);
      }, 1250);
    }
    try {
      if (navigator.vibrate) navigator.vibrate(animal === "stag" ? [10, 40, 10, 40, 30] : [8, 30, 8]);
    } catch (e) {}
    var life = DURATION[animal] || 3600;
    setTimeout(function () {
      o.classList.add("is-leaving");
    }, life - 350);
    setTimeout(function () {
      if (o.parentNode) o.parentNode.removeChild(o);
      if (activeOverlay === o) activeOverlay = null;
    }, life);
    return o;
  }

  window.AndForestCele = { play: play, animals: Object.keys(ANIMALS) };
})();
