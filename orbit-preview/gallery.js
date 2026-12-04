(() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const overview = document.getElementById('overview');
  const planetLinks = document.getElementById('planet-links');
  const stage = document.getElementById('case-stage');
  const title = document.getElementById('case-title');
  const tour = document.getElementById('case-tour');
  const world = document.getElementById('case-world');
  const reel = document.getElementById('case-reel');
  const back = document.getElementById('home-link');
  const position = document.getElementById('case-position');
  const ease = 'cubic-bezier(.16, 1, .3, 1)';

  let current = null;
  let entryLink = null;
  let arrivalTimer = 0;
  let projectScene = null;

  for (const project of orbitProjects) {
    const [x, y] = project.fallbackPosition;
    const link = document.createElement('a');
    link.className = 'planet-link';
    link.href = '#' + project.id;
    link.dataset.project = project.id;
    link.style.cssText = '--planet:' + project.accent + ';--x:' + x + '%;--y:' + y + '%';
    const number = document.createElement('span');
    number.className = 'planet-number';
    number.textContent = project.number;
    const name = document.createElement('span');
    name.className = 'planet-name';
    name.textContent = project.title;
    link.append(number, name);
    planetLinks.append(link);
  }

  function parseHash() {
    const [id, slug] = location.hash.slice(1).split('/');
    const project = orbitProjects.find(item => item.id === id);
    if (!project) return null;
    const previews = getOrbitPreviews(project);
    const stop = slug ? previews.find(item => item.id === slug) || previews[0] : null;
    return { project, previews, stop, mode: stop ? 'screen' : 'tour' };
  }

  function navigate(hash) {
    if (hash !== (location.hash || '#')) history.pushState(null, '', hash);
    applyRoute();
  }

  function revealCase(from, animate) {
    overview.hidden = true;
    overview.inert = false;
    stage.hidden = false;
    root.classList.remove('is-travelling');

    const screening = current.mode === 'screen';
    tour.hidden = screening;
    world.hidden = !screening;
    reel.hidden = !screening;
    back.href = screening ? '#' + current.project.id : '#';
    back.setAttribute('aria-label', screening ? '返回环绕预览' : '返回星系');
    position.textContent = '';

    if (screening) {
      const mount = current.project.id === 'jiangtou'
        ? (node, announce) => mountJiangtouScene(node, announce)
        : (node, announce) => mountOrbitStory(node, current.project, announce);
      projectScene = mount(reel, label => { position.textContent = label; });
      projectScene.jump(current.stop.position);
    } else {
      const returnTo = from?.project === current.project ? from.stop?.id : null;
      projectScene = mountOrbitTour(tour, current.project, current.previews, returnTo);
    }

    const surface = screening ? reel : tour;
    if (animate && !motion.matches) {
      surface.animate(
        [{ opacity: 0, transform: 'scale(.986)' }, { opacity: 1, transform: 'none' }],
        { duration: 440, easing: ease }
      );
    }
    surface.focus({ preventScroll: true });
  }

  function applyRoute(initial = false) {
    const from = current;
    const to = parseHash();
    if (!initial && from?.project === to?.project && from?.stop?.id === to?.stop?.id) return;
    current = to;
    const project = to?.project;

    if (to?.mode === 'screen' && from?.mode === 'screen' && from.project === project && projectScene) {
      projectScene.jump(to.stop.position);
      return;
    }

    clearTimeout(arrivalTimer);
    projectScene?.destroy();
    projectScene = null;
    reel.replaceChildren();
    root.dataset.project = project?.id ?? '';
    root.dataset.caseMode = to?.mode ?? '';
    root.toggleAttribute('data-story', to?.mode === 'screen' && Boolean(orbitStories[project.id]));
    root.style.setProperty('--accent', project?.accent ?? orbitProjects[0].accent);
    document.title = project ? project.title + ' / Zhecheng Cao' : 'Zhecheng Cao / Portfolio';

    document.dispatchEvent(new CustomEvent('orbit:route', {
      detail: { id: project?.id, mode: to?.mode, immediate: initial },
    }));

    if (!project) {
      stage.hidden = true;
      overview.hidden = false;
      overview.inert = false;
      root.classList.remove('is-travelling');
      if (from) {
        const projectLink = overview.querySelector('.work-index a[href="#' + from.project.id + '"]');
        const returnFocus = entryLink && !entryLink.hidden ? entryLink : projectLink;
        returnFocus?.focus({ preventScroll: true });
        entryLink = null;
        if (!motion.matches) overview.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, easing: ease });
      }
      return;
    }

    title.textContent = project.title;
    const travel = !from && !initial && root.classList.contains('has-galaxy') && !motion.matches;
    if (travel) {
      overview.inert = true;
      root.classList.add('is-travelling');
      arrivalTimer = setTimeout(() => revealCase(from, true), 535);
    } else {
      revealCase(from, !initial);
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('main a[href^="#"]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (!current && overview.contains(link)) entryLink = link;
    navigate(link.getAttribute('href'));
  });

  document.addEventListener('keydown', event => {
    if (!current || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      navigate(current.mode === 'screen' ? '#' + current.project.id : '#');
    }
  });

  window.addEventListener('hashchange', () => applyRoute());
  applyRoute(true);
})();
