function mountOrbitInteraction(reel, schedule) {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const figure = reel.querySelector('.jt-figure');
  const cue = reel.querySelector('.jt-scroll-cue');
  const events = new AbortController();
  const options = { signal: events.signal };
  const input = { turn: 0, scrub: 0, x: 0, y: 0 };
  let mode = '';
  let caption = '';
  let pointer = null;
  let bounds;
  let progress = -1;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function paintWorld() {
    const movement = reduced.matches ? 0 : input.x;
    root.style.setProperty('--case-orbit-turn', (progress * 80 + movement * 9) + 'deg');
    root.style.setProperty('--case-light-x', (movement * 18) + 'px');
    root.style.setProperty('--case-light-y', (reduced.matches ? 0 : input.y * 14) + 'px');
    root.style.setProperty('--case-orbit-depth', String(.83 + .17 * Math.sin(Math.PI * progress)));
  }

  function stopPointer() {
    if (pointer && reel.hasPointerCapture(pointer.id)) reel.releasePointerCapture(pointer.id);
    pointer = null;
    reel.removeAttribute('data-dragging');
  }

  function updateInput(dx) {
    input.turn = clamp(dx * 1.2, -1.5, 1.5);
    input.scrub = clamp(dx, -1, 1);
    schedule();
  }

  reel.addEventListener('pointerdown', event => {
    if (!mode || !event.isPrimary || event.button !== 0) return;
    bounds = figure.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, from: input.scrub, moved: false };
  }, options);

  reel.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && !reduced.matches) {
      input.x = clamp(2 * event.clientX / innerWidth - 1, -1, 1);
      input.y = clamp(2 * event.clientY / innerHeight - 1, -1, 1);
      schedule();
    }
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.moved) {
      if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) return stopPointer();
      if (Math.abs(dx) < 8) return;
      pointer.moved = true;
      reel.setPointerCapture(pointer.id);
      reel.dataset.dragging = '';
    }
    updateInput(pointer.from + dx / Math.max(96, bounds.width * .6));
  }, options);

  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    reel.addEventListener(name, stopPointer, options);
  }
  reel.addEventListener('pointerleave', () => {
    if (!pointer?.moved) stopPointer();
    input.x = input.y = 0;
    schedule();
  }, options);
  reel.addEventListener('keydown', event => {
    if (!mode || event.altKey || event.metaKey || event.ctrlKey) return;
    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    updateInput(input.scrub + direction * .2);
  }, options);

  return {
    input,
    paint(next, id = '', hint = '') {
      progress = next;
      if (mode !== id) {
        stopPointer();
        mode = id;
        input.turn = input.scrub = 0;
        reel.toggleAttribute('data-explorable', Boolean(mode));
      }
      const label = hint || '向下滚动';
      if (caption !== label) {
        caption = label;
        cue.textContent = label;
        if (hint) reel.setAttribute('aria-label', hint + '，也可用左右方向键');
        else reel.removeAttribute('aria-label');
      }
      paintWorld();
    },
    destroy() {
      stopPointer();
      events.abort();
      reel.removeAttribute('data-explorable');
      reel.removeAttribute('aria-label');
      for (const name of ['--case-orbit-turn', '--case-light-x', '--case-light-y', '--case-orbit-depth']) root.style.removeProperty(name);
    },
  };
}
