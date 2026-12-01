// A tiny seeded random generator (mulberry32). The world is grown from
// one seed so a given seed always grows the same forest, which is what
// makes the screenshot scenes reproducible.
window.EF = window.EF || {};

EF.makeRng = function (seed) {
  let a = seed >>> 0;
  function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next: next,
    range: function (lo, hi) {
      return lo + next() * (hi - lo);
    },
    int: function (lo, hi) {
      return Math.floor(lo + next() * (hi - lo + 1));
    },
    pick: function (list) {
      return list[Math.floor(next() * list.length)];
    },
  };
};
