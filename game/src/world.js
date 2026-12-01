// The world: one valley of pines, boulders and berry bushes, grown from
// a seed. Every gatherable thing is a node with the hits it has left;
// the clearing in the middle is kept empty so the player always starts
// somewhere they can see.
window.EF = window.EF || {};

EF.createWorld = function (rng) {
  const cfg = EF.CONFIG;
  const nodes = [];
  const cx = cfg.worldW / 2;
  const cy = cfg.worldH / 2;

  function farFromOthers(x, y, gap) {
    if (Math.hypot(x - cx, y - cy) < 190) return false; // the clearing
    for (const n of nodes) {
      if (Math.hypot(x - n.x, y - n.y) < gap) return false;
    }
    return true;
  }

  function scatter(kind, count, hits, gap) {
    let placed = 0;
    let tries = 0;
    while (placed < count && tries < count * 40) {
      tries++;
      const x = rng.range(70, cfg.worldW - 70);
      const y = rng.range(90, cfg.worldH - 60);
      if (!farFromOthers(x, y, gap)) continue;
      nodes.push({
        kind: kind,
        x: x,
        y: y,
        hits: hits,
        maxHits: hits,
        bare: false,
        regrowT: 0,
        sway: rng.range(0, Math.PI * 2),
      });
      placed++;
    }
  }

  scatter("pine", 46, 3, 95);
  scatter("rock", 26, 3, 110);
  scatter("bush", 22, 1, 105);

  // Ground dressing the renderer paints under everything: grass tufts
  // and bare dirt, fixed for the seed.
  const decor = [];
  for (let i = 0; i < 260; i++) {
    decor.push({
      x: rng.range(20, cfg.worldW - 20),
      y: rng.range(20, cfg.worldH - 20),
      r: rng.range(6, 22),
      dirt: rng.next() < 0.3,
    });
  }

  return { nodes: nodes, decor: decor };
};

// The nearest node of any kind within reach of the player, or null.
// Bushes that have been picked bare do not count until they regrow.
EF.nearestNode = function (world, x, y, range) {
  let best = null;
  let bestD = range;
  for (const n of world.nodes) {
    if (n.hits <= 0) continue;
    if (n.kind === "bush" && n.bare) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
};
