// Feel: floating damage numbers, screen shake on big strikes, lantern
// confetti for the win, and the drifting festival lights behind the table.

export function spawnFloatingNumber(stage, x, y, text, kind = 'damage') {
  const el = document.createElement('div');
  el.className = `floating-number floating-${kind}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

export function shakeStage(stage, strength = 1) {
  stage.classList.remove('stage-shake');
  void stage.offsetWidth; // restart the animation
  stage.style.setProperty('--shake', `${strength * 7}px`);
  stage.classList.add('stage-shake');
  setTimeout(() => stage.classList.remove('stage-shake'), 420);
}

export function flashElement(el, className = 'hit-flash') {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), 650);
}

export function launchLanternConfetti(stage, count = 90) {
  const colours = ['#ffb03a', '#7fe3ff', '#c6ff7a', '#ffe98a', '#ff7a59'];
  for (let i = 0; i < count; i += 1) {
    const bit = document.createElement('div');
    bit.className = 'confetti-lantern';
    bit.style.left = `${Math.random() * 100}%`;
    bit.style.background = colours[i % colours.length];
    bit.style.animationDelay = `${Math.random() * 0.9}s`;
    bit.style.animationDuration = `${2.4 + Math.random() * 1.8}s`;
    stage.appendChild(bit);
    setTimeout(() => bit.remove(), 5200);
  }
}

// The night-river backdrop: slow lanterns drifting up a canvas.
export function startFestivalBackdrop(canvas) {
  const ctx = canvas.getContext('2d');
  const lanterns = Array.from({ length: 46 }, () => ({
    x: Math.random(), y: Math.random(),
    r: 2 + Math.random() * 5, speed: 0.008 + Math.random() * 0.02,
    hue: [32, 200, 95, 46][Math.floor(Math.random() * 4)],
    sway: Math.random() * Math.PI * 2,
  }));
  let running = true;
  function frame(time) {
    if (!running) return;
    const { width, height } = canvas;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#0a1024');
    sky.addColorStop(0.55, '#14224a');
    sky.addColorStop(1, '#0d2b3a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#f7ecd0';
    ctx.beginPath();
    ctx.arc(width * 0.86, height * 0.13, 30, 0, Math.PI * 2);
    ctx.fill();
    for (const lantern of lanterns) {
      lantern.y -= lantern.speed / 60;
      if (lantern.y < -0.04) { lantern.y = 1.04; lantern.x = Math.random(); }
      const x = (lantern.x + Math.sin(time / 1600 + lantern.sway) * 0.008) * width;
      const y = lantern.y * height;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, lantern.r * 4);
      glow.addColorStop(0, `hsla(${lantern.hue}, 95%, 68%, 0.85)`);
      glow.addColorStop(1, `hsla(${lantern.hue}, 95%, 60%, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, lantern.r * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `hsl(${lantern.hue}, 95%, 74%)`;
      ctx.beginPath();
      ctx.ellipse(x, y, lantern.r * 0.72, lantern.r, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return () => { running = false; };
}
