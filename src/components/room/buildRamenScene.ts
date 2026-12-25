import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { buildHorrorNight } from "./horrorNight";
import { buildWinterBird } from "./winterBird";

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
    cameraPos: [5.05, 3.12, 5.98],
    lookAt: [-0.26, 1.48, -0.2],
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
    cameraPos: [-1.55, 1.68, 1.62],
    lookAt: [-1.25, 1.48, -1.45],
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
  action: "os" | "chat" | "bird" | "fridge";
  osTab?: "about" | "projects" | "stack" | "education" | "credentials" | "contact";
  fridgeFilter?: "All" | "Projects" | "Frontend" | "Backend";
  speaker?: AnimeCharacter;
}

export interface RamenSceneHandle {
  scene: THREE.Scene;
  hotspots: InteractiveHotspot[];
  setTheme: (theme: RoomTheme) => void;
  setTalkingSpeaker: (speaker: AnimeCharacter | null) => void;
  singBird: () => void;
  playNightAmbience: () => void;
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
    // Subtle road speckle & damp puddle patches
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

function createSteamTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(128, 128, (ctx) => {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    grad.addColorStop(0, "rgba(255, 248, 240, 0.42)");
    grad.addColorStop(0.5, "rgba(255, 248, 240, 0.14)");
    grad.addColorStop(1, "rgba(255, 248, 240, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  });
}

function createMarqueeSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  return makeCanvasTexture(1024, 256, (ctx) => {
    ctx.fillStyle = "#0b0714";
    ctx.fillRect(0, 0, 1024, 256);

    // Subtle dark vertical slats behind sign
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
    ctx.font = "600 26px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(subtitle, 512, 188);
  });
}

function createCanWrapTex(label: string, tag: string, bgHex: string, accentHex: string): THREE.CanvasTexture {
  return makeCanvasTexture(256, 128, (ctx) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 12, 256, 10);
    ctx.fillRect(0, 106, 256, 10);
    // Centered across cylinder back arc (rotated PI radians so it faces +Z)
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 128, 56);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "600 13px ui-monospace, monospace";
    ctx.fillText(tag, 128, 84);
  });
}

function createShelfRailTex(labels: string[], accentHex: string): THREE.CanvasTexture {
  return makeCanvasTexture(512, 48, (ctx) => {
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, 512, 48);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 508, 44);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 17px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    labels.forEach((name, idx) => {
      const cx = 64 + idx * 128;
      ctx.fillText(name.slice(0, 10), cx, 24);
    });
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
    // Subtle cloth weave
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

function createHairStrandTexture(baseHex: string, highlightHex: string): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = (i * 37) % 256;
      ctx.strokeStyle = i % 3 === 0 ? highlightHex : "rgba(10, 8, 12, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + ((i % 5) - 2) * 3, 85, x - ((i % 5) - 2) * 3, 170, x, 256);
      ctx.stroke();
    }
  });
}

