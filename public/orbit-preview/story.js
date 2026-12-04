function mountOrbitStory(reel, project, announce) {
  const media = '../images/projects/' + project.folder + '/';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const article = document.createElement('article');
  article.className = 'orbit-story';
  article.innerHTML = `
    <div class="jt-viewport">
      <div class="jt-copy">
        <h3 class="jt-title"></h3>
        <p class="jt-description"></p>
      </div>
      <div class="jt-figure" aria-hidden="true"></div>
      <div class="jt-footer" aria-hidden="true">
        <span class="jt-scroll-cue">向下滚动</span>
        <div class="jt-progress"></div>
      </div>
    </div>`;

  const stage = article.querySelector('.jt-figure');
  const copy = article.querySelector('.jt-copy');
  const title = article.querySelector('.jt-title');
  const text = article.querySelector('.jt-description');
  const line = article.querySelector('.jt-progress');
  const cue = article.querySelector('.jt-scroll-cue');
  const controller = new AbortController();
  const blend = .18;
  let frame = 0;
  let travel = 0;
  let currentIndex = -1;
  let active = true;
  let distance = 0;
  let lastVisible = null;

  function makeImage(file, highPriority) {
    const image = new Image();
    image.dataset.src = media + file;
    image.decoding = 'async';
    image.draggable = false;
    image.alt = '';
    if (highPriority) image.fetchPriority = 'high';
    return image;
  }

  function makeFilm(figure, asset) {
    const video = document.createElement('video');
    video.className = 'os-video';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    figure.append(video);

    let started = false;
    let objectUrl;
    let target = 0;

    function seek() {
      if (!video.readyState || video.seeking || reducedMotion.matches) return;
      if (Math.abs(video.currentTime - target) > .035) video.currentTime = target;
    }

    video.addEventListener('loadedmetadata', schedule);
    video.addEventListener('seeked', () => {
      if (active) figure.classList.add('os-video-ready');
      seek();
    });

    return {
      load() {
        if (started || reducedMotion.matches) return;
        started = true;
        fetch(media + asset.file, { signal: controller.signal })
          .then(response => {
            if (!response.ok) throw new Error('Film unavailable');
            return response.blob();
          })
          .then(blob => {
            if (!active) return;
            objectUrl = URL.createObjectURL(blob);
            video.src = objectUrl;
          })
          .catch(() => {});
      },
      paint(progress) {
        if (!Number.isFinite(video.duration)) return;
        target = .38 + Math.max(0, video.duration - .48) * progress;
        seek();
      },
      destroy() {
        video.removeAttribute('src');
        video.load();
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      },
    };
  }

  function makeSequence(figure, asset) {
    const atlas = new Image();
    const canvas = document.createElement('canvas');
    canvas.className = 'os-sequence';
    canvas.width = asset.width;
    canvas.height = asset.height;
    figure.append(canvas);
    const context = canvas.getContext('2d');
    let requested = false;
    let ready = false;
    let drawn = -1;

    return {
      load() {
        if (requested || reducedMotion.matches || !context) return;
        requested = true;
        atlas.decoding = 'async';
        atlas.src = media + asset.file;
        atlas.decode().then(() => {
          ready = true;
          if (active) schedule();
        }).catch(() => {});
      },
      paint(progress) {
        if (!ready) return;
        const index = Math.round((asset.frames - 1) * progress);
        if (index === drawn) return;
        drawn = index;
        const x = (index % asset.columns) * asset.width;
        const y = Math.floor(index / asset.columns) * asset.height;
        context.clearRect(0, 0, asset.width, asset.height);
        context.drawImage(atlas, x, y, asset.width, asset.height, 0, 0, asset.width, asset.height);
        figure.classList.add('os-video-ready');
      },
    };
  }

  function makeLiveModel(figure, asset) {
    const canvas = document.createElement('canvas');
    canvas.className = 'os-live-model';
    figure.append(canvas);
    let requested = false;
    let renderer;
    let failed = false;
    const fallBack = () => {
      failed = true;
      figure.classList.remove('os-live-ready');
      schedule();
    };
    return {
      get failed() { return failed; },
      load() {
        if (requested || reducedMotion.matches) return;
        requested = true;
        const source = asset.file ? { ...asset, file: media + asset.file } : asset;
        import('./orbit-model.js').then(module =>
          module.openOrbitModel(canvas, source, project.accent, controller.signal, fallBack)
        ).then(result => {
          if (!active) return result.destroy();
          renderer = result;
          schedule();
        }).catch(fallBack);
      },
      paint(progress, input) {
        const ready = renderer?.paint(progress, input) ?? false;
        figure.classList.toggle('os-live-ready', ready);
        return ready;
      },
      destroy() { renderer?.destroy(); },
    };
  }

  function makeScene(beat, index) {
    const node = document.createElement('div');
    node.className = 'os-scene os-scene--' + beat.layout;
    node.dataset.beat = beat.id;
    const mediaGrid = document.createElement('div');
    mediaGrid.className = 'os-media';
    node.append(mediaGrid);
    const figures = [];
    const images = [];
    let film;
    let sequence;
    let liveModel;
    let clock;
    let compareLabel;

    for (const shot of beat.shots) {
      const figure = document.createElement('figure');
      figure.className = 'os-shot ' + shot.treatment;
      const image = makeImage(shot.file + '.webp', index === 0);
      figure.append(image);
      if (shot.label && beat.effect !== 'wipe') {
        const caption = document.createElement('figcaption');
        caption.textContent = shot.label;
        figure.append(caption);
      }
      images.push(image);
      figures.push(figure);
      mediaGrid.append(figure);
    }

    const movingAsset = beat.video ?? beat.sequence ?? beat.model;
    if (movingAsset) {
      const figure = document.createElement('figure');
      figure.className = 'os-shot os-film';
      const poster = makeImage(movingAsset.poster, false);
      images.push(poster);
      figure.append(poster);
      if (beat.video) film = makeFilm(figure, movingAsset);
      if (beat.sequence) sequence = makeSequence(figure, movingAsset);
      if (beat.model) liveModel = makeLiveModel(figure, beat.model);
      const caption = document.createElement('figcaption');
      caption.textContent = movingAsset.label;
      figure.append(caption);
      mediaGrid.append(figure);
    }

    if (beat.effect === 'timer') {
      const phone = document.createElement('div');
      phone.className = 'os-phone-frame';
      const dial = document.createElement('div');
      dial.className = 'os-dial';
      const ring = document.createElement('div');
      ring.className = 'os-clock';
      clock = document.createElement('span');
      ring.append(clock);
      dial.append(ring);
      phone.append(images[0], dial);
      figures[0].prepend(phone);
    }

    if (beat.effect === 'wipe') {
      compareLabel = document.createElement('p');
      compareLabel.className = 'os-compare-label';
      node.append(compareLabel);
    }

    stage.append(node);
    const start = distance;
    distance += beat.span;
    return { beat, node, images, figures, film, sequence, liveModel, clock, compareLabel, start, end: distance, ready: false, requested: false, visible: false };
  }

  const scenes = orbitStories[project.id].map(makeScene);
  article.style.setProperty('--story-height', (distance + 1) * 100 + 'dvh');

  function prepare(scene) {
    if (!scene.liveModel || scene.liveModel.failed) scene.sequence?.load();
    scene.liveModel?.load();
    if (scene.requested) return;
    scene.requested = true;
    Promise.allSettled(scene.images.map(img => {
      img.src = img.dataset.src;
      return img.decode();
    })).then(() => {
      scene.ready = true;
      if (active) schedule();
    });
  }

  const clamp = value => Math.max(0, Math.min(1, value));

  function ease(value, start, end) {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }

  function setCopy(index) {
    if (currentIndex === index) return;
    currentIndex = index;
    const beat = scenes[index].beat;
    title.textContent = beat.title;
    text.textContent = beat.text;
    article.dataset.chapter = String(index + 1);
    article.dataset.beat = beat.id;
    announce(beat.title.replace('\n', ' '));
  }

  function paintScene(scene, p, still) {
    const effect = scene.beat.effect;
    const drag = input.input;
    if (effect === 'cascade' || effect === 'build') {
      for (const [index, figure] of scene.figures.entries()) {
        const amount = index === 0 ? 1 : ease(p, .07 + index * .11, .24 + index * .13);
        figure.style.setProperty('--os-arrive', still ? 1 : .08 + .92 * amount);
        if (effect === 'build') {
          figure.style.setProperty('--os-cut', (still ? 0 : 100 * (1 - amount)) + '%');
        }
      }
    }
    if (effect === 'wipe') {
      const wipe = ease(clamp(p + drag.scrub * .86), .14, .86);
      scene.node.style.setProperty('--os-wipe', (still ? 100 * Number(wipe >= .5) : 100 * wipe) + '%');
      scene.node.style.setProperty('--os-divider', String(still ? 0 : Math.sin(wipe * Math.PI)));
      const label = scene.beat.shots[Number(wipe >= .5)].label;
      if (scene.compareLabel.textContent !== label) scene.compareLabel.textContent = label;
    }
    if (effect === 'timer') {
      const elapsed = ease(clamp(p + drag.scrub * .83), .05, .94);
      const step = still ? Math.round(elapsed * 4) / 4 : elapsed;
      const seconds = Math.round(203 * step);
      const stamp = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
      if (scene.clock.textContent !== stamp) scene.clock.textContent = stamp;
      scene.node.style.setProperty('--os-time', step + 'turn');
      scene.node.style.setProperty('--os-phone-lean', (still ? 0 : drag.turn * 9 + drag.x * 2.5) + 'deg');
    }
    if (effect === 'device-orbit') {
      const last = scene.figures.length - 1;
      const at = clamp(p + drag.scrub * .78) * last;
      const focus = Math.round(at);
      scene.node.dataset.screen = String(focus);
      for (const [index, figure] of scene.figures.entries()) {
        const delta = index - (still ? focus : at);
        const distance = Math.min(1.6, Math.abs(delta));
        figure.style.setProperty('--os-device-position', Math.sign(delta) * distance);
        figure.style.setProperty('--os-device-scale', 1 - .21 * distance);
        figure.style.setProperty('--os-device-alpha', 1 - .45 * distance);
        figure.style.setProperty('--os-device-tilt', (still ? 0 : -13 * delta) + 'deg');
        figure.style.zIndex = String(Math.round(20 - distance * 8));
      }
    }
    if (scene.film && !still) {
      scene.film.load();
      scene.film.paint(clamp(p + drag.scrub * .48));
    }
    if (!still) {
      const hasLiveModel = scene.liveModel?.paint(p, drag);
      if (!hasLiveModel && (!scene.liveModel || scene.liveModel.failed)) {
        scene.sequence?.load();
        scene.sequence?.paint(clamp(p + drag.scrub * .38));
      }
      scene.node.style.setProperty('--os-model-turn', drag.turn * 12 + 'deg');
    }
  }

  function paint() {
    frame = 0;
    if (!active || travel <= 0) return;
    const progress = clamp(reel.scrollTop / travel);
    const cursor = progress * distance;
    const index = Math.max(0, scenes.findLastIndex(scene => cursor >= scene.start));
    const still = reducedMotion.matches;
    const scene = scenes[index];
    const elapsed = clamp((cursor - scene.start) / scene.beat.span);
    const hint = scene.beat.effect === 'timer' ? '横拖调整计时'
      : scene.beat.effect === 'device-orbit' ? '横拖查看界面'
      : scene.beat.effect === 'wipe' ? '横拖对照'
      : scene.beat.model && !still ? '横拖转动模型'
      : scene.film && !still ? '横拖定位视频' : '';
    input.paint(progress, hint ? scene.beat.id : '', hint);
    let anyReady = false;

    for (const [i, item] of scenes.entries()) {
      if (cursor >= item.start - .95 && cursor <= item.end + .5) prepare(item);
      const enter = i === 0 ? 1 : ease(cursor, item.start - blend, item.start + blend);
      const exit = i === scenes.length - 1 ? 1 : 1 - ease(cursor, item.end - blend, item.end + blend);
      const alpha = item.ready ? enter * exit : 0;
      if (!alpha && !item.visible) continue;
      item.node.style.opacity = alpha;
      item.node.style.visibility = alpha > 0 ? 'visible' : 'hidden';
      item.visible = alpha > 0;
      if (!alpha) continue;
      anyReady = true;
      const local = clamp((cursor - item.start) / item.beat.span);
      item.node.style.setProperty('--os-drift', (8 - 16 * local) + 'px');
      paintScene(item, local, still);
    }

    if (scene.ready) lastVisible = scene;
    if (!anyReady && lastVisible) {
      lastVisible.node.style.opacity = 1;
      lastVisible.node.style.visibility = 'visible';
      lastVisible.visible = true;
    }
    if (scene.ready || currentIndex < 0) setCopy(index);
    copy.style.opacity = still ? 1 : .62 + .38 * Math.min(1, elapsed * 6, (1 - elapsed) * 6);
    line.style.setProperty('--jt-progress', progress);
    cue.style.opacity = hint ? 1 : 1 - ease(cursor, 0, .32);
  }

  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(paint);
  }

  function refresh() {
    travel = reel.scrollHeight - reel.clientHeight;
    schedule();
  }

  function jump(index) {
    const scene = scenes[index] ?? scenes[0];
    refresh();
    const position = index === 0 ? 0 : (scene.start + scene.beat.span * .5) / distance;
    reel.scrollTop = position * travel;
    schedule();
  }

  reel.replaceChildren(article);
  const input = mountOrbitInteraction(reel, schedule);
  prepare(scenes[0]);
  setCopy(0);
  const observer = new ResizeObserver(refresh);
  observer.observe(reel);
  reel.addEventListener('scroll', schedule, { passive: true });
  reducedMotion.addEventListener('change', schedule);
  refresh();
  return {
    refresh,
    jump,
    destroy() {
      active = false;
      controller.abort();
      input.destroy();
      for (const scene of scenes) {
        scene.film?.destroy();
        scene.liveModel?.destroy();
      }
      observer.disconnect();
      reel.removeEventListener('scroll', schedule);
      reducedMotion.removeEventListener('change', schedule);
      cancelAnimationFrame(frame);
    },
  };
}
