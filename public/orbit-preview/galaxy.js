(() => {
  const root = document.documentElement;
  const canvas = document.getElementById('galaxy-canvas');
  const fallback = document.getElementById('fallback-sky');
  const lowerMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function drawFallback() {
    if (root.classList.contains('has-galaxy')) return;
    const context = fallback.getContext('2d');
    const w = innerWidth;
    const h = innerHeight;
    fallback.width = w;
    fallback.height = h;
    if (!context) return;

    let seed = 62;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    const span = Math.min(w * .48, h * .67);
    for (let i = 0; i < 2300; i++) {
      const isDistant = i < 600;
      const radius = Math.pow(random(), 1.45) * span;
      const arm = i % 2 * Math.PI + Math.log(radius / span * 11 + 1) * 2.7;
      const angle = arm + (random() - .5) * (.7 + radius / span * .65);
      const u = radius * Math.cos(angle);
      const v = radius * Math.sin(angle) * .46;
      const x = isDistant ? random() * w : w * .5 + u * .92 + v * .39;
      const y = isDistant ? random() * h : h * .49 - u * .39 + v * .92;
      const warm = !isDistant && radius < span * .22;
      const alpha = (.08 + random() * .34) * (isDistant ? .35 : 1);
      context.fillStyle = 'rgba(' + (warm ? '255,214,176,' : '154,182,235,') + alpha + ')';
      const size = random() > .98 ? 2 : 1;
      context.fillRect(x, y, size, size);
    }
  }

  drawFallback();
  window.addEventListener('resize', drawFallback, { passive: true });

  function startGalaxy(THREE) {
    const pixelRatio = () => {
      const tourBudget = root.dataset.caseMode === 'tour'
        ? Math.max(.8, Math.sqrt(2400000 / (innerWidth * innerHeight)))
        : Infinity;
      return Math.min(devicePixelRatio || 1, innerWidth < 640 ? 1.35 : 1.7, tourBudget);
    };
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setClearColor(0x050609, 1);
    const PROJECTS = orbitProjects.map(({ accent, planet }) => ({
      accent,
      rgb: [1, 3, 5].map(offset => parseInt(accent.slice(offset, offset + 2), 16)),
      palette: planet.palette,
      planetType: planet.type,
      radius3d: planet.radius,
      orbitRadius: planet.orbit,
      orbitSpeed: planet.speed,
      startAngle: planet.angle,
      yOffset: planet.height,
      hasRing: planet.ring,
    }));

    // Procedural textures, shaders and geometry from the supplied portfolio.
    function hash2D(x, y, seed) {
      const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
      return n - Math.floor(n);
    }

    function valueNoise(x, y, seed) {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx);
      const uy = fy * fy * (3 - 2 * fy);
      const a = hash2D(ix, iy, seed);
      const b = hash2D(ix + 1, iy, seed);
      const c = hash2D(ix, iy + 1, seed);
      const d = hash2D(ix + 1, iy + 1, seed);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    }

    function fbm(x, y, seed, octaves) {
      let val = 0, amp = 0.5, freq = 1;
      for (let i = 0; i < octaves; i++) {
        val += amp * valueNoise(x * freq, y * freq, seed + i * 19.3);
        freq *= 2.05;
        amp *= 0.5;
      }
      return val;
    }

    function hexToRgbTuple(hex) {
      const n = parseInt(hex.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function lerpRgb(c1, c2, t) {
      return [
        Math.round(c1[0] + (c2[0] - c1[0]) * t),
        Math.round(c1[1] + (c2[1] - c1[1]) * t),
        Math.round(c1[2] + (c2[2] - c1[2]) * t)
      ];
    }

    function createRealisticPlanetMaps(paletteHex, planetType, seed) {
      const w = innerWidth < 640 ? 128 : 256, h = w / 2;
      const colorCanvas = document.createElement('canvas');
      colorCanvas.width = w; colorCanvas.height = h;
      const cCtx = colorCanvas.getContext('2d');
      const cImg = cCtx.createImageData(w, h);

      const bumpCanvas = document.createElement('canvas');
      bumpCanvas.width = w; bumpCanvas.height = h;
      const bCtx = bumpCanvas.getContext('2d');
      const bImg = bCtx.createImageData(w, h);

      const pal = paletteHex.map(hexToRgbTuple);

      const craters = [];
      if (planetType !== 'gas') {
        for (let i = 0; i < 24; i++) {
          craters.push({
            u: hash2D(i, 1, seed),
            v: 0.14 + hash2D(i, 2, seed) * 0.72,
            r: 0.018 + hash2D(i, 3, seed) * 0.055
          });
        }
      }

      for (let y = 0; y < h; y++) {
        const v = y / h;
        const lat = Math.abs(v - 0.5) * 2;
        for (let x = 0; x < w; x++) {
          const u = x / w;
          const ang = u * Math.PI * 2;
          const nx = Math.cos(ang) * 2.1 + 3.0;
          const nz = Math.sin(ang) * 2.1 + 3.0;

          let n;
          if (planetType === 'gas') {
            const warp = fbm(nx * 1.4, v * 4.5 + nz * 0.4, seed, 4) * 0.16;
            const band = Math.sin((v + warp) * Math.PI * 9.0) * 0.5 + 0.5;
            const detail = fbm(nx * 2.6, (v + warp) * 11.0, seed + 7, 4);
            n = band * 0.62 + detail * 0.38;
          } else if (planetType === 'ice') {
            const base = fbm(nx * 2.0, v * 5.2 + nz * 0.5, seed, 5);
            const ridges = 1.0 - Math.abs(fbm(nx * 4.2, v * 8.5, seed + 13, 4) * 2 - 1);
            n = base * 0.68 + ridges * 0.32 + Math.pow(lat, 3.2) * 0.25;
          } else {
            const base = fbm(nx * 2.2, v * 5.5 + nz * 0.6, seed, 5);
            const micro = fbm(nx * 6.5, v * 14.0, seed + 29, 3);
            n = base * 0.74 + micro * 0.26;
          }

          let craterBump = 0;
          for (let c = 0; c < craters.length; c++) {
            const cr = craters[c];
            let du = Math.abs(u - cr.u);
            if (du > 0.5) du = 1 - du;
            const dv = (v - cr.v) * 0.55;
            const d = Math.hypot(du, dv) / cr.r;
            if (d < 1.25) {
              if (d < 0.85) craterBump -= (1 - d / 0.85) * 0.22;
              else craterBump += (1 - Math.abs(d - 1.0) / 0.25) * 0.12;
            }
          }

          const height = Math.max(0, Math.min(1, n + craterBump));

          let rgb;
          if (height < 0.33) rgb = lerpRgb(pal[0], pal[1], height / 0.33);
          else if (height < 0.68) rgb = lerpRgb(pal[1], pal[2], (height - 0.33) / 0.35);
          else rgb = lerpRgb(pal[2], pal[3], (height - 0.68) / 0.32);

          const idx = (y * w + x) * 4;
          cImg.data[idx] = rgb[0];
          cImg.data[idx + 1] = rgb[1];
          cImg.data[idx + 2] = rgb[2];
          cImg.data[idx + 3] = 255;

          const bVal = Math.round(height * 255);
          bImg.data[idx] = bVal;
          bImg.data[idx + 1] = bVal;
          bImg.data[idx + 2] = bVal;
          bImg.data[idx + 3] = 255;
        }
      }

      cCtx.putImageData(cImg, 0, 0);
      bCtx.putImageData(bImg, 0, 0);

      const map = new THREE.CanvasTexture(colorCanvas);
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.ClampToEdgeWrapping;
      const bumpMap = new THREE.CanvasTexture(bumpCanvas);
      bumpMap.wrapS = THREE.RepeatWrapping;
      bumpMap.wrapT = THREE.ClampToEdgeWrapping;
      return { map, bumpMap };
    }

    function createRingTexture(rgbArr) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 16;
      const g = c.getContext('2d');
      const [r, gr, b] = rgbArr;
      for (let x = 0; x < 256; x++) {
        const t = x / 255;
        const edge = Math.sin(t * Math.PI);
        const gap = (t > 0.58 && t < 0.65) ? 0.08 : 1.0;
        const fine = 0.45 + 0.55 * Math.sin(t * 78) * Math.cos(t * 29);
        const alpha = Math.max(0, Math.min(0.62, edge * gap * fine * 0.58));
        g.fillStyle = `rgba(${Math.round(r * 0.65 + 75)}, ${Math.round(gr * 0.65 + 75)}, ${Math.round(b * 0.65 + 75)}, ${alpha.toFixed(3)})`;
        g.fillRect(x, 0, 1, 16);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    function createAtmosphereMaterial(hexColor, lightDirVec) {
      return new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(hexColor) },
          uLightDir: { value: lightDirVec.clone().normalize() },
          uIntensity: { value: 0.65 }
        },
        vertexShader: `
          varying vec3 vNormalWorld;
          varying vec3 vViewDir;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vNormalWorld = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform vec3 uLightDir;
          uniform float uIntensity;
          varying vec3 vNormalWorld;
          varying vec3 vViewDir;
          void main() {
            float fresnel = pow(1.0 - max(0.0, dot(vNormalWorld, vViewDir)), 3.2);
            float daySide = smoothstep(-0.25, 0.75, dot(vNormalWorld, uLightDir));
            float alpha = fresnel * (0.18 + 0.82 * daySide) * uIntensity;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide
      });
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.05, 300);
    const BASE_CAM_POS = new THREE.Vector3(0, 13.8, 22.5);
    camera.position.copy(BASE_CAM_POS);
    camera.lookAt(0, 0, 0);

    const galaxyGroup = new THREE.Group();
    galaxyGroup.rotation.x = 0.16;
    galaxyGroup.rotation.z = -0.24;
    scene.add(galaxyGroup);

    const SUN_DIR = new THREE.Vector3(14, 16, 12);
    const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    sunLight.position.copy(SUN_DIR);
    scene.add(sunLight);

    const coreLight = new THREE.PointLight(0xffe7c2, 1.35, 38);
    coreLight.position.set(0, 0.6, 0);
    galaxyGroup.add(coreLight);

    const ambientLight = new THREE.AmbientLight(0x3a4d6b, 0.24);
    scene.add(ambientLight);

    function randGauss() {
      let u = 0, v = 0;
      while (u === 0) u = Math.random();
      while (v === 0) v = Math.random();
      return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }

    // Spiral arm particles — thinned ~36% so the sky reads quiet, not noisy.
    const STAR_COUNT = window.innerWidth < 640 ? 4100 : 8000;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    const starSizes = new Float32Array(STAR_COUNT);
    const starPhases = new Float32Array(STAR_COUNT);

    const colCore = new THREE.Color('#FFF7E4');
    const colWarm = new THREE.Color('#FFD29D');
    const colArmBlue = new THREE.Color('#7EB8FF');
    const colOuterBlue = new THREE.Color('#4A7BFF');
    const colHII = new THREE.Color('#FF7AA8');
    const tmpCol = new THREE.Color();

    const ARMS = 2;
    for (let i = 0; i < STAR_COUNT; i++) {
      const i3 = i * 3;
      const isCoreBulge = i < STAR_COUNT * 0.22;
      const isHaze = i > STAR_COUNT * 0.86;

      let x, y, z, rNorm;
      if (isCoreBulge) {
        const r = Math.abs(randGauss()) * 2.15;
        const a = Math.random() * Math.PI * 2;
        x = Math.cos(a) * r * 1.42;
        z = Math.sin(a) * r * 0.82;
        y = randGauss() * (0.48 / (1 + r * 0.45));
        rNorm = Math.min(1, r / 15);
      } else if (isHaze) {
        const r = Math.pow(Math.random(), 0.7) * 18.5;
        const a = Math.random() * Math.PI * 2;
        x = Math.cos(a) * r;
        z = Math.sin(a) * r;
        y = randGauss() * 0.72;
        rNorm = Math.min(1, r / 18.5);
      } else {
        const armIdx = i % ARMS;
        const subArm = (i % 4 >= 2) ? 0.48 : 0;
        const r = 1.6 + Math.pow(Math.random(), 0.88) * 16.5;
        rNorm = Math.min(1, r / 18.0);
        const spiralTwist = Math.log(r * 0.65 + 1) * 2.65;
        const spread = (0.36 + rNorm * 0.95) * randGauss() * 0.52;
        const angle = (armIdx / ARMS) * Math.PI * 2 + subArm + spiralTwist + spread;
        x = Math.cos(angle) * r;
        z = Math.sin(angle) * r;
        y = randGauss() * (0.38 * (1 - rNorm * 0.45) + 0.12);
      }

      starPositions[i3] = x;
      starPositions[i3 + 1] = y;
      starPositions[i3 + 2] = z;

      if (rNorm < 0.22) {
        tmpCol.copy(colCore).lerp(colWarm, rNorm / 0.22);
      } else if (Math.random() > 0.945 && rNorm < 0.78) {
        tmpCol.copy(colHII);
      } else {
        const tArm = Math.min(1, (rNorm - 0.18) / 0.75);
        tmpCol.copy(colWarm).lerp(colArmBlue, Math.min(1, tArm * 1.15)).lerp(colOuterBlue, Math.max(0, tArm - 0.45));
      }
      const lum = 0.44 + Math.random() * 0.30;
      starColors[i3] = Math.min(1, tmpCol.r * lum);
      starColors[i3 + 1] = Math.min(1, tmpCol.g * lum);
      starColors[i3 + 2] = Math.min(1, tmpCol.b * lum);

      const mag = Math.random();
      starSizes[i] = mag > 0.985 ? (4.0 + Math.random() * 2.2) : mag > 0.88 ? (1.8 + Math.random() * 1.2) : (0.65 + Math.random() * 0.9);
      starPhases[i] = Math.random() * Math.PI * 2;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

    const starMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio() }
      },
      vertexShader: `
        attribute float aSize;
        attribute vec3 aColor;
        attribute float aPhase;
        varying vec3 vColor;
        varying float vTwinkle;
        uniform float uTime;
        uniform float uPixelRatio;
        void main() {
          vColor = aColor;
          vTwinkle = 0.76 + 0.24 * sin(uTime * 1.35 + aPhase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * uPixelRatio * (26.0 / max(2.2, -mvPosition.z));
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          float core = exp(-d * 11.5);
          float halo = pow(max(0.0, 1.0 - d * 2.0), 2.4) * 0.38;
          float alpha = clamp((core + halo) * vTwinkle, 0.0, 1.0);
          vec3 col = mix(vColor, vec3(1.0), core * 0.78);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const galaxyStars = new THREE.Points(starGeo, starMat);
    galaxyGroup.add(galaxyStars);

    // --- B. Volumetric Spiral Nebula Clouds ---
    const NEBULA_COUNT = 155;
    const nebGeo = new THREE.BufferGeometry();
    const nebPos = new Float32Array(NEBULA_COUNT * 3);
    const nebCol = new Float32Array(NEBULA_COUNT * 3);
    const nebSize = new Float32Array(NEBULA_COUNT);

    for (let i = 0; i < NEBULA_COUNT; i++) {
      const i3 = i * 3;
      const isCenter = i < 27;
      if (isCenter) {
        const r = Math.abs(randGauss()) * 1.4;
        const a = Math.random() * Math.PI * 2;
        nebPos[i3] = Math.cos(a) * r * 1.35;
        nebPos[i3 + 1] = randGauss() * 0.22;
        nebPos[i3 + 2] = Math.sin(a) * r * 0.85;
        nebCol[i3] = 1.0; nebCol[i3 + 1] = 0.88; nebCol[i3 + 2] = 0.68;
        nebSize[i] = 44 + Math.random() * 34;
      } else {
        const armIdx = i % ARMS;
        const r = 2.0 + Math.pow(Math.random(), 0.9) * 14.2;
        const rNorm = r / 16.2;
        const spiralTwist = Math.log(r * 0.65 + 1) * 2.65;
        const angle = (armIdx / ARMS) * Math.PI * 2 + spiralTwist + randGauss() * 0.22;
        nebPos[i3] = Math.cos(angle) * r;
        nebPos[i3 + 1] = randGauss() * 0.24;
        nebPos[i3 + 2] = Math.sin(angle) * r;
        if (Math.random() > 0.84) {
          nebCol[i3] = 0.95; nebCol[i3 + 1] = 0.42; nebCol[i3 + 2] = 0.66;
        } else {
          tmpCol.copy(colWarm).lerp(colArmBlue, Math.min(1, rNorm * 1.25));
          nebCol[i3] = tmpCol.r; nebCol[i3 + 1] = tmpCol.g; nebCol[i3 + 2] = tmpCol.b;
        }
        nebSize[i] = 28 + Math.random() * 32;
      }
    }
    nebGeo.setAttribute('position', new THREE.BufferAttribute(nebPos, 3));
    nebGeo.setAttribute('aColor', new THREE.BufferAttribute(nebCol, 3));
    nebGeo.setAttribute('aSize', new THREE.BufferAttribute(nebSize, 1));

    const nebMat = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: pixelRatio() }
      },
      vertexShader: `
        attribute float aSize;
        attribute vec3 aColor;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vColor = aColor;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * uPixelRatio * (22.0 / max(3.5, -mvPosition.z));
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float falloff = pow(max(0.0, 1.0 - d * 2.0), 2.8);
          gl_FragColor = vec4(vColor, falloff * 0.055);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const nebulaCloud = new THREE.Points(nebGeo, nebMat);
    galaxyGroup.add(nebulaCloud);

    // --- C. Deep-Space Background Star Sphere ---
    const BG_COUNT = 1550;
    const bgPos = new Float32Array(BG_COUNT * 3);
    const bgCol = new Float32Array(BG_COUNT * 3);
    const bgSiz = new Float32Array(BG_COUNT);
    const bgPh = new Float32Array(BG_COUNT);
    for (let i = 0; i < BG_COUNT; i++) {
      const i3 = i * 3;
      const dist = 42 + Math.random() * 95;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      bgPos[i3] = dist * Math.sin(phi) * Math.cos(theta);
      bgPos[i3 + 1] = dist * Math.cos(phi);
      bgPos[i3 + 2] = dist * Math.sin(phi) * Math.sin(theta);

      const tint = Math.random();
      if (tint > 0.7) { bgCol[i3] = 0.78; bgCol[i3 + 1] = 0.88; bgCol[i3 + 2] = 1.0; }
      else if (tint < 0.2) { bgCol[i3] = 1.0; bgCol[i3 + 1] = 0.90; bgCol[i3 + 2] = 0.76; }
      else { bgCol[i3] = 1.0; bgCol[i3 + 1] = 1.0; bgCol[i3 + 2] = 1.0; }

      bgSiz[i] = Math.random() > 0.96 ? (3.4 + Math.random() * 1.6) : (0.8 + Math.random() * 1.1);
      bgPh[i] = Math.random() * Math.PI * 2;
    }
    const bgStarGeo = new THREE.BufferGeometry();
    bgStarGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    bgStarGeo.setAttribute('aColor', new THREE.BufferAttribute(bgCol, 3));
    bgStarGeo.setAttribute('aSize', new THREE.BufferAttribute(bgSiz, 1));
    bgStarGeo.setAttribute('aPhase', new THREE.BufferAttribute(bgPh, 1));
    const deepFieldStars = new THREE.Points(bgStarGeo, starMat);
    scene.add(deepFieldStars);

    // --- D. 6 Realistic Desaturated 3D Planets ---
    const planetMeshes = [];

    PROJECTS.forEach((p, idx) => {
      const pts = [];
      for (let s = 0; s <= 128; s++) {
        const a = (s / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * p.orbitRadius, p.yOffset, Math.sin(a) * p.orbitRadius));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.075 });
      const orbitLine = new THREE.Line(lineGeo, lineMat);
      galaxyGroup.add(orbitLine);

      const pGroup = new THREE.Group();
      const { map, bumpMap } = createRealisticPlanetMaps(p.palette, p.planetType, (idx + 1) * 31.7);
      const sphereGeo = new THREE.SphereGeometry(p.radius3d, 48, 48);
      const sphereMat = new THREE.MeshStandardMaterial({
        map,
        bumpMap,
        bumpScale: p.planetType === 'gas' ? 0.008 : 0.026,
        roughness: p.planetType === 'ice' ? 0.62 : 0.86,
        metalness: 0.06,
        emissive: new THREE.Color(p.palette[0]),
        emissiveIntensity: 0.08
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      pGroup.add(sphere);

      const atmoGeo = new THREE.SphereGeometry(p.radius3d * 1.075, 40, 40);
      const atmoMat = createAtmosphereMaterial(p.accent, SUN_DIR);
      const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
      pGroup.add(atmoMesh);

      let ring = null;
      if (p.hasRing) {
        const innerR = p.radius3d * 1.48;
        const outerR = p.radius3d * 2.28;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 96);
        const posAttr = ringGeo.attributes.position;
        const uvAttr = ringGeo.attributes.uv;
        for (let v = 0; v < posAttr.count; v++) {
          const vx = posAttr.getX(v);
          const vy = posAttr.getY(v);
          const dist = Math.hypot(vx, vy);
          const radialU = (dist - innerR) / (outerR - innerR);
          uvAttr.setXY(v, radialU, 0.5);
        }
        const ringMat = new THREE.MeshBasicMaterial({
          map: createRingTexture(p.rgb),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
          depthWrite: false
        });
        ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI * 0.43;
        ring.rotation.y = 0.22;
        pGroup.add(ring);
      }

      galaxyGroup.add(pGroup);
      planetMeshes.push({ group: pGroup, sphere, sphereGeo, sphereMat, atmoMat, ring, worldPos: new THREE.Vector3() });
    });

    const textureLoader = new THREE.TextureLoader();

    function loadTourSurface(index) {
      const planet = planetMeshes[index];
      if (!planet || planet.surface) return;
      const project = orbitProjects[index];
      const prefix = 'planet-surfaces/' + project.id;
      planet.surface = Promise.all([
        textureLoader.loadAsync(prefix + '.webp'),
        textureLoader.loadAsync(prefix + '-relief.webp'),
      ]).then(([map, bumpMap]) => {
        map.anisotropy = bumpMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        map.wrapS = bumpMap.wrapS = THREE.RepeatWrapping;
        const material = planet.sphereMat.clone();
        material.map = map;
        material.bumpMap = bumpMap;
        material.bumpScale = project.planet.type === 'gas' ? .0013 : .0048;
        material.roughness = .84;
        material.emissiveIntensity = .20;
        planet.tourMaterial = material;
        planet.tourGeometry = new THREE.SphereGeometry(project.planet.radius, 96, 64);
        schedule();
      }).catch(() => { planet.surface = null; });
    }

    const planetLinks = [...document.querySelectorAll('.planet-link')];
    const world = new THREE.Vector3();
    const dock = new THREE.Vector3();
    const dockSide = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const currentLook = new THREE.Vector3();
    const startLook = new THREE.Vector3();
    const startPosition = new THREE.Vector3();
    const overviewPosition = new THREE.Vector3();
    const pointer = new THREE.Vector2();
    const up = new THREE.Vector3(0, 1, 0);
    let projectId = null;
    let caseMode = null;
    let projectIndex = -1;
    let orbitalTime = 0;
    let tourTime = 0;
    let flightStarted = 0;
    let flightLength = 0;
    let flightFromHome = false;
    let startSunlight = sunLight.intensity;
    let hoveredIndex = -1;
    let lastFrame = 0;
    let request = 0;
    let lost = false;

    function fit() {
      const aspect = innerWidth / innerHeight;
      overviewPosition.copy(BASE_CAM_POS).multiplyScalar(Math.max(1, .9 / aspect));
      renderer.setPixelRatio(pixelRatio());
      renderer.setSize(innerWidth, innerHeight, false);
      starMat.uniforms.uPixelRatio.value = nebMat.uniforms.uPixelRatio.value = pixelRatio();
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      schedule();
    }

    function setDestination(id, mode, immediate = false) {
      if (id === projectId && mode === caseMode && !immediate) return;
      flightFromHome = !projectId && Boolean(id);
      const changedBudget = (caseMode === 'tour') !== (mode === 'tour');
      if (id !== projectId) tourTime = 0;
      projectId = id;
      caseMode = mode;
      projectIndex = orbitProjects.findIndex(project => project.id === id);
      if (changedBudget) fit();
      if (mode === 'tour') loadTourSurface(projectIndex);
      startPosition.copy(camera.position);
      startLook.copy(currentLook);
      startSunlight = sunLight.intensity;
      flightStarted = performance.now();
      flightLength = immediate || lowerMotion.matches ? 0 : flightFromHome ? 860 : 720;
      schedule();
    }

    function schedule() {
      if (!request && !document.hidden && !lost) request = requestAnimationFrame(render);
    }

    function render(now) {
      request = 0;
      if (lost) return;
      const elapsed = lastFrame ? now - lastFrame : 16;
      const touring = caseMode === 'tour' && projectIndex >= 0;
      if (touring && !flightLength && !lowerMotion.matches && elapsed < 28 && lastFrame) {
        schedule();
        return;
      }
      const dt = lowerMotion.matches ? 0 : Math.min(elapsed / 1000, .056);
      lastFrame = now;
      if (touring) tourTime += dt;
      orbitalTime += dt * (projectId || hoveredIndex >= 0 ? 0 : 1);
      starMat.uniforms.uTime.value = lowerMotion.matches ? 0 : now / 1000;
      galaxyStars.rotation.y += dt * (touring ? .023 : .016);
      nebulaCloud.rotation.y += dt * (touring ? .019 : .016);
      deepFieldStars.rotation.y += dt * (touring ? .006 : .003);

      for (const [index, planet] of planetMeshes.entries()) {
        const p = orbitProjects[index].planet;
        const angle = p.angle + orbitalTime * p.speed;
        planet.group.position.set(Math.cos(angle) * p.orbit, p.height, Math.sin(angle) * p.orbit);
        planet.group.getWorldPosition(planet.worldPos);
        const closeup = touring && index === projectIndex;
        // In a tour the camera docks close to the target planet while the
        // other five planets keep orbiting, so one of them can drift into
        // the top of the frame, half-cut, and compete with the main planet.
        // Hide the non-target planets only while touring; the galaxy
        // overview (and screen mode) still shows all six. Orbit radii and
        // speeds are untouched — the hidden planets keep orbiting and
        // reappear as soon as the tour ends.
        planet.group.visible = !touring || closeup;
        if (planet.ring) planet.ring.visible = !closeup;
        const detail = closeup && planet.tourMaterial;
        const material = detail ? planet.tourMaterial : planet.sphereMat;
        if (planet.sphere.material !== material) {
          planet.sphere.material = material;
          planet.sphere.geometry = detail ? planet.tourGeometry : planet.sphereGeo;
          planet.sphere.rotation.order = detail ? 'ZYX' : 'XYZ';
        }
        planet.sphere.rotation.y += dt * (closeup ? .105 + index * .006 : .28);
        planet.sphere.rotation.z = .22;
        planet.atmoMat.uniforms.uIntensity.value = closeup
          ? .60 + Math.sin(tourTime * .58) * .10
          : index === hoveredIndex ? 1.05 : .65;
      }

      targetLook.set(0, 0, 0);
      dock.copy(overviewPosition);
      if (projectIndex >= 0) {
        targetLook.copy(planetMeshes[projectIndex].worldPos);
        const radius = orbitProjects[projectIndex].planet.radius;
        dock.sub(targetLook).normalize();
        if (caseMode === 'tour') {
          dock.multiplyScalar(radius * orbitTourCameraDistance(camera.aspect)).add(targetLook);
        } else {
          dockSide.crossVectors(up, dock).normalize();
          dock.multiplyScalar(radius * 4.95).add(targetLook).addScaledVector(dockSide, radius * 1.45);
        }
      } else if (!lowerMotion.matches) {
        dock.x += pointer.x * 1.55;
        dock.y -= pointer.y * .85;
      }

      const destinationSunlight = touring ? 1.38 + Math.sin(tourTime * .58) * .055 : 2.35;
      ambientLight.intensity = touring ? .33 : .24;
      if (flightLength) {
        const amount = Math.min(1, Math.max(0, (now - flightStarted) / flightLength));
        const glide = amount * amount * (3 - 2 * amount);
        camera.position.lerpVectors(startPosition, dock, glide);
        currentLook.lerpVectors(startLook, targetLook, glide);
        camera.fov = 48 + Math.sin(Math.PI * amount) * (flightFromHome ? 18 : 7);
        sunLight.intensity = startSunlight + (destinationSunlight - startSunlight) * glide;
        camera.updateProjectionMatrix();
        if (amount === 1) flightLength = 0;
      } else if (projectIndex >= 0 || lowerMotion.matches) {
        sunLight.intensity = destinationSunlight;
        camera.position.copy(dock);
        currentLook.copy(targetLook);
        if (camera.fov !== 48) {
          camera.fov = 48;
          camera.updateProjectionMatrix();
        }
      } else {
        sunLight.intensity = destinationSunlight;
        camera.position.lerp(dock, 1 - Math.exp(-dt * 6));
        currentLook.lerp(targetLook, 1 - Math.exp(-dt * 6));
      }

      camera.lookAt(currentLook);
      renderer.render(scene, camera);

      if (!projectId) {
        const width = innerWidth;
        const height = innerHeight;
        planetLinks.forEach((link, index) => {
          world.copy(planetMeshes[index].worldPos).project(camera);
          const x = (world.x + 1) * width * .5;
          const y = (1 - world.y) * height * .5;
          link.hidden = world.z > 1 || world.z < -1 || x < 18 || x > width - 18 || y < 18 || y > height - 75;
          if (!link.hidden) link.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%)';
        });
      }
      root.classList.add('has-galaxy');
      // The screening keeps its full-screen blur on a held frame.
      if (!lowerMotion.matches && (!projectId || touring || flightLength)) schedule();
    }

    fit();
    camera.position.copy(overviewPosition);
    setDestination(root.dataset.project || null, root.dataset.caseMode || null, true);
    document.addEventListener('orbit:route', event => {
      const { id, mode, immediate } = event.detail;
      setDestination(id || null, mode || null, immediate);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(request);
        request = 0;
        lastFrame = 0;
      } else {
        schedule();
      }
    });
    window.addEventListener('resize', fit, { passive: true });
    window.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse') pointer.set((event.clientX / innerWidth - .5) * 2, (event.clientY / innerHeight - .5) * 2);
    }, { passive: true });
    planetLinks.forEach((link, index) => {
      link.addEventListener('pointerenter', () => { hoveredIndex = index; });
      link.addEventListener('pointerleave', () => { hoveredIndex = -1; });
      link.addEventListener('focus', () => { hoveredIndex = index; });
      link.addEventListener('blur', () => { hoveredIndex = -1; });
    });
    lowerMotion.addEventListener('change', () => setDestination(projectId, caseMode, true));
    canvas.addEventListener('webglcontextlost', () => {
      lost = true;
      root.classList.remove('has-galaxy');
      for (const link of planetLinks) {
        link.hidden = false;
        link.style.removeProperty('transform');
      }
      drawFallback();
    });
  }

  const library = document.createElement('script');
  library.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  library.async = true;
  library.crossOrigin = 'anonymous';
  library.onload = () => {
    try {
      startGalaxy(window.THREE);
    } catch {
      // The separate HTML gallery and 2D overview remain usable without WebGL.
    }
  };
  document.head.append(library);
})();
