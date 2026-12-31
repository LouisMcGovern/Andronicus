/* A matching board: two columns, tap a word then its translation.
 * Used by Summit (against the clock) and by the rapids in the vocabulary game.
 *
 * AndPairs.board({ rows, next(onBoard) -> { id, a, b } | null, ok(pair, el), bad(first, second, el), empty(), hint })
 *   -> { node, key(n), stop() }
 */
(function () {
  "use strict";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (tag === "button") e.type = "button";
    return e;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function board(o) {
    var node = el("div", "pb");
    var cols = [el("div", "pb__col"), el("div", "pb__col")];
    node.appendChild(cols[0]);
    node.appendChild(cols[1]);
    var cells = [[], []];
    var live = {}; // id -> pair on the board
    var picked = null;
    var stopped = false;
    var timer = null;

    function make(side) {
      var b = el("button", "pb__cell is-empty");
      b.disabled = true;
      var num = el("span", "pb__key");
      var txt = el("span", "pb__txt");
      b.appendChild(num);
      b.appendChild(txt);
      b.addEventListener("click", function () {
        tap(b);
      });
      b._side = side;
      cols[side].appendChild(b);
      cells[side].push(b);
      num.textContent = String(cells[side].length);
      return b;
    }
    for (var i = 0; i < o.rows; i += 1) {
      make(0);
      make(1);
    }

    function put(cell, pair, side) {
      cell._pair = pair;
      cell.disabled = false;
      cell.className = "pb__cell is-in";
      var text = side ? pair.b : pair.a;
      cell.lastChild.textContent = text;
      cell.classList.toggle("is-long", text.length > 17);
    }
    function gaps(side) {
      return cells[side].filter(function (c) {
        return !c._pair;
      });
    }
    function fill() {
      if (stopped) return;
      var left = gaps(0);
      var fresh = [];
      while (fresh.length < left.length) {
        var p = o.next(Object.keys(live).map(function (k) { return live[k]; }));
        if (!p) break;
        live[p.id] = p;
        fresh.push(p);
      }
      shuffle(left);
      var right = shuffle(gaps(1));
      fresh.forEach(function (p, i) {
        put(left[i], p, 0);
        put(right[i], p, 1);
      });
      if (!Object.keys(live).length && o.empty) o.empty();
    }
    function clear(cell) {
      cell._pair = null;
      cell.disabled = true;
      cell.classList.remove("is-picked");
      cell.classList.add("is-gone");
    }
    function tap(cell) {
      if (stopped || cell.disabled || !cell._pair) return;
      if (picked === cell) {
        cell.classList.remove("is-picked");
        picked = null;
        return;
      }
      if (!picked || picked._side === cell._side) {
        if (picked) picked.classList.remove("is-picked");
        picked = cell;
        cell.classList.add("is-picked");
        return;
      }
      var first = picked;
      picked = null;
      first.classList.remove("is-picked");
      if (first._pair.id === cell._pair.id) {
        var pair = cell._pair;
        delete live[pair.id];
        clear(first);
        clear(cell);
        o.ok(pair, cell);
        // New words arrive two at a time, so the last gap never gives the answer away.
        if (!Object.keys(live).length) {
          clearTimeout(timer);
          timer = setTimeout(fill, 220);
        } else if (gaps(0).length >= 2) {
          clearTimeout(timer);
          timer = setTimeout(fill, 320);
        }
      } else {
        [first, cell].forEach(function (c) {
          c.classList.remove("is-in", "is-bad");
          void c.offsetWidth;
          c.classList.add("is-bad");
        });
        o.bad(first._pair, cell._pair, cell);
      }
    }
    fill();
    return {
      node: node,
      /** Number keys: 1–5 pick on the left, then on the right. */
      key: function (n) {
        var c = cells[picked && picked._side === 0 ? 1 : 0][n - 1];
        if (c) tap(c);
      },
      stop: function () {
        stopped = true;
        clearTimeout(timer);
        node.classList.add("is-stopped");
      },
    };
  }

  window.AndPairs = { board: board, shuffle: shuffle, el: el };
})();
