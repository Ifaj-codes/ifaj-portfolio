import * as THREE from "three";
import type { AnimeCharacter, InteractiveHotspot } from "./buildRamenScene";
import type { SkyTrackers } from "./skyLayer";

export interface DinerRig {
  who: AnimeCharacter;
  root: THREE.Group;
  head: THREE.Group;
  arm: THREE.Group;
  faceCanvas: HTMLCanvasElement;
  faceCtx: CanvasRenderingContext2D | null;
  faceTex: THREE.CanvasTexture;
  haloRing: THREE.Mesh;
}

export interface DinerLayerHandle {
  update: (elapsed: number, talkingSpeaker: AnimeCharacter | null) => void;
}

function drawRealisticFace(
  ctx: CanvasRenderingContext2D,
  who: AnimeCharacter,
  blink: boolean,
  talking: boolean,
  elapsed: number,
) {
  ctx.fillStyle = who === "jarvis" ? "#f4cbb3" : "#f7d4c0";
  ctx.fillRect(0, 0, 512, 512);

  // Soft cheek contour & under-brow ambient occlusion
  const browShade = ctx.createLinearGradient(0, 0, 0, 175);
  browShade.addColorStop(0, "rgba(155, 92, 68, 0.34)");
  browShade.addColorStop(1, "rgba(155, 92, 68, 0)");
  ctx.fillStyle = browShade;
  ctx.fillRect(0, 0, 512, 175);

  const jawShade = ctx.createRadialGradient(256, 360, 45, 256, 330, 220);
  jawShade.addColorStop(0, "rgba(255, 232, 218, 0.16)");
  jawShade.addColorStop(1, "rgba(145, 86, 65, 0.22)");
  ctx.fillStyle = jawShade;
  ctx.fillRect(0, 200, 512, 312);

  // Subtle cheekbone warmth
  [124, 388].forEach((cx) => {
    const blush = ctx.createRadialGradient(cx, 294, 4, cx, 294, 48);
    blush.addColorStop(0, who === "jarvis" ? "rgba(217, 119, 108, 0.16)" : "rgba(225, 105, 128, 0.25)");
    blush.addColorStop(1, "rgba(225, 105, 128, 0)");
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx, 294, 48, 0, Math.PI * 2);
    ctx.fill();
  });

  // Natural eyebrows with tapered inner tip
  ctx.strokeStyle = who === "jarvis" ? "#1e1b18" : "#3a2229";
  ctx.lineWidth = who === "jarvis" ? 6.5 : 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(126, 194);
  ctx.quadraticCurveTo(164, 180, 202, 190);
  ctx.moveTo(310, 190);
  ctx.quadraticCurveTo(348, 180, 386, 194);
  ctx.stroke();

  // Proportional almond eyes (more lifelike than oversized round discs)
  const irisOuter = who === "jarvis" ? "#1e3a5f" : "#6b2149";
  const irisInner = who === "jarvis" ? "#3b82f6" : "#db2777";

  [164, 348].forEach((ex, sideIdx) => {
    if (blink) {
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(ex - 32, 236);
      ctx.quadraticCurveTo(ex, 250, ex + 32, 236);
      ctx.stroke();
      return;
    }

    // Double eyelid crease
    ctx.strokeStyle = "rgba(130, 75, 58, 0.45)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ex, 235, 36, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    // Almond sclera
    ctx.fillStyle = "#fcfaf8";
    ctx.beginPath();
    ctx.ellipse(ex, 236, 34, 24, sideIdx === 0 ? -0.05 : 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Detailed layered iris + pupil
    const irisGrad = ctx.createRadialGradient(ex, 238, 4, ex, 236, 21);
    irisGrad.addColorStop(0, irisInner);
    irisGrad.addColorStop(0.75, irisOuter);
    irisGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ex, 237, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#090b10";
    ctx.beginPath();
    ctx.arc(ex, 237, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Crisp corneal glint
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.arc(ex - 7, 229, 4.5, 0, Math.PI * 2);
    ctx.arc(ex + 6, 242, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Upper lash contour
    ctx.strokeStyle = "#171412";
    ctx.lineWidth = who === "jarvis" ? 6 : 7.5;
    ctx.beginPath();
    ctx.moveTo(ex - 35, 236);
    ctx.quadraticCurveTo(ex, 206, ex + 35, 236);
    ctx.stroke();
  });

  // Soft nose bridge & tip shadow
  ctx.strokeStyle = "rgba(150, 88, 66, 0.48)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(256, 246);
  ctx.lineTo(253, 294);
  ctx.lineTo(260, 300);
  ctx.stroke();

  // Natural shaded lips synced with speech
  const openMouth = talking && Math.floor(elapsed * 9) % 2 === 0;
  if (openMouth) {
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath();
    ctx.ellipse(256, 354, 21, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(242, 342, 28, 5);
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.ellipse(256, 362, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = who === "jarvis" ? "#c27462" : "#cf636c";
    ctx.beginPath();
    ctx.moveTo(234, 352);
    ctx.quadraticCurveTo(256, 346, 278, 352);
    ctx.quadraticCurveTo(256, 366, 234, 352);
    ctx.fill();
    ctx.strokeStyle = "rgba(120, 48, 45, 0.65)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(234, 352);
    ctx.quadraticCurveTo(256, 357, 278, 352);
    ctx.stroke();
  }
}

export function buildRamenDiners(
  scene: THREE.Scene,
  hotspots: InteractiveHotspot[],
  trackers: SkyTrackers,
  warmWoodMat: THREE.Material,
  darkWoodMat: THREE.Material,
): DinerLayerHandle {
  const { trackGeo, trackMat, trackTex, makeCanvasTexture } = trackers;

  const diners: DinerRig[] = [];
  const steamWisps: { mesh: THREE.Mesh; baseY: number; baseX: number; phase: number }[] = [];

  const steamTex = trackTex(
    makeCanvasTexture(128, 128, (ctx) => {
      const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
      grad.addColorStop(0, "rgba(255, 248, 240, 0.44)");
      grad.addColorStop(0.5, "rgba(255, 248, 240, 0.14)");
      grad.addColorStop(1, "rgba(255, 248, 240, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }),
  );

  const noodleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf5b942, roughness: 0.42 }));
  const stickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6b078, roughness: 0.45 }));
  const pantsMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x181c28, roughness: 0.78 }));
  const shoeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 }));

  const createCurvedLock = (pts: [number, number, number][], radius: number, mat: THREE.Material) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 14, radius, 8, false)), mat);
  };

  const buildOneDiner = (who: AnimeCharacter, xPos: number) => {
    const root = new THREE.Group();
    root.position.set(xPos, 0, -0.44);
    root.rotation.y = who === "jarvis" ? 0.12 : -0.14;

    // 4-legged carved wooden bar stool
    const seat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.21, 0.19, 0.055, 20)), warmWoodMat);
    seat.position.y = 0.55;
    seat.castShadow = true;
    root.add(seat);

    [
      [-0.12, -0.12],
      [0.12, -0.12],
      [-0.12, 0.12],
      [0.12, 0.12],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.016, 0.55, 8)), darkWoodMat);
      leg.position.set(lx, 0.275, lz);
      leg.rotation.z = lx * 0.24;
      leg.rotation.x = -lz * 0.24;
      root.add(leg);
    });

    const haloRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.25, 0.29, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: who === "jarvis" ? 0x38bdf8 : 0xf472b6,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.22,
        }),
      ),
    );
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.y = 0.018;
    root.add(haloRing);

    // Seated hips, thighs, bent knees, shins and sneakers
    const hipBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.29, 0.1, 0.2)), pantsMat);
    hipBase.position.set(0, 0.62, 0.01);
    root.add(hipBase);

    const outfitMat = trackMat(
      new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0x1e3a8a : 0x9f1239, roughness: 0.72 }),
    );
    const accentMat = trackMat(
      new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0x38bdf8 : 0xfda4af, roughness: 0.55 }),
    );
    const skirtMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.76 }));

    if (who === "friday") {
      const skirt = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.145, 0.22, 0.18, 18)), skirtMat);
      skirt.position.set(0, 0.64, 0.05);
      root.add(skirt);
    }

    [-0.085, 0.085].forEach((lx) => {
      const thigh = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.052, 0.22, 6, 10)), pantsMat);
      thigh.rotation.x = Math.PI / 2 - 0.08;
      thigh.position.set(lx, 0.61, 0.15);
      root.add(thigh);

      const shin = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.042, 0.26, 6, 10)), pantsMat);
      shin.position.set(lx, 0.4, 0.28);
      root.add(shin);

      const shoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.06, 0.14)), shoeMat);
      shoe.position.set(lx, 0.23, 0.31);
      root.add(shoe);
    });

    // Natural tapered lathe torso profile (waist -> ribcage -> shoulder line)
    const torsoPts =
      who === "jarvis"
        ? [
            new THREE.Vector2(0.115, 0),
            new THREE.Vector2(0.125, 0.15),
            new THREE.Vector2(0.165, 0.34),
            new THREE.Vector2(0.155, 0.42),
            new THREE.Vector2(0.055, 0.46),
          ]
        : [
            new THREE.Vector2(0.105, 0),
            new THREE.Vector2(0.095, 0.14),
            new THREE.Vector2(0.135, 0.32),
            new THREE.Vector2(0.13, 0.4),
            new THREE.Vector2(0.048, 0.44),
          ];
    const torso = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(torsoPts, 20)), outfitMat);
    torso.scale.set(1.08, 1, 0.72);
    torso.position.set(0, 0.65, 0);
    torso.castShadow = true;
    root.add(torso);

    // Jacket collar / knit turtleneck fold
    const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.082, 0.022, 10, 18)), accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.1, 0.01);
    root.add(collar);

    const skinColor = who === "jarvis" ? 0xf4cbb3 : 0xf7d4c0;
    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.56 }));

    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.046, 0.052, 0.12, 12)), skinMat);
    neck.position.set(0, 1.14, 0.01);
    root.add(neck);

    // Sculpted oval human-proportioned head with curved facial shell
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.32, 0.02);
    root.add(headGroup);

    const headBase = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.185, 24, 20)), skinMat);
    headBase.scale.set(0.86, 1.05, 0.94);
    headBase.castShadow = true;
    headGroup.add(headBase);

    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 10, 10)), skinMat);
      ear.scale.set(0.45, 1, 0.65);
      ear.position.set(side * 0.16, -0.01, -0.01);
      headGroup.add(ear);
    });

    const faceCanvas = document.createElement("canvas");
    faceCanvas.width = 512;
    faceCanvas.height = 512;
    const faceCtx = faceCanvas.getContext("2d");
    if (faceCtx) drawRealisticFace(faceCtx, who, false, false, 0);
    const faceTex = trackTex(new THREE.CanvasTexture(faceCanvas));
    faceTex.colorSpace = THREE.SRGBColorSpace;

    const faceShell = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.187, 28, 22, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.18, Math.PI * 0.66)),
      trackMat(new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.5 })),
    );
    faceShell.scale.set(0.86, 1.05, 0.94);
    headGroup.add(faceShell);

    // Sculpted layered hair using curved tube strands (no geometric cones)
    const hairMat = trackMat(
      new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0x161922 : 0x3b1f2b, roughness: 0.58 }),
    );
    const hairCrown = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.198, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      hairMat,
    );
    hairCrown.scale.set(0.9, 1.06, 0.98);
    hairCrown.position.y = 0.015;
    headGroup.add(hairCrown);

    const hairBack = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.2, 22, 16, Math.PI * 0.9, Math.PI * 1.2, 0.08, Math.PI * 0.78)),
      hairMat,
    );
    hairBack.scale.set(0.9, 1.06, 0.98);
    headGroup.add(hairBack);

    if (who === "jarvis") {
      // Natural swept side-parted strands along temple and forehead
      const sweeps: [number, number, number][][] = [
        [
          [-0.03, 0.19, 0.06],
          [-0.08, 0.14, 0.15],
          [-0.14, 0.06, 0.14],
        ],
        [
          [0.02, 0.19, 0.07],
          [0.06, 0.14, 0.16],
          [0.12, 0.07, 0.14],
        ],
        [
          [-0.01, 0.2, 0.02],
          [-0.02, 0.16, 0.14],
          [0.03, 0.11, 0.17],
        ],
      ];
      sweeps.forEach((pts) => headGroup.add(createCurvedLock(pts, 0.026, hairMat)));
    } else {
      // Shoulder-length wavy side locks + temple strands + silk ribbon clip
      [-1, 1].forEach((side) => {
        const wave = createCurvedLock(
          [
            [side * 0.11, 0.16, 0.05],
            [side * 0.18, 0.04, 0.04],
            [side * 0.19, -0.14, 0.02],
            [side * 0.16, -0.27, 0.04],
          ],
          0.034,
          hairMat,
        );
        headGroup.add(wave);

        const cheekLock = createCurvedLock(
          [
            [side * 0.08, 0.15, 0.12],
            [side * 0.14, 0.06, 0.14],
            [side * 0.13, -0.04, 0.12],
          ],
          0.022,
          hairMat,
        );
        headGroup.add(cheekLock);
      });

      const ribbonClip = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.055, 0.028, 0.022)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.45 })),
      );
      ribbonClip.position.set(0.145, 0.12, 0.09);
      ribbonClip.rotation.z = -0.35;
      headGroup.add(ribbonClip);
    }

    // Left resting shoulder -> forearm -> hand near counter rim
    const leftArm = createCurvedLock(
      [
        [-0.17, 1.03, 0.01],
        [-0.22, 0.92, 0.12],
        [-0.17, 0.96, 0.25],
      ],
      0.038,
      outfitMat,
    );
    root.add(leftArm);
    const leftHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 10, 10)), skinMat);
    leftHand.position.set(-0.16, 0.97, 0.27);
    root.add(leftHand);

    // Right animated eating arm + fingers + tapered chopsticks + curved ramen noodles
    const armPivot = new THREE.Group();
    armPivot.position.set(0.17, 1.03, 0.02);

    const upperArm = createCurvedLock(
      [
        [0, 0, 0],
        [0.05, -0.11, 0.1],
        [0, -0.07, 0.24],
      ],
      0.038,
      outfitMat,
    );
    armPivot.add(upperArm);

    const rightHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 10, 10)), skinMat);
    rightHand.position.set(-0.01, -0.06, 0.27);
    armPivot.add(rightHand);

    [0.011, -0.011].forEach((offset, sIdx) => {
      const stick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0055, 0.0028, 0.28, 8)), stickMat);
      stick.position.set(-0.02 + offset, -0.04, 0.37);
      stick.rotation.set(Math.PI / 2.25, 0, sIdx === 0 ? 0.06 : -0.06);
      armPivot.add(stick);
    });

    // Wavy hanging ramen noodle bundle clasped in chopsticks
    [-0.008, 0.008].forEach((nx) => {
      const noodle = createCurvedLock(
        [
          [-0.02 + nx, -0.03, 0.45],
          [-0.02 + nx * 1.4, -0.1, 0.46],
          [-0.015 + nx, -0.16, 0.44],
        ],
        0.006,
        noodleMat,
      );
      armPivot.add(noodle);
    });
    root.add(armPivot);

    // Clean high nameplate tag above diner without overlapping the back monitor
    const pillTex = trackTex(
      makeCanvasTexture(320, 84, (ctx) => {
        ctx.fillStyle = "rgba(9, 12, 20, 0.86)";
        ctx.fillRect(0, 0, 320, 84);
        ctx.strokeStyle = who === "jarvis" ? "#38bdf8" : "#f472b6";
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, 312, 76);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 28px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(who.toUpperCase(), 160, 32);
        ctx.fillStyle = who === "jarvis" ? "#7dd3fc" : "#f9a8d4";
        ctx.font = "600 15px ui-monospace, monospace";
        ctx.fillText("CLICK TO TALK", 160, 62);
      }),
    );
    const pillMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.36, 0.095)),
      trackMat(new THREE.MeshBasicMaterial({ map: pillTex, transparent: true })),
    );
    pillMesh.position.set(0, 1.68, 0.04);
    root.add(pillMesh);

    // Lathe ceramic ramen bowl directly on counter in front of diner
    const bowlGroup = new THREE.Group();
    bowlGroup.position.set(xPos, 1.01, -0.02);
    const bowlLathePts = [
      new THREE.Vector2(0.06, 0),
      new THREE.Vector2(0.12, 0.025),
      new THREE.Vector2(0.175, 0.115),
      new THREE.Vector2(0.185, 0.135),
      new THREE.Vector2(0.172, 0.135),
      new THREE.Vector2(0.115, 0.04),
      new THREE.Vector2(0.0, 0.035),
    ];
    const bowlMesh = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry(bowlLathePts, 24)),
      trackMat(new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0x1e293b : 0x881337, roughness: 0.25 })),
    );
    bowlMesh.castShadow = true;
    bowlGroup.add(bowlMesh);

    const broth = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.155, 22)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xb45309, emissiveIntensity: 0.22, roughness: 0.18 })),
    );
    broth.rotation.x = -Math.PI / 2;
    broth.position.y = 0.118;
    bowlGroup.add(broth);

    const eggHalf = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.034, 10, 8)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })),
    );
    eggHalf.scale.set(1.1, 0.45, 0.85);
    eggHalf.position.set(-0.06, 0.122, 0.03);
    bowlGroup.add(eggHalf);

    const naruto = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.4 })),
    );
    naruto.position.set(0.06, 0.124, -0.02);
    bowlGroup.add(naruto);

    const nori = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.075, 0.065, 0.008)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })),
    );
    nori.position.set(0.04, 0.145, -0.11);
    nori.rotation.x = 0.35;
    bowlGroup.add(nori);
    scene.add(bowlGroup);

    for (let s = 0; s < 3; s++) {
      const wisp = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(0.15, 0.18)),
        trackMat(
          new THREE.MeshBasicMaterial({
            map: steamTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.42,
            side: THREE.DoubleSide,
          }),
        ),
      );
      wisp.position.set(xPos + (s - 1) * 0.04, 1.2 + s * 0.12, -0.01);
      scene.add(wisp);
      steamWisps.push({ mesh: wisp, baseY: 1.18, baseX: xPos, phase: s * 0.33 + (who === "friday" ? 0.5 : 0) });
    }

    scene.add(root);
    [headBase, faceShell, torso, pillMesh, bowlMesh].forEach((m) => {
      hotspots.push({
        mesh: m,
        station: "ramenChat",
        action: "chat",
        speaker: who,
        title: who === "jarvis" ? "Talk with Jarvis" : "Talk with Friday",
      });
    });

    diners.push({ who, root, head: headGroup, arm: armPivot, faceCanvas, faceCtx, faceTex, haloRing });
  };

  buildOneDiner("jarvis", -0.58);
  buildOneDiner("friday", 0.42);

  let lastFaceTick = -1;

  const update = (elapsed: number, talkingSpeaker: AnimeCharacter | null) => {
    for (const w of steamWisps) {
      const cyc = (elapsed * 0.36 + w.phase) % 1;
      w.mesh.position.y = w.baseY + cyc * 0.44;
      w.mesh.position.x = w.baseX + Math.sin(elapsed * 2 + w.phase * 6) * 0.03;
      const mat = w.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cyc * Math.PI) * 0.42;
    }

    const faceTick = Math.floor(elapsed * 9);
    const shouldRedrawFace = faceTick !== lastFaceTick;
    if (shouldRedrawFace) lastFaceTick = faceTick;

    diners.forEach((d, idx) => {
      const eatPhase = elapsed * 2.1 + idx * 1.8;
      const lift = (Math.sin(eatPhase) + 1) * 0.5;
      d.arm.rotation.x = -0.14 - lift * 0.44;
      d.head.rotation.x = 0.05 - lift * 0.09;
      d.head.rotation.y = Math.sin(elapsed * 0.8 + idx * 2.1) * 0.08;

      const isTalking = talkingSpeaker === d.who;
      d.root.position.y = isTalking ? Math.abs(Math.sin(elapsed * 7.5)) * 0.022 : 0;
      (d.haloRing.material as THREE.MeshBasicMaterial).opacity = isTalking ? 0.86 : 0.22;

      if (shouldRedrawFace && d.faceCtx) {
        const blink = Math.floor(elapsed * 1.15 + idx * 1.7) % 5 === 0 && (elapsed * 1.15 + idx * 1.7) % 1 < 0.13;
        drawRealisticFace(d.faceCtx, d.who, blink, isTalking, elapsed);
        d.faceTex.needsUpdate = true;
      }
    });
  };

  return { update };
}
