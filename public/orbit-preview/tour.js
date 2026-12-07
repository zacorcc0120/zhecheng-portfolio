function getOrbitPreviews(project) {
  if (project.id !== 'jiangtou') {
    const assets = '../images/projects/' + project.folder + '/';
    const featureFrames = {
      'jiko/record': ['story/timer-detail.webp'],
      'jiko/review': ['story/weekly-review.webp'],
      'jiko/assistant': ['story/assistant-detail.webp'],
      'jiko/closing': ['story/weekly-review.webp', 'story/assistant-detail.webp'],
      'recoveryx/training': ['story/add-exercise.webp', 'story/training-detail.webp'],
      'recoveryx/history': ['story/training-history.webp'],
    };
    return orbitStories[project.id].map((beat, index) => {
      const poster = beat.sequence?.poster || beat.video?.poster || beat.model?.poster;
      const frames = featureFrames[project.id + '/' + beat.id] || (poster ? [poster] : beat.shots
        .slice(0, beat.layout === 'compare' ? 2 : 1)
        .map(shot => shot.file + '.webp'));
      return { id: beat.id, title: beat.title, position: index, frames: frames.map(file => assets + file) };
    });
  }

  const assets = '../images/projects/vernacular/current/';
  const keyframes = [
    ['overview', 0, 'court-axon'],
    ['field', .138, 'site-entry'],
    ['language', .327, 'workbench'],
    ['families', .405, 'type-longitudinal'],
    ['anatomy', .633, 'court-exploded'],
    ['courtyard', .712, 'court-walk'],
    ['delivery', .843, 'component-edit'],
    ['closing', .949, 'delivery'],
  ];
  const chapters = keyframes.map(([id, at, file], index) => {
    const preceding = jiangtouPlateSequences.filter(sequence => sequence.at <= at).length;
    const position = (at * jiangtouCoreSpan + preceding * jiangtouPlateSpan) / jiangtouScrollSpan;
    return { id, title: jiangtouChapters[index].title, position, frames: [assets + file + '.webp'] };
  });
  // Orbit only: the 8 chapter previews. The detail-* previews are not
  // removed from the story/scroll data — they stay reachable inside the
  // story — they just no longer crowd the orbit (28 cards -> 8).
  return chapters;
}

function orbitDiscClip(width, height, x, y, radius) {
  const point = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
  const r = radius.toFixed(2);
  return 'path(evenodd, "M-2 -2H' + (width + 2) + 'V' + (height + 2) + 'H-2Z M'
    + point(x + radius, y) + 'A' + r + ' ' + r + ' 0 1 0 ' + point(x - radius, y)
    + 'A' + r + ' ' + r + ' 0 1 0 ' + point(x + radius, y) + 'Z")';
}

