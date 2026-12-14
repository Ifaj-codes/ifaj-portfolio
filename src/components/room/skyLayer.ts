import * as THREE from "three";
import type { RoomTheme } from "./buildRamenScene";

export interface SkyTrackers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
  makeCanvasTexture: (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) => THREE.CanvasTexture;
}

export interface SkyLayerHandle {
  setTheme: (theme: RoomTheme) => void;
  update: (elapsed: number, delta: number) => void;
}

function createStarSprite(makeTex: SkyTrackers["makeCanvasTexture"]): THREE.CanvasTexture {
  return makeTex(64, 64, (ctx) => {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.25, "rgba(226, 240, 255, 0.85)");
    grad.addColorStop(0.6, "rgba(186, 220, 255, 0.2)");
    grad.addColorStop(1, "rgba(186, 220, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  });
}

function createSpiralGalaxyTex(
  makeTex: SkyTrackers["makeCanvasTexture"],
  coreColor: string,
  armColor: string,
  dustColor: string,
): THREE.CanvasTexture {
  return makeTex(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;

    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 236);
    halo.addColorStop(0, coreColor);
    halo.addColorStop(0.28, armColor);
    halo.addColorStop(0.68, dustColor);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 240, 0, Math.PI * 2);
    ctx.fill();

    // Dual logarithmic spiral arms with subtle star clusters
    for (let arm = 0; arm < 2; arm++) {
      const baseAngle = arm * Math.PI;
      for (let i = 0; i < 160; i++) {
        const t = i / 160;
        const angle = baseAngle + t * 4.8;
        const r = 14 + t * 205;
        const spread = (1 - t * 0.5) * 18;
        const sx = cx + Math.cos(angle) * r + Math.sin(i * 12.7) * spread;
        const sy = cy + Math.sin(angle) * r + Math.cos(i * 7.3) * spread;
        const alpha = (1 - t) * 0.35 + 0.06;
        ctx.fillStyle = i % 3 === 0 ? `rgba(255, 248, 225, ${alpha})` : armColor;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 + (1 - t) * 5.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 48);
    core.addColorStop(0, "rgba(255, 252, 240, 0.96)");
    core.addColorStop(0.5, coreColor);
    core.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fill();
  });
}

