import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { buildSkyLayer } from "./skyLayer";
import { buildRamenDiners } from "./ramenDiners";

export type StationId = "overview" | "ramenChat" | "projects" | "about" | "credentials" | "contact";
export type RoomTheme = "night" | "day";
export type AnimeCharacter = "jarvis" | "friday";

export interface StationPreset {
  id: StationId;
  label: string;
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
}

export const STATION_PRESETS: Record<StationId, StationPreset> = {
  overview: {
    id: "overview",
    label: "Overview",
    cameraPos: [4.85, 3.05, 5.75],
    lookAt: [-0.08, 1.48, -0.15],
  },
  ramenChat: {
    id: "ramenChat",
    label: "Jarvis & Friday",
    cameraPos: [0.42, 1.56, 2.32],
    lookAt: [0.36, 1.24, -0.28],
  },
  projects: {
    id: "projects",
    label: "Projects",
    cameraPos: [2.95, 1.52, 2.45],
    lookAt: [2.42, 1.15, 0.08],
  },
  about: {
    id: "about",
    label: "About",
    cameraPos: [-1.55, 1.78, 1.62],
    lookAt: [-1.32, 1.65, -1.45],
  },
  credentials: {
    id: "credentials",
    label: "Certificates",
    cameraPos: [-0.4, 1.95, 1.45],
    lookAt: [-2.12, 1.72, -0.45],
  },
  contact: {
    id: "contact",
    label: "Contact & CV",
    cameraPos: [2.25, 1.62, 1.95],
    lookAt: [1.98, 1.18, -1.08],
  },
};

export interface InteractiveHotspot {
  mesh: THREE.Object3D;
  station: StationId;
  title: string;
  action: "os" | "chat";
  osTab?: "about" | "projects" | "stack" | "education" | "credentials" | "contact";
  speaker?: AnimeCharacter;
}

export interface RamenSceneHandle {
  scene: THREE.Scene;
  hotspots: InteractiveHotspot[];
  setTheme: (theme: RoomTheme) => void;
  setTalkingSpeaker: (speaker: AnimeCharacter | null) => void;
  update: (elapsed: number, delta: number) => void;
  dispose: () => void;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWoodTexture(baseHex: string, grainHex: string, planks = 6): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    const step = 512 / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * step;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.08)";
      ctx.fillRect(0, y, 512, step);
      ctx.strokeStyle = grainHex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y + step - 1);
      ctx.lineTo(512, y + step - 1);
      ctx.stroke();
      for (let g = 0; g < 14; g++) {
        ctx.strokeStyle = "rgba(42,20,8,0.16)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const gy = y + 6 + (g / 14) * (step - 10);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + ((g % 3) - 1) * 4, 340, gy - ((g % 2) - 0.5) * 4, 512, gy);
        ctx.stroke();
      }
    }
  });
}

function createWetAsphaltTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = "#12151f";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4800; i++) {
      const x = (i * 73) % 512;
      const y = (i * 197 + (i % 17) * 19) % 512;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.22)";
      ctx.fillRect(x, y, 2, 2);
    }
    const puddles = [
      [170, 220, 95],
      [350, 320, 110],
      [250, 140, 75],
    ];
    for (const [px, py, pr] of puddles) {
      const grad = ctx.createRadialGradient(px, py, 8, px, py, pr);
      grad.addColorStop(0, "rgba(10, 14, 24, 0.55)");
      grad.addColorStop(1, "rgba(10, 14, 24, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createMarqueeSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  return makeCanvasTexture(1024, 256, (ctx) => {
    ctx.fillStyle = "#0b0714";
    ctx.fillRect(0, 0, 1024, 256);

    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let x = 24; x < 1000; x += 28) ctx.fillRect(x, 12, 2, 232);

    ctx.strokeStyle = "#ff4d6d";
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 988, 220);

    ctx.shadowColor = "#fb7185";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "#fff1f2";
    ctx.font = "bold 88px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 512, 104);

    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#bae6fd";
    ctx.font = "600 32px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(subtitle, 512, 188);
  });
}