function mountOrbitTour(tour, project, previews, selected) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const canHover = matchMedia('(any-hover: hover)');
  const count = previews.length;
  const tighterOrbit = project.id === 'jiangtou' || project.id === 'ming';
  // Jiangtou only: a front semi-arc (~160°, centred on the front of the
  // planet) instead of a full 360° circle, so no card ever goes behind
  // the planet. Other projects keep the full-circle orbit unchanged.
  const semiArc = project.id === 'jiangtou';
  const arcSpan = semiArc ? 160 * Math.PI / 180 : 2 * Math.PI;
  const arcHalf = arcSpan / 2;
  const orbitTime = 64;
  const wrap = value => ((value % count) + count) % count;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const labels = previews.map(preview => preview.title.replace(/\n/g, ''));
  const palette = project.planet.palette;
  const deck = document.createElement('div');
  deck.className = 'tour-deck';
  deck.role = 'group';
  deck.setAttribute('aria-label', '作品环绕预览');
  const entries = previews.map((preview, index) => {
    const link = document.createElement('a');
    link.className = 'tour-card';
    link.href = '#' + project.id + '/' + preview.id;
    link.dataset.stop = preview.id;
    link.setAttribute('aria-label', labels[index]);
    const frame = document.createElement('span');
    frame.className = 'tour-art';
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    img.addEventListener('load', () => {
      link.toggleAttribute('data-portrait', img.naturalHeight > img.naturalWidth * 1.12);
    });
    img.addEventListener('error', () => { img.src = preview.frames[0]; }, { once: true });
    img.src = 'previews/' + project.id + '-' + preview.id + '.webp';
    frame.append(img);
    link.append(frame);
    deck.append(link);
    return link;
  });

  const planet = document.createElement('div');
  planet.className = 'tour-fallback-planet';
  planet.style.setProperty('--tour-shadow', palette[0]);
  planet.style.setProperty('--tour-cloud', palette[2]);
  planet.style.setProperty('--tour-light', palette[3]);
  planet.style.setProperty('--tour-surface', 'url("planet-surfaces/' + project.id + '.webp")');
  planet.setAttribute('aria-hidden', 'true');
  const heading = document.createElement('p');
  heading.className = 'tour-heading';
  heading.textContent = project.title;
  heading.setAttribute('aria-hidden', 'true');
  const footer = document.createElement('div');
  footer.className = 'tour-caption';
  const label = document.createElement('p');
  label.className = 'tour-label';
  const actions = document.createElement('div');
  actions.className = 'tour-actions';
  const start = document.createElement('a');
  start.className = 'tour-start';
  start.href = '#' + project.id + '/' + previews[0].id;
  start.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7Z"/></svg>从头放映';
  actions.append(start);
  if (project.liveUrl) {
    const live = document.createElement('a');
    live.className = 'tour-live';
    live.href = project.liveUrl;
    live.target = '_blank';
    live.rel = 'noopener noreferrer';
    live.setAttribute('aria-description', '在新标签页打开');
    live.innerHTML = '体验在线系统<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M9 6h9v9"/></svg>';
    actions.append(live);
  }
  footer.append(label, actions);
  tour.replaceChildren(planet, heading, deck, footer);

  const initialIndex = previews.findIndex(preview => preview.id === selected);
  let target = initialIndex >= 0 ? initialIndex : count < 18 ? (count - 1) * .5 : 0;
  let offset = target;
  let hover = -1;
  let keyboard = -1;
  let pointer = null;
  let eatClickUntil = 0;
  let frame = 0;
  let previousTime = 0;
  let width = 0;
  let height = 0;
  let radiusX = 0;
  let radiusY = 0;
  let tilt = 0;
  let discRadius = 0;
  let cardWidth = 0;
  let cardHeight = 0;
  let phaseStep = 0;
  let idleUntil = performance.now() + 850;
  let expanded = -1;
  let front = 0;
  let tabbable = -1;
  let wheelTimer = 0;
  let swayDirection = 1;

  function pointAt(theta) {
    const side = Math.sin(theta);
    return [width * .5 + side * radiusX, height * .5 + Math.cos(theta) * radiusY - side * tilt];
  }

  function draw(now) {
    frame = 0;
    const dt = Math.min(45, now - (previousTime || now - 16));
    previousTime = now;
    const focus = pointer?.dragging ? -1 : hover >= 0 ? hover : keyboard;
    const autoplay = !reduce.matches && !pointer && focus < 0 && !footer.contains(document.activeElement);
    if (autoplay && now >= idleUntil && Math.abs(target - offset) < .003) {
      if (semiArc) {
        // Slow sway back and forth along the arc (one full traverse in
        // ~42s) instead of endless full rotation.
        target += swayDirection * dt / 1000 * (count - 1) / 42;
        if (target >= count - 1) { target = count - 1; swayDirection = -1; }
        else if (target <= 0) { target = 0; swayDirection = 1; }
        offset = target;
      } else {
        offset = target += dt / 1000 * (2 * Math.PI / phaseStep) / orbitTime;
      }
    } else {
      const damping = reduce.matches || pointer?.dragging ? 1 : 1 - Math.exp(-dt / 62);
      offset += (target - offset) * damping;
      if (Math.abs(target - offset) < .003) offset = target;
      if (semiArc) {
        // Never let the front card run past either end of the arc.
        target = clamp(target, 0, count - 1);
        offset = clamp(offset, 0, count - 1);
      }
    }
    let closest = -1;
    const clipRange = discRadius + Math.hypot(cardWidth, cardHeight) * .5;
    entries.forEach((entry, index) => {
      const theta = (index - offset) * phaseStep;
      const side = Math.sin(theta);
      const depth = (Math.cos(theta) + 1) * .5;
      const selected = focus === index;
      const [x, y] = pointAt(theta);
      const displayX = selected ? clamp(x, cardWidth * 1.02 + 6, width - cardWidth * 1.02 - 6) : x;
      const displayY = selected ? clamp(y, cardHeight * 1.02 + 16, height - cardHeight * 1.02 - 16) : y;
      const rotation = selected ? 0 : side * -16;
      // Semi-arc: scale/opacity fall off with distance from the front
      // (theta = 0), so the middle card is ~1.15x and clear and the ends
      // are ~0.65x, dimmer and slightly blurred. Cards past either end
      // of the 160° arc are hidden outright — they never swing behind
      // the planet. Other projects keep the old depth-based falloff.
      const arcDistance = semiArc ? Math.min(1, Math.abs(theta) / arcHalf) : 0;
      const inArc = !semiArc || Math.abs(theta) <= arcHalf + 0.001;
      const scale = selected ? 1 : semiArc ? 1.15 - 0.5 * arcDistance : .60 + depth * .40;
      entry.style.transform = 'translate3d(' + displayX.toFixed(1) + 'px,' + displayY.toFixed(1) + 'px,0) translate(-50%,-50%) rotate('
        + rotation.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
      entry.style.zIndex = selected ? '200' : String(2 + Math.round(depth * 100));
      entry.style.setProperty('--tour-card-opacity', selected ? 1 : semiArc ? (inArc ? 1 - 0.45 * arcDistance : 0) : .43 + depth * .54);
      entry.style.visibility = semiArc && !inArc && !selected ? 'hidden' : '';
      entry.style.filter = semiArc && !selected && inArc ? 'blur(' + (arcDistance * 1.2).toFixed(1) + 'px)' : '';
      const dx = width * .5 - x;
      const dy = height * .5 - y;
      // The disc clip only makes sense on the full circle, where cards
      // genuinely pass behind the planet. On the semi-arc every visible
      // card is in front of / beside it, so clipping would cut front
      // cards — skip it there.
      if (!semiArc && !selected && depth < .5 && Math.hypot(dx, dy) < clipRange) {
        const radians = rotation * Math.PI / 180;
        const cos = Math.cos(radians);
        const sin = Math.sin(radians);
        entry.style.clipPath = orbitDiscClip(cardWidth, cardHeight,
          cardWidth * .5 + (dx * cos + dy * sin) / scale,
          cardHeight * .5 + (dy * cos - dx * sin) / scale, discRadius / scale);
      } else if (entry.style.clipPath) {
        entry.style.removeProperty('clip-path');
      }
      if (depth > closest) {
        front = index;
        closest = depth;
      }
    });
    const nextTab = keyboard >= 0 ? keyboard : front;
    if (nextTab !== tabbable) {
      entries[tabbable]?.setAttribute('tabindex', '-1');
      entries[nextTab].tabIndex = 0;
      tabbable = nextTab;
    }
    if (focus !== expanded) {
      entries[expanded]?.removeAttribute('data-expanded');
      entries[focus]?.setAttribute('data-expanded', '');
      label.textContent = focus < 0 || labels[focus] === project.title ? '' : labels[focus];
      expanded = focus;
    }
    if (autoplay || offset !== target) schedule();
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function resize() {
    width = deck.clientWidth;
    height = deck.clientHeight;
    if (!width || !height) return;
    const distance = orbitTourCameraDistance(width / height);
    discRadius = height * .5 / (Math.tan(24 * Math.PI / 180) * Math.sqrt(distance ** 2 - 1));
    const orbitWidth = Math.min(width * .384, height * .67);
    radiusY = Math.min(discRadius * .88, height * .155);
    tilt = Math.min(width * .065, height * .113);
    cardWidth = entries[0].offsetWidth;
    cardHeight = entries[0].offsetHeight;
    const slots = count >= 24 ? count : width < 650 && count < 17 ? 23 : 32;
    // Semi-arc: the 8 cards span the 160° arc, so the step is the arc
    // divided by the gaps between cards (~22.9° each for jiangtou).
    const step = semiArc && count > 1 ? arcSpan / (count - 1) : 2 * Math.PI / slots;
    radiusX = tighterOrbit
      ? Math.min(orbitWidth * (width < 650 ? .95 : .9), cardWidth * .73 / (2 * Math.sin(step * .5)))
      : orbitWidth;
    tilt *= radiusX / orbitWidth;
    const ratio = phaseStep ? phaseStep / step : 1;
    target = front + (target - front) * ratio;
    offset = front + (offset - front) * ratio;
    phaseStep = step;
    planet.style.setProperty('--tour-diameter', discRadius * 2 + 'px');
    schedule();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(deck);
  resize();

  entries.forEach(entry => { entry.tabIndex = -1; });
  deck.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !canHover.matches || pointer?.dragging) return;
    const index = entries.indexOf(event.target.closest('.tour-card'));
    if (hover !== index) {
      hover = index;
      idleUntil = performance.now() + 750;
      schedule();
    }
  });
  deck.addEventListener('pointerout', event => {
    if (event.pointerType !== 'mouse' || !entries[hover]) return;
    if (!entries[hover].contains(event.relatedTarget)) {
      hover = -1;
      idleUntil = performance.now() + 750;
      schedule();
    }
  });
  deck.addEventListener('focusin', event => {
    const index = entries.indexOf(event.target);
    if (index < 0 || !event.target.matches(':focus-visible')) return;
    keyboard = index;
    schedule();
  });
  tour.addEventListener('focusout', () => {
    keyboard = -1;
    idleUntil = performance.now() + 750;
    schedule();
  });
  actions.addEventListener('focusin', schedule);

  deck.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    target = offset;
    pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      offset,
      link: event.target.closest('.tour-card'),
      started: event.timeStamp,
      dragging: false,
    };
  });
  deck.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    if (!pointer.dragging) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(event.clientY - pointer.y)) return;
      pointer.dragging = true;
      deck.setPointerCapture(event.pointerId);
      deck.dataset.dragging = '';
      hover = keyboard = -1;
    }
    target = pointer.offset - dx / clamp(width * 2.4 / 28, 32, 96);
    schedule();
  });
  function endDrag(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const gesture = pointer;
    pointer = null;
    idleUntil = performance.now() + 1100;
    schedule();
    if (gesture.dragging) {
      eatClickUntil = performance.now() + 250;
      target = semiArc ? clamp(Math.round(target), 0, count - 1) : Math.round(target);
      delete deck.dataset.dragging;
      schedule();
      return;
    }
    if (event.type === 'pointerup' && event.pointerType === 'touch' && gesture.link
      && event.timeStamp - gesture.started < 450
      && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 10
      && gesture.link.contains(document.elementFromPoint(event.clientX, event.clientY))) {
      // Chromium can omit the compatibility click on the first tap after a captured swipe.
      gesture.link.click();
    }
  }
  deck.addEventListener('pointerup', endDrag);
  deck.addEventListener('pointercancel', endDrag);
  deck.addEventListener('lostpointercapture', endDrag);
  deck.addEventListener('click', event => {
    if (event.detail && performance.now() < eatClickUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, { capture: true });

  deck.addEventListener('wheel', event => {
    const delta = event.shiftKey ? event.deltaY || event.deltaX : event.deltaX;
    if (!delta) return;
    event.preventDefault();
    hover = keyboard = -1;
    idleUntil = performance.now() + 1100;
    const pixels = delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1);
    target += pixels / clamp(width * 2.4 / 28, 32, 96);
    schedule();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      target = semiArc ? clamp(Math.round(target), 0, count - 1) : Math.round(target);
      schedule();
    }, 140);
  }, { passive: false });
  function onArrow(event) {
    if (actions.contains(event.target)) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    // Semi-arc: clamp at the ends instead of wrapping around the back.
    const index = semiArc
      ? clamp((keyboard >= 0 ? keyboard : front) + direction, 0, count - 1)
      : wrap((keyboard >= 0 ? keyboard : front) + direction);
    if (semiArc) {
      target = index;
    } else {
      const slots = 2 * Math.PI / phaseStep;
      target = index + slots * Math.round((offset - index) / slots);
    }
    hover = -1;
    entries[index].focus({ preventScroll: true });
    schedule();
  }
  tour.addEventListener('keydown', onArrow);
  reduce.addEventListener('change', schedule);
  function onVisibility() {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    } else {
      schedule();
    }
  }
  document.addEventListener('visibilitychange', onVisibility);

  return {
    destroy() {
      observer.disconnect();
      tour.removeEventListener('keydown', onArrow);
      reduce.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', onVisibility);
      clearTimeout(wheelTimer);
      cancelAnimationFrame(frame);
      tour.replaceChildren();
    },
  };
}
