const jiangtouCoreSpan = 7.5;
const jiangtouPlateSpan = .63;
const jiangtouScrollSpan = jiangtouCoreSpan + jiangtouPlateSequences.length * jiangtouPlateSpan;
const jiangtouChapters = [
    { at: 0, title: '江头村建筑\n生成系统', text: '从桂北砖木民居的空间规则，生成一座可检查、可修改的院落。' },
    { at: .102, title: '从江头村出发', text: '爱莲家祠的台阶、入口与窄天井，从现场照片和手绘测绘进入调研模型。' },
    { at: .226, title: '把一句话\n变成建房条件', text: '输入场地与卧室需求。系统整理参数并给出建议，确认后生成方案。' },
    { at: .352, title: '场地不同，\n院落随之改变', text: '纵向院落、单侧厢房、双侧厢房与正房配垂直侧厢，回应不同的场地与空间需求。' },
    { at: .485, title: '同一座院落，\n从平面看到构造', text: '以 22 × 40 米双侧厢房为例，从四间卧室与天井的平面，看到去屋面和构件分解。' },
    { at: .675, title: '走进天井，\n再看屋檐', text: '从天井近景观察围合，再拉近看封檐和瓦件。局部二层也可以单独查看平面。' },
    { at: .805, title: '调整构件，\n交付模型', text: '预览门窗与墙体的修改。确认后保存版本，并可导出 JSON 或 Rhino 模型。' },
    { at: .945, title: '把生成结果\n带回设计流程', text: '本次回读核对了 8 份 Rhino 文件。双侧厢房示例导出 897 个闭合网格。' },
];