function createDirectionalSignTex(text: string, sub: string, borderHex: string, textHex: string): THREE.CanvasTexture {
  return makeCanvasTexture(512, 128, (ctx) => {
    ctx.fillStyle = "#090c14";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.shadowColor = borderHex;
    ctx.shadowBlur = 12;
    ctx.fillStyle = textHex;
    ctx.font = "bold 40px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 52);

    ctx.shadowBlur = 0;
    ctx.fillStyle = borderHex;
    ctx.font = "600 20px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(sub, 256, 95);
  });
}

function createNorenClothTex(glyph: string, label: string, bg: string, accent: string): THREE.CanvasTexture {
  return makeCanvasTexture(256, 320, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 320);
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    for (let y = 0; y < 320; y += 6) ctx.fillRect(0, y, 256, 2);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(0, 0, 256, 32);

    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 18, 228, 286);

    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#fef9c3";
    ctx.font = "bold 92px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, 128, 138);

    ctx.shadowBlur = 6;
    ctx.fillStyle = accent;
    ctx.font = "bold 32px ui-monospace, monospace";
    ctx.fillText(label, 128, 248);
  });
}

export function buildRamenScene(): RamenSceneHandle {
  const scene = new THREE.Scene();
  const nightFog = new THREE.FogExp2(0x020307, 0.046);
  const dayFog = new THREE.FogExp2(0xd8e4f0, 0.022);
  scene.fog = nightFog;

  const hotspots: InteractiveHotspot[] = [];
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const trackers = { trackGeo, trackMat, trackTex, makeCanvasTexture };
  const skyLayer = buildSkyLayer(scene, trackers);

  // Scene illumination
  const hemi = new THREE.HemisphereLight(0x94a3b8, 0x090b12, 0.35);
  scene.add(hemi);

  const moonKey = new THREE.DirectionalLight(0xcbd5e1, 0.72);
  moonKey.position.set(5.5, 8.5, 6.2);
  moonKey.castShadow = true;
  moonKey.shadow.mapSize.set(1024, 1024);
  moonKey.shadow.bias = -0.0005;
  scene.add(moonKey);

  const counterSpotLeft = new THREE.PointLight(0xff9e5e, 4.2, 5.5, 1.5);
  counterSpotLeft.position.set(-0.62, 2.02, 0.15);
  scene.add(counterSpotLeft);

  const counterSpotRight = new THREE.PointLight(0xff9e5e, 4.2, 5.5, 1.5);
  counterSpotRight.position.set(0.55, 2.02, 0.15);
  scene.add(counterSpotRight);

  const lampAmberLight = new THREE.PointLight(0xfb7185, 3.6, 6.8, 1.45);
  lampAmberLight.position.set(-2.45, 2.55, 1.85);
  scene.add(lampAmberLight);

  const cyberCyanLight = new THREE.PointLight(0x38bdf8, 3.4, 6.5, 1.5);
  cyberCyanLight.position.set(2.35, 1.35, 0.85);
  scene.add(cyberCyanLight);

  // Wet street mirror reflector beneath textured asphalt
  const reflector = new Reflector(trackGeo(new THREE.CircleGeometry(24, 64)), {
    clipBias: 0.003,
    textureWidth: 512,
    textureHeight: 512,
    color: 0x3b4252,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = 0.001;
  scene.add(reflector);

  const asphaltTex = trackTex(createWetAsphaltTexture());
  asphaltTex.wrapS = THREE.RepeatWrapping;
  asphaltTex.wrapT = THREE.RepeatWrapping;
  asphaltTex.repeat.set(9, 9);

  const wetStreetMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x161922,
      map: asphaltTex,
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
      transparent: true,
      opacity: 0.72,
    }),
  );
  const wetStreet = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(24, 64)), wetStreetMat);
  wetStreet.rotation.x = -Math.PI / 2;
  wetStreet.position.y = 0.004;
  wetStreet.receiveShadow = true;
  scene.add(wetStreet);

  const floorDecalTex = trackTex(
    makeCanvasTexture(512, 160, (ctx) => {
      ctx.clearRect(0, 0, 512, 160);
      ctx.strokeStyle = "rgba(226, 232, 240, 0.28)";
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, 480, 128);
      ctx.fillStyle = "rgba(226, 232, 240, 0.42)";
      ctx.font = "bold 34px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("SCROLL TO ZOOM · DRAG", 256, 82);
    }),
  );
  const floorDecal = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.6, 0.8)),
    trackMat(new THREE.MeshBasicMaterial({ map: floorDecalTex, transparent: true, depthWrite: false })),
  );
  floorDecal.rotation.x = -Math.PI / 2;
  floorDecal.rotation.z = -0.35;
  floorDecal.position.set(1.25, 0.012, 2.35);
  scene.add(floorDecal);

  // Architectural surfaces
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.42, metalness: 0.65 }));
  const brushedSteelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.32, metalness: 0.8 }));
  const warmWoodTex = trackTex(createWoodTexture("#8f5a34", "#4a2b16", 8));
  const darkWoodTex = trackTex(createWoodTexture("#3e2618", "#23140b", 6));
  const warmWoodMat = trackMat(new THREE.MeshStandardMaterial({ map: warmWoodTex, roughness: 0.58 }));
  const darkWoodMat = trackMat(new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.72 }));
  const masonryMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1a1c26, roughness: 0.88 }));
  const brickAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262938, roughness: 0.84 }));

  const shopGroup = new THREE.Group();
  scene.add(shopGroup);

  const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.55, 0.14, 2.85)), darkMetalMat);
  curb.position.set(-0.08, 0.07, -0.58);
  curb.receiveShadow = true;
  shopGroup.add(curb);

  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 2.95, 0.2)), masonryMat);
  backWall.position.set(-0.08, 1.54, -1.78);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  shopGroup.add(backWall);

  const leftWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 2.95, 2.65)), masonryMat);
  leftWall.position.set(-2.12, 1.54, -0.55);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  shopGroup.add(leftWall);

  const brickGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.09, 0.24));
  for (let row = 0; row < 8; row++) {
    const b1 = new THREE.Mesh(brickGeo, brickAccentMat);
    b1.position.set(-2.22, 0.42 + row * 0.32, -1.45 + (row % 2) * 0.28);
    shopGroup.add(b1);

    const b2 = new THREE.Mesh(brickGeo, brickAccentMat);
    b2.position.set(1.98, 0.45 + row * 0.31, -1.78);
    b2.rotation.y = Math.PI / 2;
    shopGroup.add(b2);
  }

  [
    [-2.04, 0.65],
    [1.88, 0.65],
    [1.88, -1.72],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 2.86, 0.15)), darkWoodMat);
    post.position.set(px, 1.5, pz);
    post.castShadow = true;
    shopGroup.add(post);
  });

  const roofSlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.52, 0.16, 2.75)), darkMetalMat);
  roofSlab.position.set(-0.08, 3.0, -0.62);
  roofSlab.castShadow = true;
  shopGroup.add(roofSlab);

  const awningGroup = new THREE.Group();
  awningGroup.position.set(-0.08, 2.76, 0.72);
  awningGroup.rotation.x = 0.28;
  const awningBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.56, 0.05, 0.88)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.45, metalness: 0.35 })),
  );
  awningGroup.add(awningBase);
  for (let r = -10; r <= 10; r++) {
    const rib = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.4, metalness: 0.45 })),
    );
    rib.rotation.x = Math.PI / 2;
    rib.position.set(r * 0.21, 0.025, 0);
    awningGroup.add(rib);
  }
  shopGroup.add(awningGroup);

  const acBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.55, 0.42, 0.26)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5, metalness: 0.3 })),
  );
  acBox.position.set(-2.36, 2.05, -0.85);
  acBox.castShadow = true;
  shopGroup.add(acBox);

  const acGrille = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16)), darkMetalMat);
  acGrille.rotation.z = Math.PI / 2;
  acGrille.position.set(-2.64, 2.05, -0.85);
  shopGroup.add(acGrille);

  const acFan = new THREE.Group();
  acFan.position.set(-2.66, 2.05, -0.85);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.015, 0.14, 0.045)), brushedSteelMat);
    blade.rotation.x = (b * Math.PI * 2) / 3;
    acFan.add(blade);
  }
  shopGroup.add(acFan);

  const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 2.85, 10)), brushedSteelMat);
  pipe.position.set(-2.22, 1.48, 0.42);
  shopGroup.add(pipe);

  // Rooftop marquee ("IFAJ'S RAMEN"), neon bowl, solar panel & utility vent
  const marqueeTex = trackTex(createMarqueeSignTexture("IFAJ'S RAMEN", "BAIUST CSE · FULL-STACK DEV STUDIO"));
  const marqueeMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.65, 0.66, 0.12)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: marqueeTex,
        emissiveMap: marqueeTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 1.45,
        roughness: 0.25,
      }),
    ),
  );
  marqueeMesh.position.set(-0.32, 3.48, -0.25);
  shopGroup.add(marqueeMesh);

  [-1.25, 0.6].forEach((sx) => {
    const strut = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8)), brushedSteelMat);
    strut.position.set(sx, 3.22, -0.34);
    shopGroup.add(strut);
  });

  const roofBowlGroup = new THREE.Group();
  roofBowlGroup.position.set(1.42, 3.46, -0.18);
  const neonPinkTubeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 2.2, roughness: 0.2 }),
  );
  const neonCyanTubeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 2.1, roughness: 0.2 }),
  );
  const neonBowlArc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.024, 10, 24, Math.PI)), neonPinkTubeMat);
  neonBowlArc.rotation.z = Math.PI;
  roofBowlGroup.add(neonBowlArc);

  const neonRim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 8)), neonPinkTubeMat);
  neonRim.rotation.z = Math.PI / 2;
  roofBowlGroup.add(neonRim);

  [0.14, 0.22].forEach((cy, idx) => {
    const chopstick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.01, 0.68, 8)), neonCyanTubeMat);
    chopstick.position.set(0.08, cy, 0);
    chopstick.rotation.z = 1.38 + idx * 0.14;
    roofBowlGroup.add(chopstick);
  });
  shopGroup.add(roofBowlGroup);

  const solarFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.15, 0.05, 0.72)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.75 })),
  );
  solarFrame.position.set(-1.15, 3.16, -1.25);
  solarFrame.rotation.x = 0.26;
  shopGroup.add(solarFrame);

  const exhaustBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.42, 0.54)), brushedSteelMat);
  exhaustBox.position.set(0.95, 3.28, -1.25);
  shopGroup.add(exhaustBox);

  const roofMast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.75, 8)), brushedSteelMat);
  roofMast.position.set(-2.02, 3.4, 0.48);
  shopGroup.add(roofMast);

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.02, 3.7, 0.48),
    new THREE.Vector3(-2.22, 3.05, 1.15),
    new THREE.Vector3(-2.45, 2.86, 1.85),
  ]);
  scene.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cableCurve, 18, 0.012, 6, false)), darkMetalMat));

  // Noren curtains, lanterns & pendant lights
  const norenBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 3.7, 10)), brushedSteelMat);
  norenBar.rotation.z = Math.PI / 2;
  norenBar.position.set(-0.08, 2.58, 0.65);
  shopGroup.add(norenBar);

  const norenSpecs = [
    { g: "創", l: "IFAJ", bg: "#1e1b4b", ac: "#38bdf8" },
    { g: "技", l: "CODE", bg: "#31102f", ac: "#f472b6" },
    { g: "麺", l: "RAMEN", bg: "#451a03", ac: "#fb923c" },
    { g: "開", l: "BUILD", bg: "#064e3b", ac: "#34d399" },
  ];
  const norens: THREE.Mesh[] = [];
  norenSpecs.forEach((n, idx) => {
    const tex = trackTex(createNorenClothTex(n.g, n.l, n.bg, n.ac));
    const cloth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.74, 0.48, 0.014)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.45, roughness: 0.85 })),
    );
    cloth.position.set(-1.32 + idx * 0.82, 2.34, 0.65);
    shopGroup.add(cloth);
    norens.push(cloth);
  });

  const bulbGlowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: 0xfb923c, emissiveIntensity: 2.3 }),
  );
  [-0.62, 0.55].forEach((lx) => {
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.88, 6)), darkMetalMat);
    cord.position.set(lx, 2.52, 0.15);
    shopGroup.add(cord);

    const shade = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.15, 18, 1, true)), darkMetalMat);
    shade.position.set(lx, 2.08, 0.15);
    shopGroup.add(shade);

    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.045, 12, 10)), bulbGlowMat);
    bulb.position.set(lx, 2.02, 0.15);
    shopGroup.add(bulb);
  });

  const lanterns: THREE.Group[] = [];
  const lanternBodyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.55, roughness: 0.4 }),
  );
  [-1.92, 1.76].forEach((lx) => {
    const lGroup = new THREE.Group();
    lGroup.position.set(lx, 2.48, 0.78);
    const capTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.085, 0.035, 14)), darkWoodMat);
    capTop.position.y = -0.06;
    lGroup.add(capTop);
    const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 16)), lanternBodyMat);
    body.position.y = -0.22;
    lGroup.add(body);
    const capBot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.07, 0.035, 14)), darkWoodMat);
    capBot.position.y = -0.38;
    lGroup.add(capBot);
    shopGroup.add(lGroup);
    lanterns.push(lGroup);
  });

  // Main wooden counter & bar condiments
  const counterTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.45, 0.09, 0.88)), warmWoodMat);
  counterTop.position.set(-0.08, 0.96, 0.16);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  shopGroup.add(counterTop);

  const counterBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.32, 0.82, 0.68)), darkWoodMat);
  counterBody.position.set(-0.08, 0.52, 0.14);
  counterBody.castShadow = true;
  shopGroup.add(counterBody);

  const footrail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 3.15, 10)), brushedSteelMat);
  footrail.rotation.z = Math.PI / 2;
  footrail.position.set(-0.08, 0.22, 0.58);
  shopGroup.add(footrail);

  const sakeBottle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.026, 0.042, 0.2, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.22, metalness: 0.1 })),
  );
  sakeBottle.position.set(-0.06, 1.1, -0.08);
  shopGroup.add(sakeBottle);

  const chopJar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.038, 0.14, 12)), darkWoodMat);
  chopJar.position.set(1.06, 1.07, -0.02);
  shopGroup.add(chopJar);

  // Back wall monitor positioned cleanly left of Jarvis so nameplates do not overlap
  const monTex = trackTex(
    makeCanvasTexture(640, 380, (ctx) => {
      ctx.fillStyle = "#080d1a";
      ctx.fillRect(0, 0, 640, 380);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, 620, 360);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 52px system-ui, sans-serif";
      ctx.fillText("Hi, I'm Ifaj.", 42, 104);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "600 26px ui-monospace, monospace";
      ctx.fillText("BAIUST CSE · Level 3 Term 2", 42, 158);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "24px system-ui, sans-serif";
      ctx.fillText("Full-Stack Engineer · Next.js & Postgres", 42, 232);
      ctx.fillStyle = "#fb923c";
      ctx.font = "bold 22px ui-monospace, monospace";
      ctx.fillText("[ CLICK SCREEN -> ABOUT ME ]", 42, 304);
    }),
  );
  const monFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.96, 0.58, 0.09)), darkMetalMat);
  monFrame.position.set(-1.46, 2.04, -1.58);
  shopGroup.add(monFrame);
  const sideMonitor = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.88, 0.5)),
    trackMat(new THREE.MeshStandardMaterial({ map: monTex, emissiveMap: monTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.72 })),
  );
  sideMonitor.position.set(-1.46, 2.04, -1.53);
  shopGroup.add(sideMonitor);
  hotspots.push({ mesh: sideMonitor, station: "about", action: "os", osTab: "about", title: "About & Education" });

  const texLoader = new THREE.TextureLoader();
  ["/certs/cumilla-trail-ultra-10k.jpg", "/certs/cumilla-15k-run.jpg"].forEach((p, idx) => {
    const tex = trackTex(texLoader.load(p));
    tex.colorSpace = THREE.SRGBColorSpace;
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.66, 0.94)), darkWoodMat);
    frame.position.set(-1.99, 1.82, -1.02 + idx * 1.12);
    shopGroup.add(frame);

    const plaque = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.84, 0.56)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })),
    );
    plaque.rotation.y = Math.PI / 2;
    plaque.position.set(-1.96, 1.82, -1.02 + idx * 1.12);
    shopGroup.add(plaque);
    hotspots.push({
      mesh: plaque,
      station: "credentials",
      action: "os",
      osTab: "credentials",
      title: "View Marathon & BAIUST Certificates",
    });
  });

  // Realistic articulated diners seated at counter
  const dinerLayer = buildRamenDiners(scene, hotspots, trackers, warmWoodMat, darkWoodMat);

  // Left utility lamppost with frosted globes & interactive street plaques
  const postGroup = new THREE.Group();
  postGroup.position.set(-2.45, 0, 1.85);

  const pedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.22, 0.24, 12)), darkMetalMat);
  pedestal.position.y = 0.12;
  postGroup.add(pedestal);

  const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.068, 2.75, 16)), darkMetalMat);
  pole.position.y = 1.48;
  pole.castShadow = true;
  postGroup.add(pole);

  const crossArm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.86, 10)), darkMetalMat);
  crossArm.rotation.z = Math.PI / 2;
  crossArm.position.y = 2.66;
  postGroup.add(crossArm);

  const globeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: 0xfdba74, emissiveIntensity: 1.9, roughness: 0.2 }),
  );
  [-0.42, 0.42].forEach((gx) => {
    const globe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 20, 16)), globeMat);
    globe.position.set(gx, 2.82, 0);
    postGroup.add(globe);
  });

  const signDefs: {
    label: string;
    sub: string;
    border: string;
    y: number;
    rotY: number;
    station: StationId;
    action: "os" | "chat";
    osTab?: InteractiveHotspot["osTab"];
    speaker?: AnimeCharacter;
  }[] = [
    { label: "PROJECTS →", sub: "ZENSPACE · FIXMATE", border: "#38bdf8", y: 2.24, rotY: 0.34, station: "projects", action: "os", osTab: "projects" },
    { label: "JARVIS & FRIDAY", sub: "TALK AT COUNTER", border: "#f472b6", y: 1.88, rotY: 0.56, station: "ramenChat", action: "chat", speaker: "jarvis" },
    { label: "ABOUT ME", sub: "BAIUST CSE · STACK", border: "#34d399", y: 1.52, rotY: 0.24, station: "about", action: "os", osTab: "about" },
    { label: "CREDENTIALS", sub: "MARATHON · IUPC", border: "#fb923c", y: 1.16, rotY: 0.44, station: "credentials", action: "os", osTab: "credentials" },
  ];

  for (const s of signDefs) {
    const tex = trackTex(createDirectionalSignTex(s.label, s.sub, s.border, "#f8fafc"));
    const plaque = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.96, 0.24, 0.04)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.95 })),
    );
    plaque.position.set(0.38, s.y, 0);
    plaque.rotation.y = s.rotY;
    plaque.castShadow = true;
    postGroup.add(plaque);
    hotspots.push({
      mesh: plaque,
      station: s.station,
      action: s.action,
      osTab: s.osTab,
      speaker: s.speaker,
      title: `Open ${s.label.replace(" →", "")}`,
    });
  }
  scene.add(postGroup);

  // Glass-chamber Projects vending machine
  const vendGroup = new THREE.Group();
  vendGroup.position.set(2.42, 0.1, 0.08);
  vendGroup.rotation.y = -0.46;

  const vendCabinet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.96, 1.98, 0.58)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.55 })),
  );
  vendCabinet.position.y = 0.99;
  vendCabinet.castShadow = true;
  vendGroup.add(vendCabinet);

  const chamberTex = trackTex(createDirectionalSignTex("PROJECTS", "SELECT TO INSPECT", "#38bdf8", "#e0f2fe"));
  const vendMarquee = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.84, 0.22)),
    trackMat(new THREE.MeshStandardMaterial({ map: chamberTex, emissiveMap: chamberTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 1.3 })),
  );
  vendMarquee.position.set(0, 1.82, 0.295);
  vendGroup.add(vendMarquee);

  const backLightPanel = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.76, 1.12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0c1a30, emissive: 0x0ea5e9, emissiveIntensity: 0.28 })),
  );
  backLightPanel.position.set(0, 1.12, 0.282);
  vendGroup.add(backLightPanel);

  const glassPane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.78, 1.14)),
    trackMat(new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.16, roughness: 0.08, clearcoat: 1.0 })),
  );
  glassPane.position.set(0, 1.12, 0.305);
  vendGroup.add(glassPane);

  const canColors = [
    { name: "ZenSpace", hex: 0x22c55e },
    { name: "FixMate", hex: 0x38bdf8 },
    { name: "Dev Stack", hex: 0xf97316 },
    { name: "Fit-Log", hex: 0xc084fc },
  ];
  canColors.forEach((item, rIdx) => {
    const shelfY = 1.48 - rIdx * 0.25;
    const shelfBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.018, 0.06)), brushedSteelMat);
    shelfBar.position.set(0, shelfY - 0.065, 0.285);
    vendGroup.add(shelfBar);

    const canMat = trackMat(
      new THREE.MeshStandardMaterial({ color: item.hex, emissive: item.hex, emissiveIntensity: 0.85, roughness: 0.25, metalness: 0.45 }),
    );
    for (let c = 0; c < 4; c++) {
      const can = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.11, 12)), canMat);
      can.position.set(-0.24 + c * 0.16, shelfY, 0.26);
      vendGroup.add(can);
    }

    const rowHit = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.76, 0.22, 0.06)),
      trackMat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })),
    );
    rowHit.position.set(0, shelfY, 0.31);
    vendGroup.add(rowHit);
    hotspots.push({ mesh: rowHit, station: "projects", action: "os", osTab: "projects", title: `Inspect ${item.name}` });
  });

  const hoverPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.04, 0.54)), neonCyanTubeMat);
  hoverPad.position.set(0, -0.02, 0);
  vendGroup.add(hoverPad);
  scene.add(vendGroup);

  // Retro arcade contact kiosk + street chalkboard
  const arcadeGroup = new THREE.Group();
  arcadeGroup.position.set(1.98, 0, -1.08);
  arcadeGroup.rotation.y = -0.35;

  const arcBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 1.72, 0.56)), darkMetalMat);
  arcBody.position.y = 0.86;
  arcBody.castShadow = true;
  arcadeGroup.add(arcBody);

  const arcTex = trackTex(createDirectionalSignTex("CONTACT", "CV · GITHUB · EMAIL", "#fb923c", "#ffffff"));
  const arcScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.54, 0.36)),
    trackMat(new THREE.MeshStandardMaterial({ map: arcTex, emissiveMap: arcTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 1.25 })),
  );
  arcScreen.position.set(0, 1.22, 0.285);
  arcScreen.rotation.x = -0.18;
  arcadeGroup.add(arcScreen);

  const joyStick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8)), brushedSteelMat);
  joyStick.position.set(-0.14, 0.96, 0.32);
  arcadeGroup.add(joyStick);
  const joyBall = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 10, 10)), neonPinkTubeMat);
  joyBall.position.set(-0.14, 1.01, 0.32);
  arcadeGroup.add(joyBall);
  scene.add(arcadeGroup);
  hotspots.push({ mesh: arcScreen, station: "contact", action: "os", osTab: "contact", title: "Contact & Printable CV" });

  const chalkGroup = new THREE.Group();
  chalkGroup.position.set(1.62, 0, 1.56);
  chalkGroup.rotation.y = -0.45;
  const chalkTex = trackTex(
    makeCanvasTexture(300, 400, (ctx) => {
      ctx.fillStyle = "#161d1b";
      ctx.fillRect(0, 0, 300, 400);
      ctx.strokeStyle = "#b4784a";
      ctx.lineWidth = 16;
      ctx.strokeRect(8, 8, 284, 384);
      ctx.fillStyle = "#fef3c7";
      ctx.font = "bold 34px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("OPEN NIGHTLY", 150, 82);
      ctx.fillStyle = "#fb923c";
      ctx.font = "bold 30px ui-monospace, monospace";
      ctx.fillText("CLICK & DRAG", 150, 162);
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "22px ui-monospace, monospace";
      ctx.fillText("Tap Jarvis or", 150, 238);
      ctx.fillText("Friday to Talk", 150, 272);
      ctx.fillStyle = "#86efac";
      ctx.fillText("IFAJ RAMEN CO.", 150, 344);
    }),
  );
  const chalkFront = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.78, 0.04)),
    trackMat(new THREE.MeshStandardMaterial({ map: chalkTex, roughness: 0.78 })),
  );
  chalkFront.position.set(0, 0.39, 0.09);
  chalkFront.rotation.x = -0.2;
  chalkFront.castShadow = true;
  chalkGroup.add(chalkFront);
  const chalkBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.78, 0.04)), darkWoodMat);
  chalkBack.position.set(0, 0.39, -0.09);
  chalkBack.rotation.x = 0.2;
  chalkGroup.add(chalkBack);
  scene.add(chalkGroup);

  let talkingSpeaker: AnimeCharacter | null = null;

  const setTheme = (theme: RoomTheme) => {
    skyLayer.setTheme(theme);
    if (theme === "night") {
      scene.background = new THREE.Color(0x020307);
      scene.fog = nightFog;
      reflector.visible = true;
      wetStreetMat.color.setHex(0x161922);
      wetStreetMat.opacity = 0.72;
      hemi.intensity = 0.38;
      moonKey.intensity = 0.72;
      counterSpotLeft.intensity = 4.2;
      counterSpotRight.intensity = 4.2;
      lampAmberLight.intensity = 3.6;
      cyberCyanLight.intensity = 3.4;
    } else {
      scene.background = new THREE.Color(0xd8e4f0);
      scene.fog = dayFog;
      reflector.visible = false;
      wetStreetMat.color.setHex(0xcbd5e1);
      wetStreetMat.opacity = 1.0;
      hemi.intensity = 1.4;
      moonKey.intensity = 1.65;
      counterSpotLeft.intensity = 1.5;
      counterSpotRight.intensity = 1.5;
      lampAmberLight.intensity = 0.7;
      cyberCyanLight.intensity = 0.7;
    }
  };

  setTheme("night");

  const setTalkingSpeaker = (speaker: AnimeCharacter | null) => {
    talkingSpeaker = speaker;
  };

  const update = (elapsed: number, delta: number) => {
    acFan.rotation.x += delta * 14;
    roofBowlGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.14;
    vendGroup.position.y = 0.08 + Math.sin(elapsed * 1.9) * 0.025;

    lanterns.forEach((l, idx) => {
      l.rotation.z = Math.sin(elapsed * 1.6 + idx * 1.4) * 0.065;
    });
    norens.forEach((n, idx) => {
      n.rotation.x = Math.sin(elapsed * 1.8 + idx * 0.9) * 0.035;
    });

    skyLayer.update(elapsed, delta);
    dinerLayer.update(elapsed, talkingSpeaker);
  };

  const dispose = () => {
    reflector.dispose();
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { scene, hotspots, setTheme, setTalkingSpeaker, update, dispose };
}