function createCloudTex(makeTex: SkyTrackers["makeCanvasTexture"]): THREE.CanvasTexture {
  return makeTex(256, 128, (ctx) => {
    ctx.clearRect(0, 0, 256, 128);
    const puffs = [
      [82, 74, 48],
      [126, 56, 56],
      [172, 72, 46],
      [110, 82, 44],
      [154, 80, 40],
    ];
    for (const [px, py, pr] of puffs) {
      const g = ctx.createRadialGradient(px, py, 6, px, py, pr);
      g.addColorStop(0, "rgba(255, 255, 255, 0.55)");
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function buildSkyLayer(scene: THREE.Scene, trackers: SkyTrackers): SkyLayerHandle {
  const { trackGeo, trackMat, trackTex, makeCanvasTexture } = trackers;

  const nightGroup = new THREE.Group();
  const dayGroup = new THREE.Group();
  scene.add(nightGroup);
  scene.add(dayGroup);

  // Night dome backdrop assets stay fog-free so distant stars and galaxies stay vivid
  const starTex = trackTex(createStarSprite(makeCanvasTexture));

  const buildStarLayer = (count: number, minSize: number, baseOpacity: number) => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xf8fafc),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0xfef3c7),
      new THREE.Color(0xfbcfe8),
    ];

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random dome distribution biased above horizon
      const u = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const v = ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1;
      const theta = u * Math.PI * 2;
      const phi = Math.acos(0.08 + v * 0.92);
      const r = 24 + (i % 9) * 1.6;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.max(1.8, r * Math.cos(phi));
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = trackGeo(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = trackMat(
      new THREE.PointsMaterial({
        size: minSize,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    const pts = new THREE.Points(geo, mat);
    nightGroup.add(pts);
    return { pts, mat, baseOpacity };
  };

  const primaryStars = buildStarLayer(1150, 0.34, 0.92);
  const brightStars = buildStarLayer(380, 0.56, 0.96);

  // Spiral & nebula galaxies positioned inside the overview skyline and full 360 dome
  const galaxySpecs = [
    {
      pos: [-9.8, 6.4, -21] as [number, number, number],
      scale: 7.4,
      tilt: [-0.35, 0.25, 0.42] as [number, number, number],
      core: "rgba(255, 214, 150, 0.88)",
      arm: "rgba(96, 165, 250, 0.46)",
      dust: "rgba(139, 92, 246, 0.16)",
      speed: 0.018,
    },
    {
      pos: [-18.2, 5.6, -13.5] as [number, number, number],
      scale: 8.2,
      tilt: [-0.48, 0.35, -0.25] as [number, number, number],
      core: "rgba(254, 202, 202, 0.85)",
      arm: "rgba(244, 114, 182, 0.4)",
      dust: "rgba(56, 189, 248, 0.14)",
      speed: -0.014,
    },
    {
      pos: [1.8, 8.2, -23] as [number, number, number],
      scale: 6.8,
      tilt: [-0.32, 0.12, -0.45] as [number, number, number],
      core: "rgba(186, 230, 253, 0.86)",
      arm: "rgba(56, 189, 248, 0.42)",
      dust: "rgba(99, 102, 241, 0.14)",
      speed: 0.022,
    },
    {
      pos: [-16, 15.5, 9] as [number, number, number],
      scale: 9.2,
      tilt: [0.55, 0.4, 0.2] as [number, number, number],
      core: "rgba(253, 230, 138, 0.8)",
      arm: "rgba(167, 139, 250, 0.36)",
      dust: "rgba(14, 165, 233, 0.12)",
      speed: 0.015,
    },
    {
      pos: [13.5, 11.2, -16] as [number, number, number],
      scale: 7.4,
      tilt: [-0.46, -0.4, 0.3] as [number, number, number],
      core: "rgba(255, 228, 196, 0.82)",
      arm: "rgba(251, 146, 60, 0.35)",
      dust: "rgba(192, 132, 252, 0.14)",
      speed: -0.02,
    },
  ];

  const galaxies: { mesh: THREE.Mesh; speed: number }[] = [];
  for (const g of galaxySpecs) {
    const tex = trackTex(createSpiralGalaxyTex(makeCanvasTexture, g.core, g.arm, g.dust));
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(g.scale, g.scale)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.86,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          fog: false,
        }),
      ),
    );
    mesh.position.set(...g.pos);
    mesh.rotation.set(...g.tilt);
    nightGroup.add(mesh);
    galaxies.push({ mesh, speed: g.speed });
  }

  // Faint Milky Way dust band arching behind the ramen shop
  const milkyTex = trackTex(
    createSpiralGalaxyTex(
      makeCanvasTexture,
      "rgba(147, 197, 253, 0.25)",
      "rgba(129, 140, 248, 0.18)",
      "rgba(56, 189, 248, 0.08)",
    ),
  );
  const milkyBand = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(46, 12)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: milkyTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false,
      }),
    ),
  );
  milkyBand.position.set(-10, 12.5, -24);
  milkyBand.rotation.set(-0.22, 0.32, 0.36);
  nightGroup.add(milkyBand);

  // Starlink Satellite Train gliding in a tight linear constellation across the upper night sky
  const starlinkGroup = new THREE.Group();
  const starlinkCount = 15;
  const starlinkNodes: THREE.Sprite[] = [];
  const satMat = trackMat(
    new THREE.SpriteMaterial({
      map: starTex,
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      fog: false,
    }),
  );
  for (let i = 0; i < starlinkCount; i++) {
    const node = new THREE.Sprite(satMat);
    const s = 0.28 + (i === 0 ? 0.08 : 0);
    node.scale.set(s, s, 1);
    starlinkGroup.add(node);
    starlinkNodes.push(node);
  }
  nightGroup.add(starlinkGroup);

  // =========================================================================
  // MORNING SKY + ANIMATED WINTER BIRD FLYING & PERCHING ON "IFAJ'S RAMEN"
  // =========================================================================
  dayGroup.visible = false;

  const sunTex = trackTex(createStarSprite(makeCanvasTexture));
  const morningSun = new THREE.Sprite(
    trackMat(new THREE.SpriteMaterial({ map: sunTex, color: 0xfff7ed, transparent: true, opacity: 0.92, fog: false })),
  );
  morningSun.scale.set(9.5, 9.5, 1);
  morningSun.position.set(-14, 11.5, -22);
  dayGroup.add(morningSun);

  const cloudTex = trackTex(createCloudTex(makeCanvasTexture));
  const clouds: { sprite: THREE.Sprite; baseX: number; speed: number }[] = [];
  [
    [-12, 8.2, -19, 8.5, 4.2, 0.16],
    [-2, 9.4, -21, 10.5, 4.8, 0.11],
    [8, 7.6, -18, 7.8, 3.8, 0.14],
  ].forEach(([cx, cy, cz, sx, sy, sp]) => {
    const spSprite = new THREE.Sprite(
      trackMat(new THREE.SpriteMaterial({ map: cloudTex, color: 0xffffff, transparent: true, opacity: 0.72, fog: false })),
    );
    spSprite.position.set(cx, cy, cz);
    spSprite.scale.set(sx, sy, 1);
    dayGroup.add(spSprite);
    clouds.push({ sprite: spSprite, baseX: cx, speed: sp });
  });

  // Sculpted Winter Robin / Chickadee Rig
  const bird = new THREE.Group();
  const slateMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 }));
  const breastMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.62 }));
  const bellyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68 }));
  const beakMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
  const eyeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x090b12, roughness: 0.15 }));

  const birdBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 16, 14)), slateMat);
  birdBody.scale.set(0.88, 0.88, 1.32);
  birdBody.castShadow = true;
  bird.add(birdBody);

  const breastPatch = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 14, 12)), breastMat);
  breastPatch.scale.set(0.92, 0.92, 1.05);
  breastPatch.position.set(0, -0.012, 0.042);
  bird.add(breastPatch);

  const bellyPatch = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), bellyMat);
  bellyPatch.position.set(0, -0.028, 0.005);
  bird.add(bellyPatch);

  const birdHeadGroup = new THREE.Group();
  birdHeadGroup.position.set(0, 0.072, 0.082);
  bird.add(birdHeadGroup);

  const birdHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 14, 12)), slateMat);
  birdHeadGroup.add(birdHead);

  const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.016, 0.045, 8)), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.004, 0.066);
  birdHeadGroup.add(beak);

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.011, 8, 8)), eyeMat);
    eye.position.set(side * 0.036, 0.012, 0.042);
    birdHeadGroup.add(eye);
  });

  const tailFan = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.012, 0.14)), slateMat);
  tailFan.position.set(0, 0.015, -0.14);
  tailFan.rotation.x = 0.25;
  bird.add(tailFan);

  const leftWing = new THREE.Group();
  leftWing.position.set(-0.068, 0.02, 0.01);
  const leftWingMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.014, 0.095)), slateMat);
  leftWingMesh.position.x = -0.085;
  leftWing.add(leftWingMesh);
  bird.add(leftWing);

  const rightWing = new THREE.Group();
  rightWing.position.set(0.068, 0.02, 0.01);
  const rightWingMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.014, 0.095)), slateMat);
  rightWingMesh.position.x = 0.085;
  rightWing.add(rightWingMesh);
  bird.add(rightWing);

  [-0.024, 0.024].forEach((fx) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.004, 0.05, 6)), beakMat);
    leg.position.set(fx, -0.085, 0.01);
    bird.add(leg);
  });

  // Slightly scaled for clean silhouette against the marquee from overview
  bird.scale.setScalar(1.45);
  dayGroup.add(bird);

  // Perch coordinate matches top edge of IFAJ'S RAMEN marquee (-0.32, 3.81, -0.25)
  const perchPos = new THREE.Vector3(-0.18, 3.94, -0.25);

  const setTheme = (theme: RoomTheme) => {
    const isNight = theme === "night";
    nightGroup.visible = isNight;
    dayGroup.visible = !isNight;
  };

  const update = (elapsed: number, delta: number) => {
    if (nightGroup.visible) {
      primaryStars.pts.rotation.y += delta * 0.006;
      brightStars.pts.rotation.y += delta * 0.009;
      primaryStars.mat.opacity = primaryStars.baseOpacity + Math.sin(elapsed * 1.4) * 0.08;
      brightStars.mat.opacity = brightStars.baseOpacity + Math.cos(elapsed * 1.9) * 0.1;

      for (const g of galaxies) {
        g.mesh.rotation.z += delta * g.speed;
      }

      // Continuous diagonal orbital sweep for Starlink satellite train
      const trainCycle = (elapsed * 0.055) % 1;
      for (let i = 0; i < starlinkCount; i++) {
        const t = trainCycle - i * 0.018;
        const wrapT = ((t % 1) + 1) % 1;
        const sx = THREE.MathUtils.lerp(-24, 15, wrapT);
        const sy = 8.4 + Math.sin(wrapT * Math.PI) * 3.8 + wrapT * 1.8;
        const sz = THREE.MathUtils.lerp(-18, -22, wrapT);
        starlinkNodes[i].position.set(sx, sy, sz);
      }
      return;
    }

    // Drift morning winter clouds
    for (const c of clouds) {
      c.sprite.position.x = c.baseX + Math.sin(elapsed * c.speed) * 2.2;
    }

    // 14-second loop: flies in swooping arc -> lands on "IFAJ'S RAMEN" -> perches & looks around -> lifts off
    const cycle = elapsed % 14;
    if (cycle < 5.5) {
      // Sweeping flight arc around street and rooftop
      const t = cycle / 5.5;
      const angle = t * Math.PI * 1.75;
      const fx = perchPos.x + Math.sin(angle) * 2.45;
      const fy = perchPos.y + 0.85 + Math.sin(t * Math.PI) * 1.05;
      const fz = perchPos.z + Math.cos(angle) * 1.85;
      bird.position.set(fx, fy, fz);

      const dx = Math.cos(angle) * 2.45;
      const dz = -Math.sin(angle) * 1.85;
      bird.rotation.set(0.12, Math.atan2(dx, dz), Math.sin(angle) * 0.28);

      const flap = Math.sin(elapsed * 22) * 0.85;
      leftWing.rotation.set(0, 0, flap);
      rightWing.rotation.set(0, 0, -flap);
      birdHeadGroup.rotation.y = 0;
    } else if (cycle < 7.0) {
      // Smooth glide deceleration down onto marquee top
      const t = (cycle - 5.5) / 1.5;
      const ease = 1 - Math.pow(1 - t, 3);
      const startFlight = new THREE.Vector3(
        perchPos.x + Math.sin(Math.PI * 1.75) * 2.45,
        perchPos.y + 0.85,
        perchPos.z + Math.cos(Math.PI * 1.75) * 1.85,
      );
      bird.position.lerpVectors(startFlight, perchPos, ease);
      bird.rotation.set(0.12 * (1 - ease), THREE.MathUtils.lerp(Math.PI * 0.25, 0.35, ease), 0);
      const flap = Math.sin(elapsed * 24) * (1 - ease) * 0.7;
      leftWing.rotation.set(0, ease * 0.22, flap + ease * 1.36);
      rightWing.rotation.set(0, -ease * 0.22, -flap - ease * 1.36);
    } else if (cycle < 12.6) {
      // Seated on top of IFAJ'S RAMEN sign looking left and right
      const localT = cycle - 7.0;
      bird.position.copy(perchPos);
      bird.position.y += Math.abs(Math.sin(localT * 2.4)) * 0.01;
      bird.rotation.set(0, 0.35, 0);
      leftWing.rotation.set(0, 0.22, 1.36);
      rightWing.rotation.set(0, -0.22, -1.36);
      birdHeadGroup.rotation.y = Math.sin(localT * 2.2) * 0.45;
      tailFan.rotation.x = 0.25 + Math.sin(localT * 4.5) * 0.12;
    } else {
      // Takeoff hop back into morning air
      const t = (cycle - 12.6) / 1.4;
      const endTarget = new THREE.Vector3(perchPos.x, perchPos.y + 0.85, perchPos.z + 1.85);
      bird.position.lerpVectors(perchPos, endTarget, t * t);
      bird.rotation.set(-0.18, 0.1, 0);
      const flap = Math.sin(elapsed * 24) * 0.9;
      leftWing.rotation.set(0, 0, flap);
      rightWing.rotation.set(0, 0, -flap);
    }
  };

  return { setTheme, update };
}
