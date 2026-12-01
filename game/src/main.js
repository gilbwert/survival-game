// Emberfall's rules: the state of one run and the step that advances
// it. Survive the valley: gather by day, build a campfire before dark,
// and do not let the wolves — or an empty belly — finish you.
//
// Controls: WASD or arrows move · E gather · F build campfire ·
// Space swing the axe · Q eat · Enter start · R restart.
window.EF = window.EF || {};

EF.createGame = function (seed) {
  const cfg = EF.CONFIG;
  const rng = EF.makeRng(seed);
  return {
    seed: seed,
    rng: rng,
    world: EF.createWorld(rng),
    time: 0,
    cycleT: 25, // start mid-morning
    day: 1,
    started: false,
    over: false,
    player: {
      x: cfg.worldW / 2,
      y: cfg.worldH / 2,
      hp: cfg.maxHealth,
      hunger: cfg.maxHunger - 15,
      face: 1,
      swingT: 0,
      swingCd: 0,
      hurtT: 0,
    },
    inv: { wood: 0, stone: 0, berry: 2, meat: 0 },
    fires: [],
    wolves: [],
    drops: [],
    cam: { x: 0, y: 0 },
    hint: "",
    wolvesFleeing: false,
  };
};

EF.isNight = function (s) {
  return s.cycleT >= EF.CONFIG.dayLength;
};

function spawnWolves(s) {
  const cfg = EF.CONFIG;
  const count = Math.min(2 + s.day, 7);
  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let tries = 0;
    do {
      const side = s.rng.int(0, 3);
      x = side === 0 ? 40 : side === 1 ? cfg.worldW - 40 : s.rng.range(40, cfg.worldW - 40);
      y = side === 2 ? 40 : side === 3 ? cfg.worldH - 40 : s.rng.range(40, cfg.worldH - 40);
      tries++;
    } while (Math.hypot(x - s.player.x, y - s.player.y) < 430 && tries < 20);
    s.wolves.push({ x: x, y: y, hp: EF.CONFIG.wolfHealth, biteCd: 0, face: 1 });
  }
}

function gather(s, node) {
  if (node.kind === "pine") {
    s.inv.wood++;
    node.hits--;
  } else if (node.kind === "rock") {
    s.inv.stone++;
    node.hits--;
  } else if (node.kind === "bush") {
    s.inv.berry += 2;
    node.bare = true;
    node.regrowT = 45;
  }
}

function buildFire(s) {
  const cfg = EF.CONFIG;
  const cost = cfg.campfireCost;
  if (s.inv.wood < cost.wood || s.inv.stone < cost.stone) return;
  const x = s.player.x + s.player.face * 34;
  const y = s.player.y + 10;
  for (const f of s.fires) {
    if (Math.hypot(f.x - x, f.y - y) < 70) return; // never stack fires
  }
  s.inv.wood -= cost.wood;
  s.inv.stone -= cost.stone;
  s.fires.push({ x: x, y: y, flick: s.rng.range(0, 6) });
}

function eat(s) {
  const cfg = EF.CONFIG;
  const p = s.player;
  if (s.inv.meat > 0 && p.hp <= cfg.maxHealth - 35) {
    s.inv.meat--;
    p.hunger = Math.min(cfg.maxHunger, p.hunger + cfg.meatFood);
    p.hp = Math.min(cfg.maxHealth, p.hp + cfg.meatHeal);
  } else if (s.inv.berry > 0) {
    s.inv.berry--;
    p.hunger = Math.min(cfg.maxHunger, p.hunger + cfg.berryFood);
  } else if (s.inv.meat > 0) {
    s.inv.meat--;
    p.hunger = Math.min(cfg.maxHunger, p.hunger + cfg.meatFood);
    p.hp = Math.min(cfg.maxHealth, p.hp + cfg.meatHeal);
  }
}

function swing(s) {
  const cfg = EF.CONFIG;
  const p = s.player;
  p.swingT = cfg.swingTime;
  p.swingCd = cfg.swingCooldown;
  for (const w of s.wolves) {
    const dx = w.x - p.x;
    const dy = w.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > cfg.swingRange) continue;
    if (d > 26 && dx * p.face < 0) continue; // behind the swing
    w.hp--;
    w.x += (dx / (d || 1)) * 26;
    w.y += (dy / (d || 1)) * 26;
  }
  s.wolves = s.wolves.filter(function (w) {
    if (w.hp > 0) return true;
    s.drops.push({ x: w.x, y: w.y, kind: "meat" });
    return false;
  });
}

function stepWolves(s, dt) {
  const cfg = EF.CONFIG;
  const p = s.player;
  for (const w of s.wolves) {
    let dx = p.x - w.x;
    let dy = p.y - w.y;
    let d = Math.hypot(dx, dy) || 1;
    if (s.wolvesFleeing) {
      dx = -dx;
      dy = -dy;
    }
    let vx = (dx / d) * cfg.wolfSpeed;
    let vy = (dy / d) * cfg.wolfSpeed;
    // Firelight is a wall: cancel any step that would cross into a
    // campfire's ring, which leaves the wolf circling the light.
    if (!s.wolvesFleeing) {
      for (const f of s.fires) {
        const fx = w.x - f.x;
        const fy = w.y - f.y;
        const fd = Math.hypot(fx, fy) || 1;
        if (fd < cfg.fireSafeRadius + 26) {
          const nx = fx / fd;
          const ny = fy / fd;
          const into = vx * nx + vy * ny;
          if (into < 0) {
            vx -= into * nx;
            vy -= into * ny;
          }
        }
      }
    }
    w.x += vx * dt;
    w.y += vy * dt;
    w.face = vx >= 0 ? 1 : -1;
    w.biteCd -= dt;
    if (!s.wolvesFleeing && d < cfg.wolfBiteRange && w.biteCd <= 0) {
      w.biteCd = cfg.wolfBiteCooldown;
      p.hp -= cfg.wolfBiteDamage;
      p.hurtT = 0.3;
      p.x += (dx / d) * -12;
      p.y += (dy / d) * -12;
    }
  }
  if (s.wolvesFleeing) {
    s.wolves = s.wolves.filter(function (w) {
      return Math.hypot(w.x - p.x, w.y - p.y) < 780;
    });
  }
}