function mountJiangtouScene(reel, announce) {
  const assets = '../images/projects/vernacular/current/';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = jiangtouChapters;

  const panel = document.createElement('article');
  panel.className = 'jiangtou-story';
  panel.innerHTML = `
    <div class="jt-viewport">
      <div class="jt-copy">
        <h3 class="jt-title"></h3>
        <p class="jt-description"></p>
      </div>
      <div class="jt-figure" aria-hidden="true">
        <div class="jt-core"></div>
      </div>
      <div class="jt-footer" aria-hidden="true">
        <span class="jt-scroll-cue">向下滚动</span>
        <div class="jt-progress"></div>
      </div>
    </div>`;

  const viewport = panel.querySelector('.jt-viewport');
  const copy = panel.querySelector('.jt-copy');
  const heading = panel.querySelector('.jt-title');
  const description = panel.querySelector('.jt-description');
  const figureStage = panel.querySelector('.jt-figure');
  const visuals = panel.querySelector('.jt-core');
  const line = panel.querySelector('.jt-progress');
  const cue = panel.querySelector('.jt-scroll-cue');
  let chapterIndex = -1;
  let announcement = '';
  let request = 0;
  let travel = 0;
  let active = true;

  function figure(file, label, className, deferred = false) {
    const frame = document.createElement('figure');
    frame.className = 'jt-media ' + className;
    const img = new Image();
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    if (deferred) {
      img.dataset.src = assets + file + '.webp';
    } else {
      if (file === 'court-axon') img.fetchPriority = 'high';
      img.src = assets + file + '.webp';
    }
    const caption = document.createElement('figcaption');
    caption.textContent = label;
    frame.append(img, caption);
    return frame;
  }

  function track(parent, file, label, className = '') {
    const frame = figure(file, label, className);
    parent.append(frame);
    return frame;
  }

  const hero = track(visuals, 'court-axon', '双侧厢房民居', 'jt-floating');
  const field = document.createElement('div');
  field.className = 'jt-field';
  visuals.append(field);
  track(field, 'site-entry', '爱莲家祠 · 入口', 'jt-field-photo');
  const sketch = track(field, 'site-notes', '窄天井 · 现场测绘', 'jt-field-sketch');
  const temple = track(visuals, 'ailian-model', '爱莲家祠 · v08 调研模型', 'jt-interface');
  const language = track(visuals, 'language', '自然语言输入与确认', 'jt-interface');
  const constraint = track(visuals, 'constraint', '场地参数与约束', 'jt-interface');
  const workbench = track(visuals, 'workbench', '生成工作台', 'jt-interface');

  const grid = document.createElement('div');
  grid.className = 'jt-families';
  visuals.append(grid);
  const variants = [
    ['type-longitudinal', '纵向院落'],
    ['type-single-wing', '单侧厢房'],
    ['court-axon', '双侧厢房'],
    ['type-cross-wing', '正房与垂直侧厢'],
  ].map(([file, label]) => track(grid, file, label, 'jt-variant'));

  const plan = track(visuals, 'court-plan-ink', '双侧厢房 · 首层平面', 'jt-plan jt-ground-plan');
  const model = document.createElement('div');
  model.className = 'jt-assembly';
  visuals.append(model);
  const assembled = track(model, 'court-axon', '', 'jt-floating');
  const open = track(model, 'court-open', '', 'jt-floating');
  const mainRoofs = track(model, 'court-roof-lift', '', 'jt-floating');
  const wingRoofs = track(model, 'court-wing-roofs', '', 'jt-floating');
  const exploded = track(model, 'court-exploded', '', 'jt-floating');
  const modelLabel = document.createElement('span');
  modelLabel.className = 'jt-assembly-label';
  model.append(modelLabel);

  const closeups = document.createElement('div');
  closeups.className = 'jt-closeups';
  visuals.append(closeups);
  track(closeups, 'court-walk', '天井与通廊', 'jt-closeup');
  const eaves = track(closeups, 'eaves-cap', '封檐', 'jt-closeup');
  const tile = track(closeups, 'tile-end', '瓦件叠合', 'jt-closeup jt-tile');
  const upper = track(visuals, 'upper-plan', '局部二层 · 平面', 'jt-plan jt-upper');
  const edit = track(visuals, 'component-edit', '构件属性 · 预览修改', 'jt-interface');
  const delivery = track(visuals, 'delivery', '版本保存与模型导出', 'jt-interface');

  const coreSpan = jiangtouCoreSpan;
  const plateSpan = jiangtouPlateSpan;
  const scrollSpan = jiangtouScrollSpan;
  panel.style.setProperty('--jt-story-height', (scrollSpan + 1) * 100 + 'dvh');
  const plateSets = jiangtouPlateSequences.map((sequence, index) => {
    const scene = document.createElement('section');
    scene.className = 'jt-plates jt-plates--' + sequence.layout;
    const title = document.createElement('h4');
    title.className = 'jt-plate-title';
    title.textContent = sequence.title;
    const gallery = document.createElement('div');
    gallery.className = 'jt-plate-grid';
    gallery.append(...sequence.plates.map(([file, label]) => {
      const dark = /(?:-(?:view|open|exploded|walk|detail|eaves|tile)$|^eaves-cap$|^tile-end$)/.test(file);
      return figure(file, label, dark ? 'jt-plate-dark' : '', true);
    }));
    scene.append(title, gallery);
    figureStage.append(scene);
    const start = sequence.at * coreSpan + index * plateSpan;
    return { ...sequence, scene, gallery, start, end: start + plateSpan, loaded: false, ready: false };
  });

  function preparePlates(set) {
    if (set.loaded) return;
    set.loaded = true;
    const images = Array.from(set.gallery.querySelectorAll('img'));
    Promise.allSettled(images.map(img => {
      img.src = img.dataset.src;
      return img.decode();
    })).then(() => {
      set.ready = true;
      if (active) schedule();
    });
  }

  function setChapter(index) {
    if (chapterIndex === index) return;
    chapterIndex = index;
    heading.textContent = chapters[index].title;
    description.textContent = chapters[index].text;
    panel.dataset.chapter = String(index + 1);
  }

  const clamp = value => Math.max(0, Math.min(1, value));

  function ease(value, start, end) {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }

  function show(element, alpha) {
    element.style.opacity = alpha;
    element.style.visibility = alpha > 0 ? 'visible' : 'hidden';
  }

  function expandStory(cursor) {
    const blend = .14;
    let basePosition = cursor;
    let visualWeight = 0;
    let focusedTitle = '';
    let strongest = .5;
    for (const set of plateSets) {
      if (cursor >= set.start) {
        basePosition = set.at * coreSpan + Math.max(0, cursor - set.end);
      }
      if (cursor >= set.start - 1 && cursor <= set.end + .55) preparePlates(set);
      if (!set.ready) continue;
      const alpha = ease(cursor, set.start - blend, set.start + blend)
        * (1 - ease(cursor, set.end - blend, set.end + blend));
      if (!alpha && !set.visible) continue;
      show(set.scene, alpha);
      set.visible = alpha > 0;
      if (!alpha) continue;
      const drift = clamp((cursor - set.start) / plateSpan);
      set.gallery.style.setProperty('--jt-plate-drift', (8 - 16 * drift) + 'px');
      visualWeight += alpha;
      if (alpha > strongest) {
        strongest = alpha;
        focusedTitle = set.title;
      }
    }
    show(visuals, 1 - clamp(visualWeight));
    return { progress: clamp(basePosition / coreSpan), focusedTitle };
  }

  function paint() {
    request = 0;
    if (travel <= 0) return;
    const progress = clamp(reel.scrollTop / travel);
    const still = reducedMotion.matches;
    const { progress: p, focusedTitle } = expandStory(progress * scrollSpan);
    const canLift = p >= .525 && p <= .659 && !focusedTitle;
    const hint = canLift ? '横拖抬升与复位屋面' : '';
    input.paint(progress, canLift ? 'roof' : '', hint);
    const index = chapters.findLastIndex(chapter => p >= chapter.at);
    setChapter(index);
    const label = focusedTitle || chapters[index].title.replace('\n', ' ');
    if (announcement !== label) {
      announcement = label;
      announce(label);
    }
    const smooth = (start, end) => ease(p, start, end);
    const pass = (element, start, end, leave, done) =>
      show(element, smooth(start, end) * (1 - smooth(leave, done)));

    const start = chapters[index].at;
    const end = chapters[index + 1]?.at;
    const enter = index === 0 ? 1 : smooth(start, start + .014);
    const exit = end === undefined ? 1 : 1 - smooth(end - .014, end);
    copy.style.opacity = still ? 1 : .35 + .65 * Math.min(enter, exit);
    line.style.setProperty('--jt-progress', progress);
    cue.style.opacity = hint ? 1 : 1 - smooth(.005, .06);

    show(hero, Math.max(1 - smooth(.085, .133), smooth(.919, .964)));
    hero.style.setProperty('--scene-scale', still ? 1 : 1 + .06 * smooth(0, .12));
    pass(field, .082, .126, .169, .198);
    show(sketch, smooth(.107, .149));
    sketch.style.setProperty('--scene-x', still ? '0%' : (1 - smooth(.107, .149)) * 20 + '%');
    pass(temple, .167, .197, .218, .247);
    pass(language, .213, .246, .263, .291);
    pass(constraint, .263, .290, .305, .332);
    pass(workbench, .305, .332, .34, .386);

    pass(grid, .332, .376, .454, .498);
    for (const [i, frame] of variants.entries()) {
      const spread = smooth(.344 + i * .008, .373 + i * .008);
      const x = i % 2 === 0 ? 29 : -29;
      const y = i < 2 ? 23 : -23;
      show(frame, spread);
      frame.style.transform = still ? 'none' : 'translate(' + x * (1 - spread) + '%, ' + y * (1 - spread) + '%)';
    }

    pass(plan, .459, .503, .521, .555);
    const foldPlan = still ? 0 : smooth(.519, .555);
    plan.style.setProperty('--jt-plan-tilt', (foldPlan * 59) + 'deg');
    plan.style.setProperty('--jt-plan-drop', (foldPlan * 20) + '%');
    pass(model, .519, .549, .654, .699);
    const drag = input.input.scrub;
    const uncoverProgress = clamp(smooth(.545, .591) + drag * .91);
    const uncover = still ? Number(uncoverProgress >= .5) : uncoverProgress;
    const separate = clamp(smooth(.602, .647) + Math.min(0, drag) * 1.3);
    const swap = ease(uncover, 0, .28);
    const liftOpacity = still ? 0 : swap * (1 - ease(uncover, .76, 1)) * (1 - separate);
    show(assembled, (1 - swap) * (1 - separate));
    show(open, swap * (1 - separate));
    show(mainRoofs, liftOpacity);
    show(wingRoofs, liftOpacity);
    mainRoofs.style.setProperty('--scene-y', (20 * (1 - uncover) - 3 * uncover) + '%');
    wingRoofs.style.setProperty('--scene-y', (20 * (1 - uncover) + 4 * uncover) + '%');
    show(exploded, separate);
    exploded.style.setProperty('--scene-y', still ? '0px' : 21 * (1 - separate) + 'px');
    const view = separate > .5 ? '构件分解' : uncover > .9 ? '去屋面' : uncover > .08 ? '屋面抬升' : '完整轴测';
    if (modelLabel.textContent !== view) modelLabel.textContent = view;

    pass(closeups, .651, .688, .741, .775);
    show(eaves, 1 - smooth(.710, .742));
    show(tile, smooth(.704, .741));
    pass(upper, .739, .775, .791, .822);
    pass(edit, .786, .817, .85, .884);
    pass(delivery, .849, .882, .922, .96);
  }

  function schedule() {
    if (!request) request = requestAnimationFrame(paint);
  }

  function refresh() {
    travel = panel.offsetHeight - viewport.offsetHeight;
    if (travel > 0) schedule();
  }

  reel.replaceChildren(panel);
  const input = mountOrbitInteraction(reel, schedule);
  setChapter(0);
  const observer = new ResizeObserver(refresh);
  observer.observe(reel);
  reel.addEventListener('scroll', schedule, { passive: true });
  reducedMotion.addEventListener('change', schedule);
  refresh();

  return {
    refresh,
    jump(progress) {
      refresh();
      reel.scrollTop = clamp(progress) * travel;
      schedule();
    },
    destroy() {
      active = false;
      input.destroy();
      observer.disconnect();
      reel.removeEventListener('scroll', schedule);
      reducedMotion.removeEventListener('change', schedule);
      cancelAnimationFrame(request);
    },
  };
}
