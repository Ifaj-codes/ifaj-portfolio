import * as THREE from "three";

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
    label: "Shop Overview",
    cameraPos: [4.75, 3.25, 5.45],
    lookAt: [0, 1.35, 0.05],
  },
  ramenChat: {
    id: "ramenChat",
    label: "Jarvis & Friday",
    cameraPos: [-0.05, 1.65, 2.15],
    lookAt: [-0.05, 1.28, -0.25],
  },
  projects: {
    id: "projects",
    label: "Vending Projects",
    cameraPos: [2.45, 1.65, 2.25],
    lookAt: [2.25, 1.32, -0.1],
  },
  about: {
    id: "about",
    label: "About Monitor",
    cameraPos: [-1.85, 1.72, 1.55],
    lookAt: [-1.85, 1.48, -0.55],
  },
  credentials: {
    id: "credentials",
    label: "Wall Gallery",
    cameraPos: [-0.45, 2.1, 1.3],
    lookAt: [-3.15, 2.0, -0.25],
  },
  contact: {
    id: "contact",
    label: "Contact & CV",
    cameraPos: [1.3, 1.68, 2.1],
    lookAt: [1.05, 1.25, 0.2],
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

function createNeonPlaque(text: string, bg: string, border: string, fg: string): THREE.CanvasTexture {
  return makeCanvasTexture(512, 144, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 144);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 124);
    ctx.fillStyle = fg;
    ctx.font = "bold 44px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 74);
  });
}

