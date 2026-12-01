// Everything Emberfall looks like: the valley, its creatures, the
// dark, and the readouts. The renderer only reads the state — the
// rules in main.js are the only place the state ever changes.
window.EF = window.EF || {};

function darknessAmount(s) {
  const cfg = EF.CONFIG;
  const t = s.cycleT;
  const cycleLen = cfg.dayLength + cfg.nightLength;
  if (t < cfg.dayLength - 8) return 0;
  if (t < cfg.dayLength + 4) return (t - (cfg.dayLength - 8)) / 12;
  if (t < cycleLen - 5) return 1;
  return 1 - (t - (cycleLen - 5)) / 5;
}

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPine(ctx, n) {
  if (n.hits <= 0) {
    ctx.fillStyle = "#7a5a38";
    ctx.fillRect(n.x - 7, n.y - 4, 14, 10);
    ctx.fillStyle = "#a37f4e";
    ctx.beginPath();
    ctx.ellipse(n.x, n.y - 4, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.fillStyle = "#6d4c2f";
  ctx.fillRect(n.x - 3, n.y - 8, 6, 12);
  const layers = [
    [30, -18, "#28502e"],
    [24, -36, "#2f5c35"],
    [17, -52, "#38683d"],
  ];
  for (const [half, top, color] of layers) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(n.x - half, n.y - 6);
    ctx.lineTo(n.x + half, n.y - 6);
    ctx.lineTo(n.x, n.y + top - 12);
    ctx.closePath();
    ctx.fill();
  }
  if (n.hits < n.maxHits) {
    ctx.strokeStyle = "rgba(30,20,10,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(n.x - 2, n.y - 2);
    ctx.lineTo(n.x + 3, n.y - 14);
    ctx.stroke();
  }
}

function drawRock(ctx, n) {
  ctx.fillStyle = n.hits <= 0 ? "#6f6f6f" : "#8b8f94";
  if (n.hits <= 0) {
    for (const [dx, dy, r] of [[-8, 2, 5], [2, 4, 6], [9, 1, 4]]) {
      ctx.beginPath();
      ctx.arc(n.x + dx, n.y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  ctx.beginPath();
  ctx.moveTo(n.x - 16, n.y + 6);
  ctx.lineTo(n.x - 10, n.y - 10);
  ctx.lineTo(n.x + 2, n.y - 16);
  ctx.lineTo(n.x + 15, n.y - 6);
  ctx.lineTo(n.x + 17, n.y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(n.x - 10, n.y - 10);
  ctx.lineTo(n.x + 2, n.y - 16);
  ctx.lineTo(n.x + 6, n.y - 4);
  ctx.lineTo(n.x - 4, n.y - 2);
  ctx.closePath();
  ctx.fill();
}

function drawBush(ctx, n) {
  const green = n.bare ? "#5c7048" : "#3e6b2f";
  ctx.fillStyle = green;
  for (const [dx, dy, r] of [[-11, 0, 10], [0, -6, 12], [11, 0, 10], [0, 3, 11]]) {
    ctx.beginPath();
    ctx.arc(n.x + dx, n.y + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!n.bare) {
    ctx.fillStyle = "#d63b47";
    for (const [dx, dy] of [[-9, -4], [3, -10], [10, 1], [-2, 3], [6, -3]]) {
      ctx.beginPath();
      ctx.arc(n.x + dx, n.y + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawFire(ctx, f, time) {
  const flick = 1 + Math.sin(time * 9 + f.flick) * 0.12;
  const glow = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, 120);
  glow.addColorStop(0, "rgba(255,160,60,0.30)");
  glow.addColorStop(1, "rgba(255,160,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(f.x - 120, f.y - 120, 240, 240);
  ctx.fillStyle = "#7d7d7d";
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(f.x + Math.cos(a) * 17, f.y + Math.sin(a) * 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#5d4023";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(f.x - 10, f.y + 5);
  ctx.lineTo(f.x + 10, f.y - 3);
  ctx.moveTo(f.x - 10, f.y - 3);
  ctx.lineTo(f.x + 10, f.y + 5);
  ctx.stroke();
  const flame = function (w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(f.x - w, f.y + 2);
    ctx.quadraticCurveTo(f.x - w * 0.4, f.y - h * 0.5, f.x, f.y - h);
    ctx.quadraticCurveTo(f.x + w * 0.4, f.y - h * 0.5, f.x + w, f.y + 2);
    ctx.quadraticCurveTo(f.x, f.y + 6, f.x - w, f.y + 2);
    ctx.fill();
  };
  flame(11 * flick, 30 * flick, "#e8641c");
  flame(7 * flick, 21 * flick, "#f79d2e");
  flame(3.5 * flick, 12 * flick, "#ffe08a");
}

function drawWolf(ctx, w, dark) {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(w.x, w.y + 10, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3b4048";
  ctx.beginPath();
  ctx.ellipse(w.x, w.y, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const hx = w.x + w.face * 18;
  ctx.beginPath();
  ctx.arc(hx, w.y - 3, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx - 5, w.y - 8);
  ctx.lineTo(hx - 2, w.y - 14);
  ctx.lineTo(hx + 1, w.y - 8);
  ctx.moveTo(hx + 2, w.y - 8);
  ctx.lineTo(hx + 5, w.y - 14);
  ctx.lineTo(hx + 7, w.y - 7);
  ctx.fill();
  ctx.strokeStyle = "#3b4048";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w.x - w.face * 16, w.y - 2);
  ctx.quadraticCurveTo(w.x - w.face * 26, w.y - 8, w.x - w.face * 28, w.y + 2);
  ctx.stroke();
  ctx.fillStyle = dark > 0.3 ? "#ffb347" : "#20242a";
  ctx.beginPath();
  ctx.arc(hx + w.face * 3, w.y - 4, 1.8, 0, Math.PI * 2);
  ctx.arc(hx + w.face * 7, w.y - 4, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer(ctx, p, time) {
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 13, 13, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const bob = Math.sin(time * 2.2) * 0.8;
  // Cloak.
  ctx.fillStyle = "#2e6f6a";
  ctx.beginPath();
  ctx.moveTo(p.x - 11, p.y + 13);
  ctx.quadraticCurveTo(p.x - 12, p.y - 6 + bob, p.x, p.y - 10 + bob);
  ctx.quadraticCurveTo(p.x + 12, p.y - 6 + bob, p.x + 11, p.y + 13);
  ctx.quadraticCurveTo(p.x, p.y + 16, p.x - 11, p.y + 13);
  ctx.fill();
  // Head and hood.
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath();
  ctx.arc(p.x + p.face * 2, p.y - 12 + bob, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#24544f";
  ctx.beginPath();
  ctx.arc(p.x + p.face * 1, p.y - 13.5 + bob, 7.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  // The axe, mid-swing or resting on the shoulder.
  ctx.save();
  ctx.translate(p.x + p.face * 9, p.y - 2 + bob);
  if (p.swingT > 0) {
    ctx.rotate(p.face * (1.9 - (p.swingT / EF.CONFIG.swingTime) * 1.5));
  } else {
    ctx.rotate(p.face * 0.5);
  }
  ctx.strokeStyle = "#7a5230";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(p.face * 13, -7);
  ctx.stroke();
  ctx.fillStyle = "#c8ccd2";
  ctx.beginPath();
  ctx.moveTo(p.face * 11, -11);
  ctx.lineTo(p.face * 18, -8);
  ctx.lineTo(p.face * 12, -3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (p.hurtT > 0) {
    ctx.fillStyle = "rgba(214,59,71," + Math.min(0.5, p.hurtT) + ")";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMeat(ctx, d) {
  ctx.fillStyle = "#9c4a32";
  ctx.beginPath();
  ctx.ellipse(d.x, d.y, 9, 6.5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath();
  ctx.arc(d.x + 7, d.y - 5, 3, 0, Math.PI * 2);
  ctx.fill();
}

let shadeCanvas = null;

function drawDarkness(ctx, s, dark) {
  const cfg = EF.CONFIG;
  if (dark <= 0.01) return;
  if (!shadeCanvas) shadeCanvas = document.createElement("canvas");
  shadeCanvas.width = cfg.viewW;
  shadeCanvas.height = cfg.viewH;
  const sc = shadeCanvas.getContext("2d");
  sc.clearRect(0, 0, cfg.viewW, cfg.viewH);
  sc.fillStyle = "rgba(9,11,38," + 0.84 * dark + ")";
  sc.fillRect(0, 0, cfg.viewW, cfg.viewH);
  sc.globalCompositeOperation = "destination-out";
  const hole = function (x, y, r) {
    const sx = x - s.cam.x;
    const sy = y - s.cam.y;
    const g = sc.createRadialGradient(sx, sy, r * 0.25, sx, sy, r);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    sc.fillStyle = g;
    sc.beginPath();
    sc.arc(sx, sy, r, 0, Math.PI * 2);
    sc.fill();
  };
  for (const f of s.fires) hole(f.x, f.y, 185 + Math.sin(s.time * 9 + f.flick) * 9);
  hole(s.player.x, s.player.y, 92);
  sc.globalCompositeOperation = "source-over";
  ctx.drawImage(shadeCanvas, 0, 0);
}

function bar(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = "rgba(12,14,12,0.72)";
  rrect(ctx, x - 6, y - 6, w + 12, 30, 7);
  ctx.fill();
  ctx.fillStyle = "#e8e4da";
  ctx.font = "700 10px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x, y + 3);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  rrect(ctx, x + 52, y - 3, w - 52, 10, 5);
  ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0) {
    rrect(ctx, x + 52, y - 3, Math.max(8, (w - 52) * frac), 10, 5);
    ctx.fill();
  }
}

function drawHud(ctx, s) {
  const cfg = EF.CONFIG;
  const p = s.player;
  const night = EF.isNight(s);

  ctx.fillStyle = "rgba(12,14,12,0.72)";
  rrect(ctx, 16, 14, 254, 34, 8);
  ctx.fill();
  ctx.fillStyle = "#f2ede0";
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("DAY " + s.day, 28, 37);
  ctx.fillStyle = night ? "#aebfff" : "#ffd873";
  ctx.beginPath();
  ctx.arc(122, 31, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8e4da";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText(night ? "Night — wolves hunt" : "Daylight — gather", 138, 36);

  bar(ctx, 22, 66, 200, p.hp / cfg.maxHealth, "#d64550", "HEALTH");
  bar(ctx, 22, 100, 200, p.hunger / cfg.maxHunger, "#f2a03d", "HUNGER");

  // Inventory: four slots along the bottom.
  const slots = [
    ["WOOD", s.inv.wood, "#a9743f"],
    ["STONE", s.inv.stone, "#9aa0a6"],
    ["BERRY", s.inv.berry, "#d63b47"],
    ["MEAT", s.inv.meat, "#b0603f"],
  ];
  const totalW = slots.length * 66 - 8;
  const sx = (cfg.viewW - totalW) / 2;
  const sy = cfg.viewH - 76;
  ctx.fillStyle = "rgba(12,14,12,0.72)";
  rrect(ctx, sx - 10, sy - 8, totalW + 20, 68, 9);
  ctx.fill();
  slots.forEach(function (slot, i) {
    const x = sx + i * 66;
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    rrect(ctx, x, sy, 58, 42, 7);
    ctx.fill();
    ctx.fillStyle = slot[2];
    if (slot[0] === "WOOD") ctx.fillRect(x + 12, sy + 16, 24, 9);
    else if (slot[0] === "STONE") {
      ctx.beginPath();
      ctx.arc(x + 24, sy + 20, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (slot[0] === "BERRY") {
      ctx.beginPath();
      ctx.arc(x + 19, sy + 17, 6, 0, Math.PI * 2);
      ctx.arc(x + 28, sy + 23, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(x + 23, sy + 20, 10, 7, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 16px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(String(slot[1]), x + 53, sy + 24);
    ctx.fillStyle = "#cfc9ba";
    ctx.font = "700 9px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(slot[0], x + 29, sy + 54);
  });

  if (s.hint && s.started && !s.over) {
    ctx.font = "600 14px system-ui, sans-serif";
    const w = ctx.measureText(s.hint).width + 28;
    ctx.fillStyle = "rgba(12,14,12,0.78)";
    rrect(ctx, (cfg.viewW - w) / 2, sy - 44, w, 28, 14);
    ctx.fill();
    ctx.fillStyle = "#ffe9b0";
    ctx.textAlign = "center";
    ctx.fillText(s.hint, cfg.viewW / 2, sy - 25);
  }

  ctx.fillStyle = "rgba(240,238,230,0.75)";
  ctx.font = "500 12px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("WASD move · E gather · F campfire · Space swing · Q eat", 18, cfg.viewH - 16);
}

function drawTitle(ctx, s) {
  const cfg = EF.CONFIG;
  ctx.fillStyle = "rgba(8,14,8,0.52)";
  ctx.fillRect(0, 0, cfg.viewW, cfg.viewH);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffb35c";
  ctx.font = "700 96px Georgia, 'Times New Roman', serif";
  ctx.fillText("EMBERFALL", cfg.viewW / 2, 268);
  ctx.fillStyle = "#f2ede0";
  ctx.font = "italic 21px Georgia, serif";
  ctx.fillText("Gather by day. Burn by night. Outlast the wolves.", cfg.viewW / 2, 312);
  ctx.font = "500 16px system-ui, sans-serif";
  ctx.fillStyle = "#ddd6c4";
  ctx.fillText("Chop pines and crack boulders while the sun is up.", cfg.viewW / 2, 380);
  ctx.fillText("Build a campfire — wolves will not cross its light.", cfg.viewW / 2, 406);
  ctx.fillText("Eat before your hunger starts eating you.", cfg.viewW / 2, 432);
  ctx.fillStyle = "#ffd873";
  ctx.font = "700 19px system-ui, sans-serif";
  ctx.fillText("Press Enter to begin", cfg.viewW / 2, 492);
  ctx.fillStyle = "rgba(240,238,230,0.8)";
  ctx.font = "500 13px system-ui, sans-serif";
  ctx.fillText("WASD / arrows — move · E — gather · F — build campfire · Space — swing axe · Q — eat", cfg.viewW / 2, 524);
}

function drawGameOver(ctx, s) {
  const cfg = EF.CONFIG;
  ctx.fillStyle = "rgba(16,5,5,0.58)";
  ctx.fillRect(0, 0, cfg.viewW, cfg.viewH);
  ctx.textAlign = "center";
  ctx.fillStyle = "#e8e4da";
  ctx.font = "700 58px Georgia, 'Times New Roman', serif";
  ctx.fillText("THE EMBER WENT OUT", cfg.viewW / 2, 300);
  ctx.fillStyle = "#f2c14e";
  ctx.font = "italic 22px Georgia, serif";
  const days = s.day - 1;
  ctx.fillText(
    "You survived " + days + (days === 1 ? " full day" : " full days") + " and fell on day " + s.day + ".",
    cfg.viewW / 2,
    348
  );
  ctx.fillStyle = "#ddd6c4";
  ctx.font = "500 15px system-ui, sans-serif";
  ctx.fillText("The valley keeps your campfire stones. It is ready when you are.", cfg.viewW / 2, 392);
  ctx.fillStyle = "#ffd873";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillText("Press R to try again", cfg.viewW / 2, 446);
}

EF.draw = function (ctx, s) {
  const cfg = EF.CONFIG;
  const dark = darknessAmount(s);
  ctx.fillStyle = "#20241c";
  ctx.fillRect(0, 0, cfg.viewW, cfg.viewH);
  ctx.save();
  ctx.translate(-s.cam.x, -s.cam.y);

  // Ground and its dressing.
  ctx.fillStyle = "#47763c";
  ctx.fillRect(0, 0, cfg.worldW, cfg.worldH);
  for (const d of s.world.decor) {
    ctx.fillStyle = d.dirt ? "rgba(122,110,66,0.5)" : "rgba(52,94,44,0.55)";
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, d.r, d.r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(130,116,72,0.65)";
  ctx.beginPath();
  ctx.ellipse(cfg.worldW / 2, cfg.worldH / 2, 130, 84, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const f of s.fires) drawFire(ctx, f, s.time);

  // Actors in depth order.
  const actors = [];
  for (const n of s.world.nodes) actors.push({ y: n.y, node: n });
  for (const d of s.drops) actors.push({ y: d.y, drop: d });
  for (const w of s.wolves) actors.push({ y: w.y, wolf: w });
  actors.push({ y: s.player.y, player: true });
  actors.sort(function (a, b) {
    return a.y - b.y;
  });
  for (const a of actors) {
    if (a.node) {
      if (a.node.kind === "pine") drawPine(ctx, a.node);
      else if (a.node.kind === "rock") drawRock(ctx, a.node);
      else drawBush(ctx, a.node);
    } else if (a.drop) drawMeat(ctx, a.drop);
    else if (a.wolf) drawWolf(ctx, a.wolf, dark);
    else drawPlayer(ctx, s.player, s.time);
  }

  ctx.restore();

  drawDarkness(ctx, s, dark);
  drawHud(ctx, s);
  if (!s.started) drawTitle(ctx, s);
  if (s.over) drawGameOver(ctx, s);
};
