/**
 * Andronicus: a woodland animal turns up for streaks and milestones on the river.
 *
 * window.AndForestCele.play({ animal, title, sub, over })
 *   animal: hedgehog | rabbit | squirrel | badger | fox | bear | stag
 *
 *   over:   the river picture; the animal looks in from its right-hand bank, so the question stays readable
 *
 * The portraits are painted hair by hair (art/*.webp), each with a second one, eyes closed,
 * for the blink. It never blocks the game: taps go straight through.
 */
(function () {
  "use strict";

  var ANIMALS = ["hedgehog", "rabbit", "squirrel", "badger", "fox", "bear", "stag"];
  var active = null;

  function still() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function picture(name, cls) {
    var img = new Image();
    img.src = "art/" + name + ".webp";
    img.alt = "";
    img.className = cls;
    img.decoding = "async";
    return img;
  }

  function play(opts) {
    opts = opts || {};
    var animal = ANIMALS.indexOf(opts.animal) >= 0 ? opts.animal : "hedgehog";
    if (active && active.parentNode) active.parentNode.removeChild(active);

    var o = document.createElement("div");
    o.className = "fc fc--" + animal + (still() ? " fc--still" : "");
    o.setAttribute("role", "status");

    var spot = document.createElement("div");
    spot.className = "fc-spot";
    var actor = document.createElement("div");
    actor.className = "fc-actor";
    var face = picture(animal, "fc-face");
    actor.appendChild(face);
    actor.appendChild(picture(animal + "-blink", "fc-face fc-face--blink"));
    spot.appendChild(actor);
    o.appendChild(spot);

    var card = document.createElement("div");
    card.className = "fc-card";
    var t = document.createElement("strong");
    t.textContent = opts.title || "";
    card.appendChild(t);
    if (opts.sub) {
      var s = document.createElement("span");
      s.textContent = opts.sub;
      card.appendChild(s);
    }
    o.appendChild(card);
    var bank = opts.over && opts.over.isConnected ? opts.over : null;
    if (bank && bank.clientHeight > 60) {
      o.classList.add("fc--bank");
      bank.appendChild(o);
    } else document.body.appendChild(o);
    active = o;

    // Start only once the picture is there, so the animal never pops in half-loaded.
    var started = false;
    function start() {
      if (started || active !== o) return;
      started = true;
      o.classList.add("is-on");
      if (window.AndScenes) {
        if (animal === "stag" || animal === "bear") window.AndScenes.shower("forest");
        else setTimeout(function () { window.AndScenes.burst("forest", spot, 3); }, 260);
      }
      try {
        if (navigator.vibrate) navigator.vibrate([8, 30, 8]);
      } catch (e) {}
      var life = animal === "stag" || animal === "bear" ? 4400 : 3300;
      setTimeout(function () { o.classList.add("is-leaving"); }, life);
      setTimeout(function () {
        if (o.parentNode) o.parentNode.removeChild(o);
        if (active === o) active = null;
      }, life + 400);
    }
    if (face.complete) start();
    else {
      face.onload = start;
      face.onerror = start;
      setTimeout(start, 900);
    }
    return o;
  }

  window.AndForestCele = { play: play, animals: ANIMALS };
})();