function drawAnimeFace(
  ctx: CanvasRenderingContext2D,
  who: AnimeCharacter,
  blink: boolean,
  talking: boolean,
  tick: number,
) {
  ctx.clearRect(0, 0, 256, 256);
  // Warm anime skin base
  ctx.fillStyle = who === "jarvis" ? "#ffe3cc" : "#ffe8d8";
  ctx.fillRect(0, 0, 256, 256);

  // Soft anime hair bangs shadow at top
  ctx.fillStyle = who === "jarvis" ? "#1e293b" : "#3b1f3b";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(256, 0);
  ctx.lineTo(256, 74);
  ctx.lineTo(212, 52);
  ctx.lineTo(176, 86);
  ctx.lineTo(132, 54);
  ctx.lineTo(86, 88);
  ctx.lineTo(44, 54);
  ctx.lineTo(0, 78);
  ctx.closePath();
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = who === "jarvis" ? "#1e293b" : "#4a2545";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(64, 102);
  ctx.quadraticCurveTo(82, 95, 100, 102);
  ctx.moveTo(156, 102);
  ctx.quadraticCurveTo(174, 95, 192, 102);
  ctx.stroke();

  // Anime Eyes (Left & Right)
  const eyeColor = who === "jarvis" ? "#0284c7" : "#ec4899";
  [82, 174].forEach((ex) => {
    if (blink) {
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ex - 20, 134);
      ctx.quadraticCurveTo(ex, 144, ex + 20, 134);
      ctx.stroke();
    } else {
      // White sclera
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(ex, 132, 22, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Colored iris
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.ellipse(ex, 134, 14, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      // Pupil
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(ex, 135, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sparkle highlight
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex - 5, 125, 5, 0, Math.PI * 2);
      ctx.arc(ex + 6, 141, 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Upper eyelash
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ex, 132, 22, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  });

  // Soft anime cheek blush
  ctx.fillStyle = who === "jarvis" ? "rgba(244, 114, 182, 0.28)" : "rgba(244, 114, 182, 0.44)";
  ctx.beginPath();
  ctx.ellipse(54, 162, 16, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(202, 162, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny anime nose dot
  ctx.fillStyle = "rgba(180, 110, 90, 0.6)";
  ctx.beginPath();
  ctx.arc(128, 160, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Mouth (animated open talking / happy slurp!)
  const openMouth = talking && Math.floor(tick * 8) % 2 === 0;
  if (openMouth) {
    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    ctx.ellipse(128, 188, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.ellipse(128, 193, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#9f1239";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(128, 182, 12, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
}

export function buildRamenScene(): RamenSceneHandle {
  const scene = new THREE.Scene();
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

  // Lighting (Jesse Zhou vibrant neon ramen night vibe + switchable daylight)
  const hemi = new THREE.HemisphereLight(0xc7d2fe, 0x1e1b2e, 0.65);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe4d6, 0.85);
  keyLight.position.set(4.5, 7.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const shopWarmLight = new THREE.PointLight(0xff8c42, 3.8, 7.5, 1.4);
  shopWarmLight.position.set(0, 2.35, 0.45);
  scene.add(shopWarmLight);

  const neonPinkLight = new THREE.PointLight(0xf43f5e, 2.8, 6.5, 1.5);
  neonPinkLight.position.set(-1.5, 2.8, 1.2);
  scene.add(neonPinkLight);

  const neonCyanLight = new THREE.PointLight(0x38bdf8, 2.6, 6.5, 1.5);
  neonCyanLight.position.set(2.2, 1.9, 1.1);
  scene.add(neonCyanLight);

  // Glossy Night Pavement Floor
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x11131d, roughness: 0.22, metalness: 0.35 }),
  );
  const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6, 0.24, 8.6)), floorMat);
  floor.position.set(0, -0.12, 0.3);
  floor.receiveShadow = true;
  scene.add(floor);

  // Wooden Sidewalk Curb & Tile Base under Ramen Stall
  const darkWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b2e20, roughness: 0.72 }));
  const warmWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa46d43, roughness: 0.62 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e222d, roughness: 0.38, metalness: 0.55 }));

  const deckBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.14, 2.7)), steelMat);
  deckBase.position.set(-0.05, 0.07, -0.55);
  deckBase.receiveShadow = true;
  scene.add(deckBase);

  // Ramen Stall Structure (Back Wall, Roof Awning, Corner Pillars)
  const backStall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.1, 2.85, 0.16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1d1f29, roughness: 0.85 })),
  );
  backStall.position.set(-0.05, 1.5, -1.75);
  backStall.receiveShadow = true;
  scene.add(backStall);

  [
    [-1.98, -1.72],
    [1.88, -1.72],
    [-1.98, 0.62],
    [1.88, 0.62],
  ].forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.85, 0.14)), darkWoodMat);
    pillar.position.set(px, 1.5, pz);
    pillar.castShadow = true;
    scene.add(pillar);
  });

  // Slanted Japanese Tile Roof
  const roof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.55, 0.16, 2.95)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x262938, roughness: 0.6 })),
  );
  roof.position.set(-0.05, 2.98, -0.52);
  roof.rotation.x = 0.08;
  roof.castShadow = true;
  scene.add(roof);

  // Rooftop Glowing Neon Sign ("IFAJ'S RAMEN")
  const roofSignTex = trackTex(createNeonPlaque("IFAJ'S RAMEN", "#120c1c", "#f43f5e", "#ffedd5"));
  const roofSign = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.55, 0.62, 0.1)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: roofSignTex,
        emissiveMap: roofSignTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.72,
      }),
    ),
  );
  roofSign.position.set(-0.05, 3.45, -0.35);
  scene.add(roofSign);

  // Rooftop Hologram Cube/Ring (Jesse Zhou signature rooftop hologram!)
  const holoRing = new THREE.Mesh(
    trackGeo(new THREE.TorusKnotGeometry(0.24, 0.045, 48, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.85, wireframe: true })),
  );
  holoRing.position.set(1.55, 3.48, -0.3);
  scene.add(holoRing);

  // Noren Fabric Curtains (4 hanging cloth banners under front eave)
  const norenItems = [
    { txt: "IFAJ", bg: "#b91c1c" },
    { txt: "DEV", bg: "#1d4ed8" },
    { txt: "CSE", bg: "#047857" },
    { txt: "RAMEN", bg: "#b45309" },
  ];
  norenItems.forEach((n, idx) => {
    const tex = trackTex(createNeonPlaque(n.txt, n.bg, "#fef3c7", "#ffffff"));
    const banner = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.76, 0.46, 0.03)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })),
    );
    banner.position.set(-1.26 + idx * 0.82, 2.48, 0.62);
    scene.add(banner);
  });

  // Hanging Paper Lanterns (gentle sway)
  const lanterns: THREE.Mesh[] = [];
  const lanternMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.8,
      roughness: 0.4,
    }),
  );
  [-1.65, 1.55].forEach((lx) => {
    const l = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 16, 14)), lanternMat);
    l.scale.set(1, 1.32, 1);
    l.position.set(lx, 2.22, 0.72);
    scene.add(l);
    lanterns.push(l);
  });

  // Main Wooden Ramen Counter
  const counterTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.45, 0.1, 0.92)), warmWoodMat);
  counterTop.position.set(-0.05, 0.96, 0.2);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  scene.add(counterTop);

  const counterBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.32, 0.82, 0.76)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x262936, roughness: 0.8 })),
  );
  counterBase.position.set(-0.05, 0.52, 0.16);
  counterBase.castShadow = true;
  scene.add(counterBase);

  // Foreground Click & Drag Chalkboard A-Frame (Jesse Zhou signature prop!)
  const chalkTex = trackTex(
    makeCanvasTexture(280, 360, (ctx) => {
      ctx.fillStyle = "#1b2421";
      ctx.fillRect(0, 0, 280, 360);
      ctx.strokeStyle = "#a46d43";
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, 266, 346);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 32px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("OPEN NIGHTLY", 140, 74);
      ctx.fillStyle = "#fb923c";
      ctx.font = "bold 28px ui-monospace, monospace";
      ctx.fillText("CLICK & DRAG", 140, 148);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "22px ui-monospace, monospace";
      ctx.fillText("Tap Jarvis or", 140, 215);
      ctx.fillText("Friday to Talk!", 140, 248);
      ctx.fillStyle = "#a7f3d0";
      ctx.fillText("~ Ifaj Studio ~", 140, 308);
    }),
  );
  const chalkBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.74, 0.05)),
    trackMat(new THREE.MeshStandardMaterial({ map: chalkTex, roughness: 0.85 })),
  );
  chalkBoard.position.set(1.62, 0.38, 1.48);
  chalkBoard.rotation.set(-0.18, -0.45, 0);
  chalkBoard.castShadow = true;
  scene.add(chalkBoard);

  // =========================================================================
  // ANIME CHARACTERS EATING RAMEN AT COUNTER: JARVIS (BOY) & FRIDAY (GIRL)
  // =========================================================================
  interface AnimatedDiner {
    who: AnimeCharacter;
    root: THREE.Group;
    head: THREE.Mesh;
    arm: THREE.Group;
    noodles: THREE.Mesh;
    faceCanvas: HTMLCanvasElement;
    faceCtx: CanvasRenderingContext2D | null;
    faceTex: THREE.CanvasTexture;
  }

  const diners: AnimatedDiner[] = [];
  const steamPuffs: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];

  const buildDiner = (who: AnimeCharacter, xPos: number) => {
    const root = new THREE.Group();
    root.position.set(xPos, 0, 0.92);

    // Ramen Stool
    const stoolPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.52, 12)), steelMat);
    stoolPole.position.y = 0.26;
    root.add(stoolPole);
    const stoolFoot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 16)), steelMat);
    stoolFoot.position.y = 0.02;
    root.add(stoolFoot);
    const stoolCushion = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.23, 0.23, 0.07, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0x1d4ed8 : 0xbe185d, roughness: 0.65 })),
    );
    stoolCushion.position.y = 0.54;
    stoolCushion.castShadow = true;
    root.add(stoolCushion);

    // Character Torso (Hoodie for Jarvis Boy, Sweater for Friday Girl)
    const jacketColor = who === "jarvis" ? 0x1e3a8a : 0xe11d48;
    const bodyMat = trackMat(new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.65 }));
    const torso = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.18, 0.28, 8, 16)), bodyMat);
    torso.position.y = 0.85;
    torso.castShadow = true;
    root.add(torso);

    // Collar / Scarf accent
    const collar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.12, 0.04, 10, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0x38bdf8 : 0xfde047, roughness: 0.55 })),
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.07;
    root.add(collar);

    // Head with Expressive Animated Anime Face Texture
    const faceCanvas = document.createElement("canvas");
    faceCanvas.width = 256;
    faceCanvas.height = 256;
    const faceCtx = faceCanvas.getContext("2d");
    if (faceCtx) drawAnimeFace(faceCtx, who, false, false, 0);
    const faceTex = trackTex(new THREE.CanvasTexture(faceCanvas));
    faceTex.colorSpace = THREE.SRGBColorSpace;

    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0xffe3cc : 0xffe8d8, roughness: 0.6 }),
    );
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 24, 20)), skinMat);
    head.position.set(0, 1.32, 0);
    head.castShadow = true;
    root.add(head);

    // Front anime face plate facing the counter and visitor camera
    const facePlate = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.31, 0.31)),
      trackMat(new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.55 })),
    );
    facePlate.position.set(0, 0, 0.2);
    head.add(facePlate);

    // Anime Hair Sculpt (Spiky hair cap for Boy, Twin-tails + Ribbon for Girl)
    const hairMat = trackMat(
      new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0x0f172a : 0x4c1d4b, roughness: 0.55 }),
    );
    const hairCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.235, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)), hairMat);
    hairCap.position.y = 0.03;
    hairCap.rotation.x = -0.22;
    head.add(hairCap);

    if (who === "jarvis") {
      // Spiky front/top anime locks
      for (let i = -2; i <= 2; i++) {
        const spike = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.055, 0.16, 8)), hairMat);
        spike.position.set(i * 0.075, 0.21, 0.06);
        spike.rotation.set(0.35, 0, -i * 0.28);
        head.add(spike);
      }
    } else {
      // Cute anime side twin-tails + hair ribbon for Friday!
      [-1, 1].forEach((side) => {
        const tail = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.055, 0.28, 6, 12)), hairMat);
        tail.position.set(side * 0.24, -0.06, -0.04);
        tail.rotation.z = side * 0.24;
        head.add(tail);
        const bow = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.08, 0.05, 0.04)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.35 })),
        );
        bow.position.set(side * 0.21, 0.1, -0.01);
        head.add(bow);
      });
    }

    // Articulated Eating Arm + Chopsticks + Noodle Lift!
    const armPivot = new THREE.Group();
    armPivot.position.set(0.2, 0.96, 0.1);
    const forearm = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.05, 0.22, 6, 10)), bodyMat);
    forearm.position.set(0, -0.08, 0.12);
    forearm.rotation.x = Math.PI / 2.6;
    armPivot.add(forearm);

    const stickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 }));
    [0.015, -0.015].forEach((offset, idx) => {
      const stick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.005, 0.34, 8)), stickMat);
      stick.position.set(offset, -0.04, 0.3);
      stick.rotation.set(Math.PI / 2.2, 0, idx === 0 ? 0.08 : -0.08);
      armPivot.add(stick);
    });

    const noodles = new THREE.Mesh(
      trackGeo(new THREE.TorusKnotGeometry(0.036, 0.012, 20, 6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.45 })),
    );
    noodles.position.set(0, -0.04, 0.42);
    armPivot.add(noodles);
    root.add(armPivot);

    // Floating Clickable Neon Nameplate above Character ("JARVIS" / "FRIDAY")
    const tagTex = trackTex(
      createNeonPlaque(
        who === "jarvis" ? "JARVIS · TALK" : "FRIDAY · TALK",
        "#0f172a",
        who === "jarvis" ? "#38bdf8" : "#f472b6",
        "#ffffff",
      ),
    );
    const tagMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.62, 0.17, 0.03)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: tagTex,
          emissiveMap: tagTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.5,
        }),
      ),
    );
    tagMesh.position.set(0, 1.76, 0);
    root.add(tagMesh);

    // Ramen Bowl Sitting Directly on Counter in Front of Diner!
    const bowlGroup = new THREE.Group();
    bowlGroup.position.set(xPos, 1.02, -0.02);
    const bowlMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.1, 0.13, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: who === "jarvis" ? 0x1e293b : 0x7f1d1d, roughness: 0.35 })),
    );
    bowlMesh.position.y = 0.065;
    bowlMesh.castShadow = true;
    bowlGroup.add(bowlMesh);

    const broth = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.16, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.2, roughness: 0.25 })),
    );
    broth.rotation.x = -Math.PI / 2;
    broth.position.y = 0.125;
    bowlGroup.add(broth);
    scene.add(bowlGroup);

    // Steam spheres rising above each ramen bowl
    const steamMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32 }));
    for (let s = 0; s < 3; s++) {
      const puff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.035 + s * 0.01, 10, 8)), steamMat);
      puff.position.set(xPos + (s - 1) * 0.04, 1.2 + s * 0.12, -0.02);
      scene.add(puff);
      steamPuffs.push({ mesh: puff, baseY: 1.18, phase: s * 1.4 + (who === "friday" ? 1.0 : 0) });
    }

    // Position diners comfortably behind the counter facing visitors (+Z) with bowls right in front of them
    root.position.set(xPos, 0, -0.46);
    root.rotation.y = who === "jarvis" ? 0.14 : -0.14;
    scene.add(root);

    // Register clickable hotspots on character head, torso, and floating nameplate
    [head, facePlate, torso, tagMesh].forEach((m) => {
      hotspots.push({
        mesh: m,
        station: "ramenChat",
        action: "chat",
        speaker: who,
        title: who === "jarvis" ? "Chat & Talk with Jarvis" : "Chat & Talk with Friday",
      });
    });

    diners.push({ who, root, head, arm: armPivot, noodles, faceCanvas, faceCtx, faceTex });
  };

  buildDiner("jarvis", -0.58);
  buildDiner("friday", 0.48);

  // =========================================================================
  // FOREGROUND NEON SIGNPOST (Jesse Zhou style!)
  // =========================================================================
  const postGroup = new THREE.Group();
  postGroup.position.set(-2.35, 0, 1.65);

  const postPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.06, 2.55, 16)), steelMat);
  postPole.position.y = 1.275;
  postPole.castShadow = true;
  postGroup.add(postPole);

  const globeMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.14, 16, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.9 })),
  );
  globeMesh.position.y = 2.6;
  postGroup.add(globeMesh);

  const signDefs: {
    label: string;
    bg: string;
    border: string;
    y: number;
    rotY: number;
    station: StationId;
    action: "os" | "chat";
    osTab?: InteractiveHotspot["osTab"];
    speaker?: AnimeCharacter;
  }[] = [
    { label: "PROJECTS →", bg: "#1e1b4b", border: "#38bdf8", y: 2.15, rotY: 0.35, station: "projects", action: "os", osTab: "projects" },
    { label: "JARVIS & FRIDAY", bg: "#3b0764", border: "#f472b6", y: 1.82, rotY: 0.55, station: "ramenChat", action: "chat", speaker: "jarvis" },
    { label: "ABOUT ME", bg: "#064e3b", border: "#34d399", y: 1.49, rotY: 0.22, station: "about", action: "os", osTab: "about" },
    { label: "CREDENTIALS", bg: "#451a03", border: "#fb923c", y: 1.16, rotY: 0.44, station: "credentials", action: "os", osTab: "credentials" },
  ];

  for (const s of signDefs) {
    const tex = trackTex(createNeonPlaque(s.label, s.bg, s.border, "#ffffff"));
    const sign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.98, 0.22, 0.045)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.45,
        }),
      ),
    );
    sign.position.set(0.35, s.y, 0);
    sign.rotation.y = s.rotY;
    sign.castShadow = true;
    postGroup.add(sign);
    hotspots.push({
      mesh: sign,
      station: s.station,
      action: s.action,
      osTab: s.osTab,
      speaker: s.speaker,
      title: `Open ${s.label.replace(" →", "")}`,
    });
  }
  scene.add(postGroup);

  // =========================================================================
  // RIGHT SIDE PROJECTS VENDING MACHINE (Jesse Zhou inspired!)
  // =========================================================================
  const vendGroup = new THREE.Group();
  vendGroup.position.set(2.35, 0, -0.2);
  vendGroup.rotation.y = -0.45;

  const vendBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.12, 2.35, 0.62)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x171a27, roughness: 0.4, metalness: 0.35 })),
  );
  vendBody.position.y = 1.175;
  vendBody.castShadow = true;
  vendGroup.add(vendBody);

  const vendHeadTex = trackTex(createNeonPlaque("PROJECTS", "#090d16", "#38bdf8", "#38bdf8"));
  const vendHead = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.96, 0.24)),
    trackMat(new THREE.MeshStandardMaterial({ map: vendHeadTex, emissiveMap: vendHeadTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.65 })),
  );
  vendHead.position.set(0, 2.12, 0.315);
  vendGroup.add(vendHead);

  const drinks = [
    { name: "ZenSpace", c: "#22c55e" },
    { name: "FixMate", c: "#38bdf8" },
    { name: "Dev Stack", c: "#f97316" },
    { name: "Fit-Log", c: "#c084fc" },
  ];
  drinks.forEach((d, idx) => {
    const tex = trackTex(createNeonPlaque(d.name, "#0b1120", d.c, d.c));
    const slot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.88, 0.3, 0.04)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.45 })),
    );
    slot.position.set(0, 1.72 - idx * 0.35, 0.315);
    vendGroup.add(slot);
    hotspots.push({
      mesh: slot,
      station: "projects",
      action: "os",
      osTab: "projects",
      title: `Inspect ${d.name}`,
    });
  });
  scene.add(vendGroup);

  // =========================================================================
  // LEFT KITCHEN MONITOR ("Hi, I'm Ifaj.") + WALL CERTIFICATES
  // =========================================================================
  const monTex = trackTex(
    makeCanvasTexture(512, 320, (ctx) => {
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, 512, 320);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 496, 304);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 42px system-ui, sans-serif";
      ctx.fillText("Hi, I'm Ifaj.", 36, 95);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "22px ui-monospace, monospace";
      ctx.fillText("BAIUST CSE · Level 3 Term 2", 36, 145);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "20px system-ui, sans-serif";
      ctx.fillText("Click to inspect About, Stack", 36, 205);
      ctx.fillText("& Education timeline →", 36, 236);
    }),
  );
  const sideMonitor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.12, 0.72, 0.07)),
    trackMat(new THREE.MeshStandardMaterial({ map: monTex, emissiveMap: monTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.45 })),
  );
  sideMonitor.position.set(-1.35, 1.52, -1.55);
  scene.add(sideMonitor);
  hotspots.push({
    mesh: sideMonitor,
    station: "about",
    action: "os",
    osTab: "about",
    title: "About & Education",
  });

  // Left Wall Certificate Plaques
  const texLoader = new THREE.TextureLoader();
  const certImgs = ["/certs/cumilla-trail-ultra-10k.jpg", "/certs/cumilla-15k-run.jpg"];
  const leftWallGroup = new THREE.Group();
  const leftWallMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.16, 2.9, 3.6)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x161822, roughness: 0.88 })),
  );
  leftWallMesh.position.set(-3.35, 1.5, -0.35);
  leftWallGroup.add(leftWallMesh);

  certImgs.forEach((p, idx) => {
    const tex = trackTex(texLoader.load(p));
    tex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.04, 0.72, 1.02)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })),
    );
    plaque.position.set(-3.24, 1.95, -0.95 + idx * 1.15);
    leftWallGroup.add(plaque);
    hotspots.push({
      mesh: plaque,
      station: "credentials",
      action: "os",
      osTab: "credentials",
      title: "View Marathon & BAIUST Certificates",
    });
  });
  scene.add(leftWallGroup);

  // Corner Contact Card Stand on Counter Right
  const contactTex = trackTex(createNeonPlaque("CONTACT · CV", "#1e293b", "#f97316", "#ffffff"));
  const contactStand = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.24, 0.04)),
    trackMat(new THREE.MeshStandardMaterial({ map: contactTex, emissiveMap: contactTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.4 })),
  );
  contactStand.position.set(1.1, 1.13, 0.16);
  contactStand.rotation.set(-0.2, -0.35, 0);
  scene.add(contactStand);
  hotspots.push({
    mesh: contactStand,
    station: "contact",
    action: "os",
    osTab: "contact",
    title: "Contact & Printable CV",
  });

  // Subtle ambient night dust/ember sparks
  const pCount = 54;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 7.2;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 3.2;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
  }
  const pGeo = trackGeo(new THREE.BufferGeometry());
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = trackMat(new THREE.PointsMaterial({ color: 0xfb923c, size: 0.045, transparent: true, opacity: 0.65 }));
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let talkingSpeaker: AnimeCharacter | null = null;
  let lastFaceTick = -1;

  const setTheme = (theme: RoomTheme) => {
    if (theme === "night") {
      scene.background = new THREE.Color(0x090b12);
      floorMat.color.setHex(0x11131d);
      hemi.intensity = 0.62;
      keyLight.intensity = 0.85;
      shopWarmLight.intensity = 3.8;
      neonPinkLight.intensity = 2.8;
      neonCyanLight.intensity = 2.6;
      pMat.opacity = 0.65;
    } else {
      scene.background = new THREE.Color(0xeae6dc);
      floorMat.color.setHex(0xded9cd);
      hemi.intensity = 1.25;
      keyLight.intensity = 1.45;
      shopWarmLight.intensity = 1.8;
      neonPinkLight.intensity = 0.9;
      neonCyanLight.intensity = 0.9;
      pMat.opacity = 0.3;
    }
  };

  setTheme("night");

  const setTalkingSpeaker = (speaker: AnimeCharacter | null) => {
    talkingSpeaker = speaker;
    lastFaceTick = -1;
  };

  const update = (elapsed: number, delta: number) => {
    // Rotate rooftop hologram + sway paper lanterns
    holoRing.rotation.y += delta * 0.95;
    holoRing.rotation.x += delta * 0.4;
    particles.rotation.y += delta * 0.03;

    lanterns.forEach((l, idx) => {
      l.rotation.z = Math.sin(elapsed * 1.6 + idx * 1.5) * 0.08;
    });

    // Animate rising ramen steam
    for (const s of steamPuffs) {
      const cycle = ((elapsed * 0.55 + s.phase) % 1);
      s.mesh.position.y = s.baseY + cycle * 0.42;
      s.mesh.scale.setScalar(0.8 + Math.sin(cycle * Math.PI) * 0.5);
    }

    // Animate Jarvis & Friday eating ramen + blinking + talking mouth!
    const faceTick = Math.floor(elapsed * 8);
    const shouldRedrawFace = faceTick !== lastFaceTick;
    if (shouldRedrawFace) lastFaceTick = faceTick;

    diners.forEach((d, idx) => {
      const eatPhase = elapsed * 2.4 + idx * 1.7;
      // Lift chopsticks & noodles smoothly from bowl toward mouth
      const lift = (Math.sin(eatPhase) + 1) * 0.5; // 0..1
      d.arm.rotation.x = -0.15 - lift * 0.55;
      d.head.rotation.x = 0.08 - lift * 0.14;
      d.head.rotation.y = Math.sin(elapsed * 0.9 + idx * 2.2) * 0.1;

      const isTalking = talkingSpeaker === d.who;
      if (isTalking) {
        d.root.position.y = Math.abs(Math.sin(elapsed * 7)) * 0.03;
      } else {
        d.root.position.y = 0;
      }

      if (shouldRedrawFace && d.faceCtx) {
        const blink = Math.floor(elapsed * 1.1 + idx * 1.9) % 5 === 0 && (elapsed * 1.1 + idx * 1.9) % 1 < 0.14;
        drawAnimeFace(d.faceCtx, d.who, blink, isTalking, elapsed);
        d.faceTex.needsUpdate = true;
      }
    });
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { scene, hotspots, setTheme, setTalkingSpeaker, update, dispose };
}