function computeHint(s) {
  const cfg = EF.CONFIG;
  const p = s.player;
  const node = EF.nearestNode(s.world, p.x, p.y, cfg.gatherRange);
  if (node) {
    if (node.kind === "pine") return "E — Chop the pine";
    if (node.kind === "rock") return "E — Crack the boulder";
    return "E — Pick berries";
  }
  if (s.inv.wood >= cfg.campfireCost.wood && s.inv.stone >= cfg.campfireCost.stone) {
    return "F — Build a campfire (5 wood · 3 stone)";
  }
  if (p.hunger < 45 && (s.inv.berry > 0 || s.inv.meat > 0)) return "Q — Eat something";
  if (EF.isNight(s)) return "Night: stay in the firelight";
  return "Gather wood and stone before dark";
}

EF.stepGame = function (s, dt) {
  const cfg = EF.CONFIG;
  const p = s.player;

  if (!s.started) {
    if (EF.Input.wasPressed("Enter")) s.started = true;
    updateCamera(s);
    return;
  }
  if (s.over) {
    if (EF.Input.wasPressed("KeyR")) {
      const fresh = EF.createGame(s.seed);
      for (const k of Object.keys(fresh)) s[k] = fresh[k];
      s.started = true;
    }
    return;
  }

  s.time += dt;

  // The clock: dawn starts a new day and sends the wolves running.
  const cycleLen = cfg.dayLength + cfg.nightLength;
  const before = s.cycleT;
  s.cycleT += dt;
  if (before < cfg.dayLength && s.cycleT >= cfg.dayLength) spawnWolves(s);
  if (s.cycleT >= cycleLen) {
    s.cycleT -= cycleLen;
    s.day++;
    s.wolvesFleeing = true;
  }
  if (s.wolvesFleeing && !EF.isNight(s) && s.wolves.length === 0) {
    s.wolvesFleeing = false;
  }

  // Movement.
  const held = EF.Input.held();
  let mx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
  let my = (held.down ? 1 : 0) - (held.up ? 1 : 0);
  if (mx !== 0) p.face = mx;
  const len = Math.hypot(mx, my) || 1;
  p.x = Math.min(cfg.worldW - 24, Math.max(24, p.x + (mx / len) * cfg.playerSpeed * dt));
  p.y = Math.min(cfg.worldH - 24, Math.max(24, p.y + (my / len) * cfg.playerSpeed * dt));

  // Actions.
  if (EF.Input.wasPressed("KeyE")) {
    const node = EF.nearestNode(s.world, p.x, p.y, cfg.gatherRange);
    if (node) gather(s, node);
  }
  if (EF.Input.wasPressed("KeyF")) buildFire(s);
  if (EF.Input.wasPressed("KeyQ")) eat(s);
  if ((EF.Input.wasPressed("Space") || EF.Input.wasPressed("KeyJ")) && p.swingCd <= 0) {
    swing(s);
  }
  p.swingCd = Math.max(0, p.swingCd - dt);
  p.swingT = Math.max(0, p.swingT - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);

  // Bushes grow back.
  for (const n of s.world.nodes) {
    if (n.kind === "bush" && n.bare) {
      n.regrowT -= dt;
      if (n.regrowT <= 0) {
        n.bare = false;
        n.hits = 1;
      }
    }
  }

  stepWolves(s, dt);

  // Meat on the ground is picked up by walking over it.
  s.drops = s.drops.filter(function (d) {
    if (Math.hypot(d.x - p.x, d.y - p.y) < 24) {
      s.inv.meat++;
      return false;
    }
    return true;
  });

  // Hunger, starvation, and the fire's slow healing.
  p.hunger = Math.max(0, p.hunger - cfg.hungerPerSecond * dt);
  if (p.hunger <= 0) p.hp -= cfg.starvePerSecond * dt;
  let nearFire = false;
  for (const f of s.fires) {
    if (Math.hypot(f.x - p.x, f.y - p.y) < cfg.fireHealRadius) nearFire = true;
  }
  if (nearFire && p.hp > 0) {
    p.hp = Math.min(cfg.maxHealth, p.hp + cfg.fireHealPerSecond * dt);
  }
  if (p.hp <= 0) {
    p.hp = 0;
    s.over = true;
  }

  s.hint = computeHint(s);
  updateCamera(s);
};

function updateCamera(s) {
  const cfg = EF.CONFIG;
  s.cam.x = Math.min(cfg.worldW - cfg.viewW, Math.max(0, s.player.x - cfg.viewW / 2));
  s.cam.y = Math.min(cfg.worldH - cfg.viewH, Math.max(0, s.player.y - cfg.viewH / 2));
}

// Boot: a ?shot=<scene>&seed=<n> page renders one deterministic frame
// for the screenshots and stops; any other page plays.
(function boot() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  EF.Input.attach();
  const params = new URLSearchParams(window.location.search);
  const seed = parseInt(params.get("seed") || "7", 10) || 7;
  const shot = params.get("shot");
  const s = EF.createGame(seed);
  if (shot) {
    EF.applyShot(s, shot);
    EF.draw(ctx, s);
    window.__shotReady = true;
    return;
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    EF.stepGame(s, dt);
    EF.draw(ctx, s);
    EF.Input.endFrame();
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();
