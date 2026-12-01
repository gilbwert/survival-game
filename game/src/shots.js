// The screenshot scenes: fixed set-ups the capture script loads with
// ?shot=<name>&seed=1. Each one arranges a real game state — the same
// state the step function would reach in play — and the renderer draws
// it exactly as it draws a live frame.
window.EF = window.EF || {};

EF.applyShot = function (s, name) {
  const cfg = EF.CONFIG;
  const p = s.player;

  function nearest(kind, x, y) {
    let best = null;
    let bestD = Infinity;
    for (const n of s.world.nodes) {
      if (n.kind !== kind) continue;
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }

  if (name === "start") {
    // Title over a morning valley: the run has not begun.
    s.started = false;
    s.cycleT = 30;
    p.x = cfg.worldW / 2;
    p.y = cfg.worldH / 2 + 60;
  } else if (name === "play") {
    // Mid-afternoon work: a half-chopped pine, a full pack, and the
    // first campfire already built beside the player.
    s.started = true;
    s.cycleT = 44;
    const pine = nearest("pine", p.x + 130, p.y - 40);
    if (pine) {
      pine.hits = 1;
      p.x = pine.x - 40;
      p.y = pine.y + 16;
      p.face = 1;
    }
    s.inv = { wood: 6, stone: 3, berry: 3, meat: 0 };
    s.fires.push({ x: p.x - 120, y: p.y + 54, flick: 2 });
    p.hunger = 72;
    s.hint = "E — Chop the pine";
  } else if (name === "night") {
    // Deep night: the fire is lit, and two wolves hold at the edge of
    // its light the way the rules keep them there.
    s.started = true;
    s.day = 1;
    s.cycleT = cfg.dayLength + 24;
    p.x = cfg.worldW / 2 - 130;
    p.y = cfg.worldH / 2 + 30;
    p.hp = 78;
    p.hunger = 52;
    const fire = { x: p.x + 66, y: p.y + 8, flick: 4 };
    s.fires.push(fire);
    s.inv = { wood: 2, stone: 1, berry: 1, meat: 1 };
    const ring = cfg.fireSafeRadius + 30;
    s.wolves.push({ x: fire.x + ring, y: fire.y - 46, hp: 2, biteCd: 0, face: -1 });
    s.wolves.push({ x: fire.x - ring - 14, y: fire.y + 58, hp: 2, biteCd: 0, face: 1 });
    s.drops.push({ x: p.x - 58, y: p.y + 44, kind: "meat" });
    s.hint = "Night: stay in the firelight";
  } else if (name === "end") {
    // The run is over: dusk of the second day, and the ember is out.
    s.started = true;
    s.over = true;
    s.day = 2;
    s.cycleT = cfg.dayLength - 6;
    p.hp = 0;
    p.hunger = 0;
    p.x = cfg.worldW / 2 + 90;
    p.y = cfg.worldH / 2 - 40;
    s.inv = { wood: 4, stone: 2, berry: 0, meat: 1 };
  }

  // The camera the live game would choose for this player position.
  s.cam.x = Math.min(cfg.worldW - cfg.viewW, Math.max(0, p.x - cfg.viewW / 2));
  s.cam.y = Math.min(cfg.worldH - cfg.viewH, Math.max(0, p.y - cfg.viewH / 2));
};
