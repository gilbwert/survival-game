// Keyboard state: which keys are held, and which went down this frame.
// The game reads both — movement from held keys, actions (gather,
// build, eat, swing) from the single-frame presses, so one tap is one
// action and holding a key never machine-guns the trees down.
window.EF = window.EF || {};

EF.Input = {
  down: {},
  pressed: {},

  attach: function () {
    window.addEventListener("keydown", function (ev) {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(ev.code)) {
        ev.preventDefault();
      }
      if (!EF.Input.down[ev.code]) EF.Input.pressed[ev.code] = true;
      EF.Input.down[ev.code] = true;
    });
    window.addEventListener("keyup", function (ev) {
      EF.Input.down[ev.code] = false;
    });
  },

  held: function () {
    const d = EF.Input.down;
    return {
      left: !!(d.ArrowLeft || d.KeyA),
      right: !!(d.ArrowRight || d.KeyD),
      up: !!(d.ArrowUp || d.KeyW),
      down: !!(d.ArrowDown || d.KeyS),
    };
  },

  wasPressed: function (code) {
    return !!EF.Input.pressed[code];
  },

  endFrame: function () {
    EF.Input.pressed = {};
  },
};