function drawNaturalHumanFace(
  ctx: CanvasRenderingContext2D,
  who: AnimeCharacter,
  blink: boolean,
  talking: boolean,
  chewing: boolean,
  elapsed: number,
) {
  const isMale = who === "jarvis";
  // Natural multi-tone human skin canvas matching Three.js skin material seamlessly
  ctx.fillStyle = isMale ? "#dfaf8e" : "#eac0a2";
  ctx.fillRect(0, 0, 512, 512);

  // Soft anatomical shading (subtle temple contour, warm cheekbones, subtle male jaw stubble)
  const cheekGrad = ctx.createRadialGradient(145, 290, 12, 145, 290, 85);
  cheekGrad.addColorStop(0, isMale ? "rgba(190, 115, 92, 0.22)" : "rgba(218, 122, 115, 0.26)");
  cheekGrad.addColorStop(1, "rgba(190, 115, 92, 0)");
  ctx.fillStyle = cheekGrad;
  ctx.fillRect(40, 200, 200, 180);

  const cheekGradR = ctx.createRadialGradient(367, 290, 12, 367, 290, 85);
  cheekGradR.addColorStop(0, isMale ? "rgba(190, 115, 92, 0.22)" : "rgba(218, 122, 115, 0.26)");
  cheekGradR.addColorStop(1, "rgba(190, 115, 92, 0)");
  ctx.fillStyle = cheekGradR;
  ctx.fillRect(272, 200, 200, 180);

  if (isMale) {
    const stubble = ctx.createLinearGradient(0, 320, 0, 485);
    stubble.addColorStop(0, "rgba(65, 50, 42, 0)");
    stubble.addColorStop(0.6, "rgba(65, 50, 42, 0.14)");
    stubble.addColorStop(1, "rgba(55, 42, 36, 0.22)");
    ctx.fillStyle = stubble;
    ctx.fillRect(100, 320, 312, 175);
  }

  // Natural contoured eyebrows (true adult proportions)
  ctx.strokeStyle = isMale ? "#2c221e" : "#3f261e";
  ctx.lineWidth = isMale ? 8 : 5.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(152, 198);
  ctx.quadraticCurveTo(186, 188, 218, 197);
  ctx.moveTo(294, 197);
  ctx.quadraticCurveTo(326, 188, 360, 198);
  ctx.stroke();

  // Proportional almond human eyes (natural size — never anime saucers)
  [184, 328].forEach((ex) => {
    if (blink) {
      ctx.strokeStyle = "#3a2820";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(ex - 23, 228);
      ctx.quadraticCurveTo(ex, 235, ex + 23, 228);
      ctx.stroke();
      return;
    }

    // Subtle upper eyelid crease shadow
    ctx.strokeStyle = "rgba(115, 74, 54, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ex - 24, 217);
    ctx.quadraticCurveTo(ex, 208, ex + 24, 217);
    ctx.stroke();

    // Almond sclera
    ctx.fillStyle = "#f4f1ed";
    ctx.beginPath();
    ctx.ellipse(ex, 227, 23, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Realistic iris
    ctx.fillStyle = isMale ? "#3b5e75" : "#4f6d52";
    ctx.beginPath();
    ctx.arc(ex, 227, 10.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupil + natural studio catchlight
    ctx.fillStyle = "#111317";
    ctx.beginPath();
    ctx.arc(ex, 227, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - 3.5, 223.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Crisp upper lash line
    ctx.strokeStyle = "#241914";
    ctx.lineWidth = isMale ? 3.5 : 4.2;
    ctx.beginPath();
    ctx.moveTo(ex - 24, 228);
    ctx.quadraticCurveTo(ex, 212, ex + 24, 228);
    ctx.stroke();
  });

  // Natural upper/lower human lips (part slightly when talking or eating)
  const openAmt = talking ? Math.abs(Math.sin(elapsed * 8.5)) * 7.5 : chewing ? Math.max(0, Math.sin(elapsed * 6.0)) * 3.5 : 0;
  ctx.fillStyle = isMale ? "#b27467" : "#bc6c6a";
  ctx.beginPath();
  ctx.ellipse(256, 355 - openAmt * 0.25, 24, 5.5, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  if (openAmt > 1.2) {
    ctx.fillStyle = "#3b1718";
    ctx.beginPath();
    ctx.ellipse(256, 357 + openAmt * 0.25, 19, openAmt * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = isMale ? "#a6675b" : "#b25f5d";
  ctx.beginPath();
  ctx.ellipse(256, 359 + openAmt * 0.7, 22, 6.2, 0, 0, Math.PI);
  ctx.fill();
}

export function buildRamenScene(): RamenSceneHandle {
  const scene = new THREE.Scene();
  const nightFog = new THREE.FogExp2(0x020307, 0.052);
  const dayFog = new THREE.FogExp2(0xded8cc, 0.036);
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

  // Scene lighting and mood controls
  const hemi = new THREE.HemisphereLight(0x94a3b8, 0x090b12, 0.35);
  scene.add(hemi);

  const moonKey = new THREE.DirectionalLight(0xcbd5e1, 0.72);
  moonKey.position.set(5.5, 8.5, 6.2);
  moonKey.castShadow = true;
  moonKey.shadow.mapSize.set(1024, 1024);
  moonKey.shadow.bias = -0.0005;
  scene.add(moonKey);

  // Warm Tungsten Counter Pools (above bowls & interior stove)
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

  // Reflective wet street beneath dark asphalt surface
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

  // Projected Chalk Street Decal ("SCROLL & DRAG")
  const floorDecalTex = trackTex(
    makeCanvasTexture(512, 160, (ctx) => {
      ctx.clearRect(0, 0, 512, 160);
      ctx.strokeStyle = "rgba(226, 232, 240, 0.28)";
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, 480, 128);
      ctx.fillStyle = "rgba(226, 232, 240, 0.42)";
      ctx.font = "bold 36px ui-monospace, monospace";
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

  // Shared Materials
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.42, metalness: 0.65 }));
  const brushedSteelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.32, metalness: 0.8 }));
  const warmWoodTex = trackTex(createWoodTexture("#8f5a34", "#4a2b16", 8));
  const darkWoodTex = trackTex(createWoodTexture("#3e2618", "#23140b", 6));
  const warmWoodMat = trackMat(new THREE.MeshStandardMaterial({ map: warmWoodTex, roughness: 0.58 }));
  const darkWoodMat = trackMat(new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.72 }));
  const masonryMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1a1c26, roughness: 0.88 }));
  const brickAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262938, roughness: 0.84 }));

  // Stall base curb, walls, roof, and awning
  const shopGroup = new THREE.Group();
  scene.add(shopGroup);

  // Stepped concrete curb base under stall
  const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.55, 0.14, 2.85)), darkMetalMat);
  curb.position.set(-0.08, 0.07, -0.58);
  curb.receiveShadow = true;
  shopGroup.add(curb);

  // Back wall + Left enclosed kitchen wall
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

  // Exterior masonry relief bricks along rear corners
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

  // Timber Structural Posts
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

  // Main Roof Deck + Ribbed Corrugated Front Awning + Gutter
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

  // Exterior Side Conduit Pipes + AC Condenser Unit + LED Tech Ticker on Right Wall
  const acBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.55, 0.42, 0.26)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5, metalness: 0.3 })),
  );
  acBox.position.set(-2.36, 2.05, -0.85);
  acBox.castShadow = true;
  shopGroup.add(acBox);

  const acGrille = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16)),
    darkMetalMat,
  );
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

  // Vertical Drainpipe & Mounting Clamps on Left Exterior
  const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 2.85, 10)), brushedSteelMat);
  pipe.position.set(-2.22, 1.48, 0.42);
  shopGroup.add(pipe);

  // Rooftop marquee sign and small satellite dish
  const marqueeTex = trackTex(createMarqueeSignTexture("IFAJ'S RAMEN", "404 HUNGER NOT FOUND · ZERO BUGS IN BROTH"));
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

  // Compact parabolic satellite dish bolted on front-left roof corner
  const satGroup = new THREE.Group();
  satGroup.position.set(-1.92, 3.08, -0.22);
  satGroup.rotation.y = 0.65;

  const satMount = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.08, 0.22, 12)), brushedSteelMat);
  satMount.position.y = 0.11;
  satGroup.add(satMount);

  const dishPivot = new THREE.Group();
  dishPivot.position.y = 0.26;
  dishPivot.rotation.x = -0.68;

  const dishPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.015),
    new THREE.Vector2(0.22, 0.058),
    new THREE.Vector2(0.32, 0.125),
    new THREE.Vector2(0.33, 0.132),
  ];
  const dishMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.45, side: THREE.DoubleSide }),
  );
  const dishBowl = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(dishPts, 24)), dishMat);
  dishPivot.add(dishBowl);

  const lnbArm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.012, 0.32, 8)), brushedSteelMat);
  lnbArm.position.set(0, 0.17, 0.11);
  lnbArm.rotation.x = 0.55;
  dishPivot.add(lnbArm);

  const lnbHorn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.022, 0.08, 12)), darkMetalMat);
  lnbHorn.position.set(0, 0.29, 0.18);
  lnbHorn.rotation.x = -0.45;
  dishPivot.add(lnbHorn);

  const satBeaconMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 2.0 }),
  );
  const satBeacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.02, 8, 8)), satBeaconMat);
  satBeacon.position.set(0, 0.33, 0.19);
  dishPivot.add(satBeacon);

  satGroup.add(dishPivot);
  shopGroup.add(satGroup);

  // Support struts behind marquee
  [-1.25, 0.6].forEach((sx) => {
    const strut = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8)), brushedSteelMat);
    strut.position.set(sx, 3.22, -0.34);
    shopGroup.add(strut);
  });

  // Neon rooftop ramen bowl and chopsticks ornament
  const roofBowlGroup = new THREE.Group();
  roofBowlGroup.position.set(1.42, 3.46, -0.18);
  const neonPinkTubeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 2.2, roughness: 0.2 }),
  );
  const neonCyanTubeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 2.1, roughness: 0.2 }),
  );
  const neonBowlArc = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.28, 0.024, 10, 24, Math.PI)),
    neonPinkTubeMat,
  );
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

  // Rooftop Tilted Solar Panel Array + Exhaust Vent Hood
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

  // Draped Power Cable connecting Left Streetlamp Mast to Rooftop Pole
  const roofMast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.75, 8)), brushedSteelMat);
  roofMast.position.set(-2.02, 3.4, 0.48);
  shopGroup.add(roofMast);

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.02, 3.7, 0.48),
    new THREE.Vector3(-2.22, 3.05, 1.15),
    new THREE.Vector3(-2.45, 2.86, 1.85),
  ]);
  const powerCable = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(cableCurve, 18, 0.012, 6, false)), darkMetalMat);
  scene.add(powerCable);

  // Hanging noren curtains, pendant lamps, and wood counter interior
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

  // Two Hanging Conical Pendant Cage Lamps over Counter (Warm Glow)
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

  // Hanging Japanese Wooden Paper Lanterns (ribbed cylinder + caps + soft glow)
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

  // Main Wooden Ramen Counter + Chrome Footrail + Condiment Props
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

  // Countertop Condiments (Sake bottle, soy dispenser, chopstick jar, spice tin)
  const sakeBottle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.026, 0.042, 0.2, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.22, metalness: 0.1 })),
  );
  sakeBottle.position.set(-0.06, 1.1, -0.08);
  shopGroup.add(sakeBottle);

  const chopJar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.038, 0.14, 12)), darkWoodMat);
  chopJar.position.set(1.06, 1.07, -0.02);
  shopGroup.add(chopJar);

  // Back wall monitor offset left so Jarvis nameplate stays clear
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

  // Framed Marathon Certificates on Inner Left Wall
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

  // Realistic Anatomically Proportioned 3D Humans Seated at Counter Eating Ramen
  interface HumanDiner {
    who: AnimeCharacter;
    root: THREE.Group;
    torsoGroup: THREE.Group;
    headGroup: THREE.Group;
    rightShoulder: THREE.Group;
    rightElbow: THREE.Group;
    faceCanvas: HTMLCanvasElement;
    faceCtx: CanvasRenderingContext2D | null;
    faceTex: THREE.CanvasTexture;
  }

  const diners: HumanDiner[] = [];
  const steamWisps: { mesh: THREE.Mesh; baseY: number; baseX: number; phase: number }[] = [];
  const steamTex = trackTex(createSteamTexture());

  const buildHumanDiner = (who: AnimeCharacter, xPos: number) => {
    const isMale = who === "jarvis";
    const root = new THREE.Group();
    root.position.set(xPos, 0, -0.42);
    root.rotation.y = isMale ? 0.08 : -0.1;

    // 4-Legged Carved Wooden Ramen Stool
    const seat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.21, 0.19, 0.055, 18)), warmWoodMat);
    seat.position.y = 0.56;
    seat.castShadow = true;
    root.add(seat);

    [
      [-0.12, -0.12],
      [0.12, -0.12],
      [-0.12, 0.12],
      [0.12, 0.12],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.016, 0.44, 8)), darkWoodMat);
      leg.position.set(lx, 0.34, lz);
      leg.rotation.z = lx * 0.22;
      leg.rotation.x = -lz * 0.22;
      root.add(leg);
    });

    // Authentic Clothing & Skin Materials
    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: isMale ? 0xdfaf8e : 0xeac0a2, roughness: 0.56, metalness: 0.02 }),
    );
    const jacketMat = trackMat(
      new THREE.MeshStandardMaterial({ color: isMale ? 0x1f2735 : 0x451e31, roughness: 0.78, metalness: 0.04 }),
    );
    const innerShirtMat = trackMat(
      new THREE.MeshStandardMaterial({ color: isMale ? 0xe2e8f0 : 0xfaf5f0, roughness: 0.8 }),
    );
    const trousersMat = trackMat(
      new THREE.MeshStandardMaterial({ color: isMale ? 0x171c26 : 0x1e202c, roughness: 0.82 }),
    );
    const shoeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.6 }));
    const soleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.75 }));

    // Lower Body: Pelvis, Thighs Extending Under Counter, Knees, Shins & Shoes Grounded on Floor Curb
    const pelvis = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 14, 12)), trousersMat);
    pelvis.scale.set(1.08, 0.68, 0.92);
    pelvis.position.set(0, 0.64, -0.02);
    root.add(pelvis);

    [-0.082, 0.082].forEach((sideX) => {
      const thigh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.056, 0.34, 12)), trousersMat);
      thigh.rotation.x = Math.PI / 2 - 0.08;
      thigh.position.set(sideX, 0.63, 0.14);
      thigh.castShadow = true;
      root.add(thigh);

      const knee = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.054, 10, 10)), trousersMat);
      knee.position.set(sideX, 0.61, 0.29);
      root.add(knee);

      const shin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.04, 0.42, 12)), trousersMat);
      shin.position.set(sideX, 0.4, 0.28);
      shin.rotation.x = 0.06;
      shin.castShadow = true;
      root.add(shin);

      const shoe = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.036, 0.09, 6, 10)), shoeMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.position.set(sideX, 0.185, 0.32);
      root.add(shoe);

      const sole = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.072, 0.016, 0.165)), soleMat);
      sole.position.set(sideX, 0.155, 0.325);
      root.add(sole);
    });

    // Upper Torso Group (subtle leaning & breathing motion)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.68, -0.02);
    root.add(torsoGroup);

    // Sculpted Lathe Torso with Realistic Waist Taper & Shoulder Width
    const torsoPts = isMale
      ? [
          new THREE.Vector2(0.01, 0.0),
          new THREE.Vector2(0.135, 0.04),
          new THREE.Vector2(0.13, 0.18),
          new THREE.Vector2(0.165, 0.36),
          new THREE.Vector2(0.175, 0.46),
          new THREE.Vector2(0.08, 0.51),
          new THREE.Vector2(0.01, 0.52),
        ]
      : [
          new THREE.Vector2(0.01, 0.0),
          new THREE.Vector2(0.12, 0.04),
          new THREE.Vector2(0.105, 0.17),
          new THREE.Vector2(0.138, 0.35),
          new THREE.Vector2(0.148, 0.44),
          new THREE.Vector2(0.068, 0.49),
          new THREE.Vector2(0.01, 0.5),
        ];
    const torso = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(torsoPts, 18)), jacketMat);
    torso.scale.set(1.06, 1.0, 0.72);
    torso.castShadow = true;
    torsoGroup.add(torso);

    // Inner shirt V-front & sculpted jacket collar
    const shirtFront = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.058, 0.19, 8)), innerShirtMat);
    shirtFront.rotation.x = Math.PI;
    shirtFront.scale.set(1.0, 1.0, 0.4);
    shirtFront.position.set(0, 0.42, 0.11);
    torsoGroup.add(shirtFront);

    const collarRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.068, 0.018, 8, 16)), jacketMat);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.set(0, 0.49, 0.01);
    torsoGroup.add(collarRing);

    // Anatomical Human Neck & Head Pivot (~1:7 adult head-to-body ratio)
    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.048, 0.11, 14)), skinMat);
    neck.position.set(0, 0.54, 0.005);
    torsoGroup.add(neck);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.67, 0.02);
    torsoGroup.add(headGroup);

    const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.105, 24, 20)), skinMat);
    cranium.scale.set(0.88, 1.08, 0.96);
    cranium.castShadow = true;
    headGroup.add(cranium);

    const jawline = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 16, 14)), skinMat);
    jawline.scale.set(0.88, 0.95, 0.92);
    jawline.position.set(0, -0.052, 0.026);
    headGroup.add(jawline);

    // Proportional Anatomical Nose & Ears
    const noseBridge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.009, 0.015, 0.045, 8)), skinMat);
    noseBridge.position.set(0, -0.008, 0.098);
    noseBridge.rotation.x = -0.35;
    headGroup.add(noseBridge);

    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 8, 8)), skinMat);
      ear.scale.set(0.45, 1.0, 0.72);
      ear.position.set(side * 0.092, -0.008, -0.005);
      headGroup.add(ear);
    });

    // Crisp Front Human Face Texture Shell
    const faceCanvas = document.createElement("canvas");
    faceCanvas.width = 512;
    faceCanvas.height = 512;
    const faceCtx = faceCanvas.getContext("2d");
    if (faceCtx) drawNaturalHumanFace(faceCtx, who, false, false, false, 0);
    const faceTex = trackTex(new THREE.CanvasTexture(faceCanvas));
    faceTex.colorSpace = THREE.SRGBColorSpace;

    const faceShell = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.107, 26, 20, Math.PI * 0.19, Math.PI * 0.62, Math.PI * 0.22, Math.PI * 0.62)),
      trackMat(new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.54 })),
    );
    faceShell.scale.set(0.88, 1.08, 0.96);
    headGroup.add(faceShell);

    // Sculpted Realistic Hairstyles (Side-parted Gentleman vs Sleek Swept Chestnut Bun)
    const hairTex = trackTex(
      createHairStrandTexture(isMale ? "#271f1c" : "#3d221c", isMale ? "#64748b" : "#7c4234"),
    );
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ map: hairTex, roughness: 0.68 }));

    const hairCap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.114, 22, 16, Math.PI * 0.85, Math.PI * 1.3, 0.04, Math.PI * 0.72)),
      hairMat,
    );
    hairCap.scale.set(0.9, 1.08, 0.98);
    hairCap.position.set(0, 0.006, -0.004);
    headGroup.add(hairCap);

    const topCrown = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.113, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.36)),
      hairMat,
    );
    topCrown.scale.set(0.9, 1.04, 1.0);
    topCrown.position.set(0, 0.015, 0.004);
    headGroup.add(topCrown);

    if (isMale) {
      // Natural swept gentleman front hair lock
      const frontWave = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.038, 0.095, 6, 12)), hairMat);
      frontWave.rotation.set(0.15, 0.1, Math.PI / 2 - 0.18);
      frontWave.scale.set(0.8, 1.0, 0.65);
      frontWave.position.set(0.012, 0.092, 0.062);
      headGroup.add(frontWave);
    } else {
      // Sleek swept side locks + low chignon bun behind nape
      [-1, 1].forEach((s) => {
        const sideLock = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.025, 0.11, 6, 10)), hairMat);
        sideLock.position.set(s * 0.088, 0.0, 0.015);
        sideLock.rotation.x = 0.25;
        sideLock.rotation.z = s * 0.14;
        headGroup.add(sideLock);
      });
      const chignon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 14, 12)), hairMat);
      chignon.scale.set(0.95, 0.9, 0.85);
      chignon.position.set(0, -0.02, -0.115);
      headGroup.add(chignon);
    }

    // Left Articulated Arm Resting Naturally on Counter Beside Ramen Bowl
    const leftShoulder = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 10)), jacketMat);
    leftShoulder.position.set(-0.165, 0.44, 0.0);
    torsoGroup.add(leftShoulder);

    const leftUpper = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.036, 0.24, 10)), jacketMat);
    leftUpper.position.set(-0.18, 0.34, 0.07);
    leftUpper.rotation.x = -0.58;
    leftUpper.rotation.z = 0.14;
    leftUpper.castShadow = true;
    torsoGroup.add(leftUpper);

    const leftForearm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.028, 0.23, 10)), jacketMat);
    leftForearm.position.set(-0.16, 0.29, 0.22);
    leftForearm.rotation.x = Math.PI / 2 - 0.18;
    leftForearm.rotation.z = -0.22;
    torsoGroup.add(leftForearm);

    const leftHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 10, 8)), skinMat);
    leftHand.scale.set(0.9, 0.58, 1.35);
    leftHand.position.set(-0.13, 0.33, 0.32);
    torsoGroup.add(leftHand);

    // Right Articulated Eating Arm (Shoulder -> Upper Arm -> Elbow Pivot -> Forearm -> Fingers + Chopsticks + Noodles!)
    const rightShoulder = new THREE.Group();
    rightShoulder.position.set(0.165, 0.44, 0.0);
    torsoGroup.add(rightShoulder);

    const rShoulderBall = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 10)), jacketMat);
    rightShoulder.add(rShoulderBall);

    const rightUpper = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.036, 0.24, 10)), jacketMat);
    rightUpper.position.set(0.015, -0.1, 0.07);
    rightUpper.rotation.x = -0.62;
    rightUpper.castShadow = true;
    rightShoulder.add(rightUpper);

    const rightElbow = new THREE.Group();
    rightElbow.position.set(0.02, -0.18, 0.14);
    rightShoulder.add(rightElbow);

    const rightForearm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.027, 0.23, 10)), jacketMat);
    rightForearm.rotation.x = Math.PI / 2.25;
    rightForearm.position.set(-0.02, 0.035, 0.105);
    rightElbow.add(rightForearm);

    const rightHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 10, 8)), skinMat);
    rightHand.scale.set(0.85, 0.65, 1.25);
    rightHand.position.set(-0.045, 0.075, 0.21);
    rightElbow.add(rightHand);

    // Sculpted Fingers Holding Wooden Chopsticks + Lifted Ramen Noodles
    const stickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xebd197, roughness: 0.45 }));
    [0.011, -0.011].forEach((offset, sIdx) => {
      const stick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.0028, 0.22, 8)), stickMat);
      stick.position.set(-0.075 + offset, 0.07, 0.26);
      stick.rotation.set(Math.PI / 2.2, 0.14, sIdx === 0 ? 0.07 : -0.07);
      rightElbow.add(stick);
    });

    const noodleStrand = new THREE.Mesh(
      trackGeo(new THREE.TorusKnotGeometry(0.024, 0.0065, 16, 6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.48 })),
    );
    noodleStrand.position.set(-0.095, 0.055, 0.33);
    rightElbow.add(noodleStrand);

    // Clean Ceramic Ramen Bowl with Broth, Chashu Egg & Narutomaki
    const bowlGroup = new THREE.Group();
    bowlGroup.position.set(xPos, 1.01, -0.01);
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
      trackMat(new THREE.MeshStandardMaterial({ color: isMale ? 0x1e293b : 0x6b1d3a, roughness: 0.25 })),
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
    eggHalf.position.set(-0.055, 0.122, 0.03);
    bowlGroup.add(eggHalf);

    const naruto = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.4 })),
    );
    naruto.position.set(0.055, 0.124, -0.02);
    bowlGroup.add(naruto);
    scene.add(bowlGroup);

    // Rising Ramen Steam Wisps
    for (let s = 0; s < 3; s++) {
      const wisp = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(0.16, 0.18)),
        trackMat(new THREE.MeshBasicMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0.44, side: THREE.DoubleSide })),
      );
      wisp.position.set(xPos + (s - 1) * 0.04, 1.2 + s * 0.12, 0);
      scene.add(wisp);
      steamWisps.push({ mesh: wisp, baseY: 1.18, baseX: xPos, phase: s * 0.33 + (who === "friday" ? 0.5 : 0) });
    }

    scene.add(root);
    [torso, cranium, faceShell, bowlMesh].forEach((m) => {
      hotspots.push({
        mesh: m,
        station: "ramenChat",
        action: "chat",
        speaker: who,
        title: isMale ? "Talk with J.A.R.V.I.S." : "Talk with F.R.I.D.A.Y.",
      });
    });

    diners.push({ who, root, torsoGroup, headGroup, rightShoulder, rightElbow, faceCanvas, faceCtx, faceTex });
  };

  buildHumanDiner("jarvis", -0.58);
  buildHumanDiner("friday", 0.42);

  // Left streetlamp post with frosted globes and directional signs
  const postGroup = new THREE.Group();
  postGroup.position.set(-2.45, 0, 1.85);

  const pedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.22, 0.24, 12)), darkMetalMat);
  pedestal.position.y = 0.12;
  postGroup.add(pedestal);

  const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.068, 2.75, 16)), darkMetalMat);
  pole.position.y = 1.48;
  pole.castShadow = true;
  postGroup.add(pole);

  // Cross-bar + Dual Frosted Warm Glowing Globes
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
    action: "os" | "chat" | "fridge";
    osTab?: InteractiveHotspot["osTab"];
    fridgeFilter?: InteractiveHotspot["fridgeFilter"];
    speaker?: AnimeCharacter;
  }[] = [
    { label: "PROJECTS →", sub: "OPEN DRINK FRIDGE", border: "#38bdf8", y: 2.24, rotY: 0.34, station: "projects", action: "fridge", fridgeFilter: "All" },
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
      fridgeFilter: s.fridgeFilter,
      speaker: s.speaker,
      title: `Open ${s.label.replace(" →", "")}`,
    });
  }
  scene.add(postGroup);

  // Grounded vending machine stocked with project, frontend & backend cans
  const vendGroup = new THREE.Group();
  vendGroup.position.set(2.42, 0, 0.08);
  vendGroup.rotation.y = -0.46;

  // Rubber leveling feet resting directly on street surface (y = 0)
  [
    [-0.4, -0.22],
    [0.4, -0.22],
    [-0.4, 0.22],
    [0.4, 0.22],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.04, 0.045, 10)), darkMetalMat);
    foot.position.set(fx, 0.0225, fz);
    vendGroup.add(foot);
  });

  const vendCabinet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.98, 2.0, 0.58)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.55 })),
  );
  vendCabinet.position.y = 1.04;
  vendCabinet.castShadow = true;
  vendGroup.add(vendCabinet);

  const chamberTex = trackTex(createDirectionalSignTex("PROJECTS & STACK", "FRONTEND · BACKEND DRINKS", "#38bdf8", "#e0f2fe"));
  const vendMarquee = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.86, 0.2)),
    trackMat(new THREE.MeshStandardMaterial({ map: chamberTex, emissiveMap: chamberTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 1.25 })),
  );
  vendMarquee.position.set(0, 1.88, 0.295);
  vendGroup.add(vendMarquee);

  const backLightPanel = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.82, 1.2)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0c1a30, emissive: 0x0ea5e9, emissiveIntensity: 0.25 })),
  );
  backLightPanel.position.set(0, 1.15, 0.282);
  vendGroup.add(backLightPanel);

  const glassPane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.84, 1.22)),
    trackMat(new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.14, roughness: 0.08, clearcoat: 1.0 })),
  );
  glassPane.position.set(0, 1.15, 0.308);
  vendGroup.add(glassPane);

  // Pickup dispenser chute at bottom front
  const chuteDoor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.68, 0.22, 0.04)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 })),
  );
  chuteDoor.position.set(0, 0.28, 0.292);
  vendGroup.add(chuteDoor);

  const shelfRows: {
    railColor: string;
    osTab: "projects" | "stack";
    cans: { name: string; tag: string; bg: string; stripe: string }[];
  }[] = [
    {
      railColor: "#22c55e",
      osTab: "projects",
      cans: [
        { name: "ZENSPACE", tag: "APP", bg: "#15803d", stripe: "#4ade80" },
        { name: "FIXMATE", tag: "APP", bg: "#0369a1", stripe: "#38bdf8" },
        { name: "DEVSTACK", tag: "APP", bg: "#c2410c", stripe: "#fb923c" },
        { name: "FIT-LOG", tag: "APP", bg: "#7e22ce", stripe: "#c084fc" },
      ],
    },
    {
      railColor: "#38bdf8",
      osTab: "stack",
      cans: [
        { name: "NEXT.JS", tag: "FRONT", bg: "#0f172a", stripe: "#e2e8f0" },
        { name: "REACT 19", tag: "FRONT", bg: "#0284c7", stripe: "#7dd3fc" },
        { name: "TYPESCRIPT", tag: "FRONT", bg: "#1d4ed8", stripe: "#93c5fd" },
        { name: "TAILWIND", tag: "FRONT", bg: "#0891b2", stripe: "#67e8f9" },
      ],
    },
    {
      railColor: "#f97316",
      osTab: "stack",
      cans: [
        { name: "POSTGRES", tag: "BACK", bg: "#1e3a5f", stripe: "#60a5fa" },
        { name: "DJANGO", tag: "BACK", bg: "#14532d", stripe: "#4ade80" },
        { name: "FASTAPI", tag: "BACK", bg: "#047857", stripe: "#34d399" },
        { name: "PRISMA", tag: "BACK", bg: "#3730a3", stripe: "#a5b4fc" },
      ],
    },
    {
      railColor: "#c084fc",
      osTab: "projects",
      cans: [
        { name: "BAZAR-DOR", tag: "APP", bg: "#b45309", stripe: "#fbbf24" },
        { name: "FOODSWIFT", tag: "APP", bg: "#b91c1c", stripe: "#f87171" },
        { name: "FRAMEPRO", tag: "APP", bg: "#6d28d9", stripe: "#c4b5fd" },
        { name: "NEON DB", tag: "BACK", bg: "#065f46", stripe: "#6ee7b7" },
      ],
    },
  ];

  shelfRows.forEach((row, rIdx) => {
    const shelfY = 1.61 - rIdx * 0.285;
    const shelfBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.016, 0.06)), brushedSteelMat);
    shelfBar.position.set(0, shelfY - 0.065, 0.285);
    vendGroup.add(shelfBar);

    const railTex = trackTex(createShelfRailTex(row.cans.map((c) => c.name), row.railColor));
    const railStrip = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.78, 0.055)),
      trackMat(new THREE.MeshBasicMaterial({ map: railTex })),
    );
    railStrip.position.set(0, shelfY - 0.098, 0.295);
    vendGroup.add(railStrip);

    row.cans.forEach((drink, cIdx) => {
      const canTex = trackTex(createCanWrapTex(drink.name, drink.tag, drink.bg, drink.stripe));
      const can = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.125, 14)),
        trackMat(
          new THREE.MeshStandardMaterial({
            map: canTex,
            emissiveMap: canTex,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: 0.48,
            roughness: 0.28,
            metalness: 0.38,
          }),
        ),
      );
      can.position.set(-0.27 + cIdx * 0.18, shelfY, 0.255);
      // Center of cylinder texture maps to back seam; rotate PI so label faces viewer
      can.rotation.y = Math.PI;
      vendGroup.add(can);

      hotspots.push({
        mesh: can,
        station: "projects",
        action: "fridge",
        fridgeFilter: drink.tag === "FRONT" ? "Frontend" : drink.tag === "BACK" ? "Backend" : "Projects",
        title: `Open Fridge · ${drink.name}`,
      });
    });
  });

  [vendCabinet, glassPane, vendMarquee].forEach((m) => {
    hotspots.push({
      mesh: m,
      station: "projects",
      action: "fridge",
      fridgeFilter: "All",
      title: "Open Drink Fridge (Projects & Stack)",
    });
  });

  scene.add(vendGroup);

  // Contact arcade kiosk and chalkboard easel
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

  // Double-Legged Wooden Chalkboard A-Frame Easel Front-Right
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

  // Morning winter bird, night horror wildlife, theme switching, and frame loop
  const winterBird = buildWinterBird(scene, hotspots, { trackGeo, trackMat });
  const horrorNight = buildHorrorNight(scene, hotspots, {
    trackGeo,
    trackMat,
    trackTex,
    makeCanvasTexture,
  });

  let talkingSpeaker: AnimeCharacter | null = null;
  let lastFaceTick = -1;

  const setTheme = (theme: RoomTheme) => {
    winterBird.setTheme(theme);
    horrorNight.setTheme(theme);
    if (theme === "night") {
      scene.background = new THREE.Color(0x020309);
      scene.fog = nightFog;
      reflector.visible = true;
      wetStreetMat.color.setHex(0x161922);
      wetStreetMat.opacity = 0.72;
      hemi.intensity = 0.28;
      moonKey.intensity = 0.58;
      counterSpotLeft.intensity = 4.2;
      counterSpotRight.intensity = 4.2;
      lampAmberLight.intensity = 3.6;
      cyberCyanLight.intensity = 3.4;
    } else {
      scene.background = new THREE.Color(0xdbe7f2);
      scene.fog = dayFog;
      reflector.visible = false;
      wetStreetMat.color.setHex(0xd4cdc0);
      wetStreetMat.opacity = 1.0;
      hemi.intensity = 1.35;
      moonKey.intensity = 1.55;
      counterSpotLeft.intensity = 1.6;
      counterSpotRight.intensity = 1.6;
      lampAmberLight.intensity = 0.8;
      cyberCyanLight.intensity = 0.8;
    }
  };

  setTheme("night");

  const setTalkingSpeaker = (speaker: AnimeCharacter | null) => {
    talkingSpeaker = speaker;
    lastFaceTick = -1;
  };

  const update = (elapsed: number, delta: number) => {
    acFan.rotation.x += delta * 14;
    roofBowlGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.14;
    satBeaconMat.emissiveIntensity = Math.sin(elapsed * 4.5) > 0.2 ? 2.1 : 0.25;
    winterBird.update(elapsed);
    horrorNight.update(elapsed);

    lanterns.forEach((l, idx) => {
      l.rotation.z = Math.sin(elapsed * 1.6 + idx * 1.4) * 0.065;
    });
    norens.forEach((n, idx) => {
      n.rotation.x = Math.sin(elapsed * 1.8 + idx * 0.9) * 0.035;
    });

    // Soft rising ramen bowl steam wisps
    for (const w of steamWisps) {
      const cyc = (elapsed * 0.36 + w.phase) % 1;
      w.mesh.position.y = w.baseY + cyc * 0.44;
      w.mesh.position.x = w.baseX + Math.sin(elapsed * 2 + w.phase * 6) * 0.03;
      const mat = w.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cyc * Math.PI) * 0.44;
    }

    const faceTick = Math.floor(elapsed * 9);
    const shouldRedrawFace = faceTick !== lastFaceTick;
    if (shouldRedrawFace) lastFaceTick = faceTick;

    diners.forEach((d, idx) => {
      // Natural slow eating cadence: dip chopsticks into bowl -> lift noodles toward mouth -> lean & chew
      const cyc = (elapsed * 0.42 + idx * 0.48) % 1;
      const lift = Math.max(0, Math.sin(cyc * Math.PI));
      const chewing = cyc > 0.45 && cyc < 0.85;

      d.rightShoulder.rotation.x = -0.15 - lift * 0.28;
      d.rightElbow.rotation.x = 0.24 - lift * 0.82;
      d.torsoGroup.rotation.x = 0.06 - lift * 0.05;
      d.headGroup.rotation.x = 0.14 - lift * 0.08 + (chewing ? Math.sin(elapsed * 7) * 0.02 : 0);
      d.headGroup.rotation.y = Math.sin(elapsed * 0.55 + idx * 2.1) * 0.11;

      const isTalking = talkingSpeaker === d.who;
      if (shouldRedrawFace && d.faceCtx) {
        const blink = Math.floor(elapsed * 0.95 + idx * 1.7) % 4 === 0 && (elapsed * 0.95 + idx * 1.7) % 1 < 0.14;
        drawNaturalHumanFace(d.faceCtx, d.who, blink, isTalking, chewing, elapsed);
        d.faceTex.needsUpdate = true;
      }
    });
  };

  const dispose = () => {
    winterBird.dispose();
    horrorNight.dispose();
    reflector.dispose();
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    scene,
    hotspots,
    setTheme,
    setTalkingSpeaker,
    singBird: winterBird.sing,
    playNightAmbience: horrorNight.playNightAmbience,
    update,
    dispose,
  };
}
