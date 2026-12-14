import * as THREE from "three";

export type StationId = "overview" | "monitor" | "projects" | "about" | "certificates" | "contact";
export type RoomTheme = "studio" | "night";

export interface StationPreset {
  id: StationId;
  label: string;
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
}

export const STATION_PRESETS: Record<StationId, StationPreset> = {
  overview: {
    id: "overview",
    label: "Room Overview",
    cameraPos: [4.6, 3.35, 5.2],
    lookAt: [0, 1.05, -0.2],
  },
  monitor: {
    id: "monitor",
    label: "IfajOS Monitor",
    cameraPos: [0, 1.62, 1.55],
    lookAt: [0, 1.56, -0.58],
  },
  projects: {
    id: "projects",
    label: "Projects Rack",
    cameraPos: [2.0, 1.8, 1.55],
    lookAt: [2.05, 1.48, -0.8],
  },
  about: {
    id: "about",
    label: "About & Desk",
    cameraPos: [-0.85, 1.75, 1.35],
    lookAt: [-1.18, 1.32, -0.35],
  },
  certificates: {
    id: "certificates",
    label: "Wall Gallery",
    cameraPos: [-0.6, 2.15, 0.95],
    lookAt: [-2.85, 2.05, -0.35],
  },
  contact: {
    id: "contact",
    label: "Contact Desk",
    cameraPos: [1.45, 1.7, 1.45],
    lookAt: [1.15, 1.18, 0.05],
  },
};

export interface InteractiveHotspot {
  mesh: THREE.Object3D;
  station: StationId;
  title: string;
  osTab?: "about" | "projects" | "stack" | "education" | "credentials" | "contact";
}

export interface StudioSceneHandle {
  scene: THREE.Scene;
  hotspots: InteractiveHotspot[];
  setTheme: (theme: RoomTheme) => void;
  update: (elapsed: number, delta: number) => void;
  dispose: () => void;
}

function makeTextTexture(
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

function createSignTexture(label: string, bg: string, fg: string): THREE.CanvasTexture {
  return makeTextTexture(512, 128, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = fg;
    ctx.font = "bold 46px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 256, 66);
  });
}

function drawMonitorOs(ctx: CanvasRenderingContext2D, tick: number) {
  // Retro-modern desktop background
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#101622");
  grad.addColorStop(1, "#0b0f17");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 800, 512);

  // Subtle grid inside OS desktop
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 800; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y < 512; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(800, y);
    ctx.stroke();
  }

  // Top OS taskbar
  ctx.fillStyle = "#182030";
  ctx.fillRect(0, 0, 800, 42);
  ctx.fillStyle = "#fb923c";
  ctx.fillRect(14, 11, 20, 20);
  ctx.fillStyle = "#f1efe9";
  ctx.font = "bold 18px ui-monospace, monospace";
  ctx.fillText("IfajOS v1.0", 46, 27);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "15px ui-monospace, monospace";
  ctx.fillText("BAIUST · CSE 3-2", 620, 27);

  // Active showcase window
  ctx.fillStyle = "#171d29";
  ctx.fillRect(58, 72, 684, 376);
  ctx.strokeStyle = "rgba(251, 146, 60, 0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 72, 684, 376);

  // Window title bar
  ctx.fillStyle = "#222b3d";
  ctx.fillRect(58, 72, 684, 38);
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.arc(82, 91, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 16px ui-monospace, monospace";
  ctx.fillText("Nesar Uddin Ifaj — Interactive Showcase", 104, 96);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 36px system-ui, sans-serif";
  ctx.fillText("Click Monitor to Open Desktop", 92, 170);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "19px system-ui, sans-serif";
  ctx.fillText("Explore ZenSpace, FixMate, Engineering Stack, Certificates & CV", 92, 210);

  // Mini feature cards inside CRT texture
  const boxes = [
    { title: "01 Projects", sub: "ZenSpace · FixMate", color: "#ea580c" },
    { title: "02 Stack", sub: "Next.js · Django", color: "#3b82f6" },
    { title: "03 Credentials", sub: "Marathons & BAIUST", color: "#10b981" },
  ];
  boxes.forEach((b, idx) => {
    const bx = 92 + idx * 210;
    ctx.fillStyle = "#101520";
    ctx.fillRect(bx, 250, 192, 130);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, 250, 192, 130);
    ctx.fillStyle = b.color;
    ctx.fillRect(bx, 250, 192, 8);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 20px ui-monospace, monospace";
    ctx.fillText(b.title, bx + 16, 298);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillText(b.sub, bx + 16, 334);
  });

  // Blinking terminal prompt
  const blink = Math.floor(tick * 2) % 2 === 0;
  ctx.fillStyle = "#34d399";
  ctx.font = "16px ui-monospace, monospace";
  ctx.fillText(`> status: ready — click monitor or signpost${blink ? "_" : " "}`, 92, 420);
}

export function buildStudioScene(): StudioSceneHandle {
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

  // Lights
  const hemi = new THREE.HemisphereLight(0xfff7ed, 0x3f434a, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff8ed, 1.5);
  keyLight.position.set(4.5, 7, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 4.5;
  keyLight.shadow.camera.bottom = -4.5;
  scene.add(keyLight);

  const deskLampLight = new THREE.PointLight(0xffb677, 2.2, 6.5, 1.5);
  deskLampLight.position.set(-1.3, 1.9, -0.35);
  scene.add(deskLampLight);

  const screenGlow = new THREE.PointLight(0xfb923c, 1.1, 4.2, 1.6);
  screenGlow.position.set(0, 1.58, -0.1);
  scene.add(screenGlow);

  const rackGlow = new THREE.PointLight(0x38bdf8, 1.4, 4.5, 1.6);
  rackGlow.position.set(2.05, 1.6, -0.35);
  scene.add(rackGlow);

  // Room Stage (Floor + Studio L-Wall)
  const floorMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe3dfd4, roughness: 0.9 }));
  const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 0.22, 6.4)), floorMat);
  floor.position.set(0, -0.11, 0.2);
  floor.receiveShadow = true;
  scene.add(floor);

  const rugMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x333742, roughness: 0.95 }));
  const rug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.025, 3.2)), rugMat);
  rug.position.set(0.1, 0.013, 0.35);
  rug.receiveShadow = true;
  scene.add(rug);

  const wallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xedeae0, roughness: 0.92 }));
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 3.8, 0.18)), wallMat);
  backWall.position.set(0, 1.9, -2.9);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 3.8, 6.4)), wallMat);
  leftWall.position.set(-3.51, 1.9, 0.2);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  // Back wall studio marquee plaque ("IFAJ // STUDIO")
  const bannerTex = trackTex(
    makeTextTexture(768, 160, (ctx) => {
      ctx.fillStyle = "#16181f";
      ctx.fillRect(0, 0, 768, 160);
      ctx.strokeStyle = "#b84a27";
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 752, 144);
      ctx.fillStyle = "#f6f5f0";
      ctx.font = "bold 56px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("NESAR UDDIN IFAJ", 384, 62);
      ctx.fillStyle = "#fb923c";
      ctx.font = "28px ui-monospace, monospace";
      ctx.fillText("FULL-STACK STUDIO · CSE 3-2", 384, 118);
    }),
  );
  const bannerMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.7, 0.56, 0.08)),
    trackMat(new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.35 })),
  );
  bannerMesh.position.set(0, 2.72, -2.77);
  scene.add(bannerMesh);

  // Wooden Studio Desk
  const deskGroup = new THREE.Group();
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb68253, roughness: 0.65 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e2128, roughness: 0.4, metalness: 0.55 }));

  const deskTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.15, 0.09, 1.35)), woodMat);
  deskTop.position.set(0, 0.94, -0.45);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  // Dark leather desk mat
  const matMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.72, 0.015, 0.72)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.85 })),
  );
  matMesh.position.set(0, 0.992, -0.32);
  matMesh.receiveShadow = true;
  deskGroup.add(matMesh);

  // Steel desk legs
  [
    [-1.42, -1.0],
    [1.42, -1.0],
    [-1.42, 0.1],
    [1.42, 0.1],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.92, 0.08)), steelMat);
    leg.position.set(lx, 0.46, lz);
    leg.castShadow = true;
    deskGroup.add(leg);
  });
  scene.add(deskGroup);

  // Studio Monitor (Henry Heffernan style focal OS display)
  const monGroup = new THREE.Group();
  monGroup.position.set(0, 0.99, -0.62);

  const standBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.03, 24)), steelMat);
  standBase.position.set(0, 0.015, 0);
  monGroup.add(standBase);

  const standNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.35, 0.07)), steelMat);
  standNeck.position.set(0, 0.18, -0.05);
  monGroup.add(standNeck);

  const bezelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22252d, roughness: 0.45, metalness: 0.25 }));
  const bezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 0.98, 0.07)), bezelMat);
  bezel.position.set(0, 0.62, 0.02);
  bezel.castShadow = true;
  monGroup.add(bezel);

  // Live dynamic OS screen texture
  const monCanvas = document.createElement("canvas");
  monCanvas.width = 800;
  monCanvas.height = 512;
  const monCtx = monCanvas.getContext("2d");
  if (monCtx) drawMonitorOs(monCtx, 0);
  const monTex = trackTex(new THREE.CanvasTexture(monCanvas));
  monTex.colorSpace = THREE.SRGBColorSpace;
  monTex.anisotropy = 4;

  const screenMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.44, 0.88)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: monTex,
        emissiveMap: monTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.45,
        roughness: 0.2,
      }),
    ),
  );
  screenMesh.position.set(0, 0.62, 0.058);
  monGroup.add(screenMesh);
  scene.add(monGroup);

  hotspots.push({
    mesh: screenMesh,
    station: "monitor",
    title: "Open IfajOS Monitor",
    osTab: "projects",
  });
  hotspots.push({ mesh: bezel, station: "monitor", title: "Open IfajOS Monitor", osTab: "projects" });

  // Mechanical keyboard + mouse + coffee mug
  const kbBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.66, 0.03, 0.24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x282c34, roughness: 0.5 })),
  );
  kbBase.position.set(-0.08, 1.015, -0.22);
  kbBase.castShadow = true;
  scene.add(kbBase);

  const keyRowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xede9de, roughness: 0.6 }));
  const keyAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb84a27, roughness: 0.5 }));
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      const cap = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.048, 0.016, 0.048)),
        col === 0 && row === 0 ? keyAccentMat : keyRowMat,
      );
      cap.position.set(-0.34 + col * 0.058, 1.036, -0.29 + row * 0.064);
      scene.add(cap);
    }
  }

  const mouseMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.04, 0.17)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x2a2e37, roughness: 0.4 })),
  );
  mouseMesh.position.set(0.42, 1.018, -0.21);
  mouseMesh.castShadow = true;
  scene.add(mouseMesh);

  // Ceramic coffee mug
  const mug = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.062, 0.056, 0.13, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.35 })),
  );
  mug.position.set(0.68, 1.055, -0.35);
  mug.castShadow = true;
  scene.add(mug);

  // Framed Portrait on Left Desk Side (#about hotspot)
  const texLoader = new THREE.TextureLoader();
  const portraitTex = trackTex(texLoader.load("/images/ifaj-portrait.jpg"));
  portraitTex.colorSpace = THREE.SRGBColorSpace;

  const portraitGroup = new THREE.Group();
  portraitGroup.position.set(-1.14, 1.24, -0.38);
  portraitGroup.rotation.y = 0.36;

  const frameBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.42, 0.52, 0.04)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1d1f24, roughness: 0.5 })),
  );
  frameBox.castShadow = true;
  portraitGroup.add(frameBox);

  const photoPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.36, 0.45)),
    trackMat(new THREE.MeshStandardMaterial({ map: portraitTex, roughness: 0.5 })),
  );
  photoPlane.position.z = 0.022;
  portraitGroup.add(photoPlane);
  scene.add(portraitGroup);

  hotspots.push({
    mesh: photoPlane,
    station: "about",
    title: "About Nesar Uddin Ifaj",
    osTab: "about",
  });

  // Desk Lamp (warm glow)
  const lampBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 20)), steelMat);
  lampBase.position.set(-1.32, 1.0, -0.78);
  scene.add(lampBase);
  const lampArm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 12)), steelMat);
  lampArm.position.set(-1.32, 1.29, -0.78);
  scene.add(lampArm);
  const lampShade = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.16, 0.19, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xb84a27, roughness: 0.45 })),
  );
  lampShade.position.set(-1.2, 1.56, -0.66);
  lampShade.rotation.set(0.45, 0, -0.35);
  scene.add(lampShade);

  // Ergonomic Chair
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.05, 0, 0.72);
  chairGroup.rotation.y = 0.18;
  const chairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: 0.75 }));
  const chairPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 12)), steelMat);
  chairPole.position.y = 0.35;
  chairGroup.add(chairPole);
  const chairBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 5)), steelMat);
  chairBase.position.y = 0.1;
  chairGroup.add(chairBase);
  const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.09, 0.56)), chairMat);
  seat.position.y = 0.62;
  seat.castShadow = true;
  chairGroup.add(seat);
  const backRest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.72, 0.08)), chairMat);
  backRest.position.set(0, 1.02, 0.25);
  backRest.castShadow = true;
  chairGroup.add(backRest);
  scene.add(chairGroup);

  // Foreground Clickable Signpost (Jesse Zhou style!)
  const postGroup = new THREE.Group();
  postGroup.position.set(-2.12, 0, 1.48);

  const postPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.055, 2.35, 16)), steelMat);
  postPole.position.y = 1.175;
  postPole.castShadow = true;
  postGroup.add(postPole);

  const postFinial = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.09, 16, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xffd29d, emissive: 0xff9f45, emissiveIntensity: 0.7 })),
  );
  postFinial.position.y = 2.38;
  postGroup.add(postFinial);

  const signs: { label: string; bg: string; y: number; rotY: number; station: StationId; osTab: InteractiveHotspot["osTab"] }[] = [
    { label: "PROJECTS →", bg: "#b84a27", y: 2.02, rotY: 0.35, station: "projects", osTab: "projects" },
    { label: "ABOUT ME", bg: "#2b59c3", y: 1.72, rotY: 0.55, station: "about", osTab: "about" },
    { label: "CREDENTIALS", bg: "#2a7b5c", y: 1.42, rotY: 0.22, station: "certificates", osTab: "credentials" },
    { label: "CONTACT ME", bg: "#c27820", y: 1.12, rotY: 0.48, station: "contact", osTab: "contact" },
  ];

  for (const s of signs) {
    const tex = trackTex(createSignTexture(s.label, s.bg, "#ffffff"));
    const signMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.92, 0.21, 0.045)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.18,
          roughness: 0.35,
        }),
      ),
    );
    signMesh.position.set(0.32, s.y, 0);
    signMesh.rotation.y = s.rotY;
    signMesh.castShadow = true;
    postGroup.add(signMesh);
    hotspots.push({
      mesh: signMesh,
      station: s.station,
      title: `Go to ${s.label.replace(" →", "")}`,
      osTab: s.osTab,
    });
  }
  scene.add(postGroup);

  // Right Side Projects Showcase Rack (#projects hotspot, Jesse Zhou inspired glowing showcase)
  const rackGroup = new THREE.Group();
  rackGroup.position.set(2.1, 0, -0.75);
  rackGroup.rotation.y = -0.38;

  const rackBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.95, 2.15, 0.42)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x181b22, roughness: 0.45, metalness: 0.35 })),
  );
  rackBody.position.y = 1.075;
  rackBody.castShadow = true;
  rackGroup.add(rackBody);

  const rackHeaderTex = trackTex(createSignTexture("PROJECTS", "#0f172a", "#38bdf8"));
  const rackHeader = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.84, 0.2)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: rackHeaderTex,
        emissiveMap: rackHeaderTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.45,
      }),
    ),
  );
  rackHeader.position.set(0, 1.98, 0.215);
  rackGroup.add(rackHeader);

  const cartridges = [
    { name: "ZenSpace", color: "#22c55e" },
    { name: "FixMate", color: "#38bdf8" },
    { name: "Dev Stack", color: "#f97316" },
    { name: "Fit-Log", color: "#a855f7" },
  ];
  cartridges.forEach((c, idx) => {
    const cTex = trackTex(createSignTexture(c.name, "#0b1120", c.color));
    const tile = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.76, 0.28, 0.04)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: cTex,
          emissiveMap: cTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.35,
          roughness: 0.3,
        }),
      ),
    );
    tile.position.set(0, 1.62 - idx * 0.34, 0.215);
    rackGroup.add(tile);
    hotspots.push({
      mesh: tile,
      station: "projects",
      title: `Inspect ${c.name} Project`,
      osTab: "projects",
    });
  });
  scene.add(rackGroup);

  // Left Wall Marathon & Certificate Gallery (#certificates hotspot)
  const boardMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 1.55, 2.35)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x272932, roughness: 0.85 })),
  );
  boardMesh.position.set(-3.4, 2.02, -0.35);
  scene.add(boardMesh);

  const certPaths = ["/certs/cumilla-trail-ultra-10k.jpg", "/certs/cumilla-15k-run.jpg"];
  certPaths.forEach((path, idx) => {
    const cTex = trackTex(texLoader.load(path));
    cTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.03, 0.72, 1.0)),
      trackMat(new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.45 })),
    );
    plaque.position.set(-3.36, 2.04, -0.92 + idx * 1.12);
    scene.add(plaque);
    hotspots.push({
      mesh: plaque,
      station: "certificates",
      title: "View Certificates & Races",
      osTab: "credentials",
    });
  });

  // Desk Contact Card Stand (#contact hotspot)
  const contactTex = trackTex(
    makeTextTexture(320, 200, (ctx) => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 320, 200);
      ctx.fillStyle = "#b84a27";
      ctx.fillRect(0, 0, 320, 42);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px ui-monospace, monospace";
      ctx.fillText("CONTACT · CV", 22, 28);
      ctx.fillStyle = "#141517";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText("Nesar Uddin Ifaj", 22, 85);
      ctx.fillStyle = "#4b5563";
      ctx.font = "16px ui-monospace, monospace";
      ctx.fillText("nesaruddinifaj@gmail.com", 22, 122);
      ctx.fillText("+880 1768-175557", 22, 152);
    }),
  );
  const contactStand = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.38, 0.25, 0.03)),
    trackMat(new THREE.MeshStandardMaterial({ map: contactTex, roughness: 0.35 })),
  );
  contactStand.position.set(1.12, 1.12, -0.1);
  contactStand.rotation.set(-0.22, -0.45, 0);
  contactStand.castShadow = true;
  scene.add(contactStand);
  hotspots.push({
    mesh: contactStand,
    station: "contact",
    title: "Open Contact & CV",
    osTab: "contact",
  });

  // Potted Plant (Organic layered leaves, zero blocky cubes)
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-2.65, 0, -2.05);
  const pot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.17, 0.42, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xc26c48, roughness: 0.7 })),
  );
  pot.position.y = 0.21;
  pot.castShadow = true;
  plantGroup.add(pot);

  const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b7a57, roughness: 0.6, side: THREE.DoubleSide }));
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const leaf = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 8)), leafMat);
    leaf.scale.set(0.55, 1.5, 0.25);
    leaf.position.set(Math.cos(angle) * 0.16, 0.56 + (i % 3) * 0.1, Math.sin(angle) * 0.16);
    leaf.rotation.set(0.45, -angle, 0.35);
    leaf.castShadow = true;
    plantGroup.add(leaf);
  }
  scene.add(plantGroup);

  // Subtle drifting ambient dust/glow particles
  const particleCount = 48;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 6.0;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 2.8;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 5.0;
  }
  const pGeo = trackGeo(new THREE.BufferGeometry());
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = trackMat(
    new THREE.PointsMaterial({ color: 0xfb923c, size: 0.045, transparent: true, opacity: 0.55 }),
  );
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let lastDrawSec = -1;

  const setTheme = (theme: RoomTheme) => {
    if (theme === "studio") {
      scene.background = new THREE.Color(0xebe8df);
      floorMat.color.setHex(0xe3dfd4);
      wallMat.color.setHex(0xf3f1ea);
      hemi.intensity = 1.1;
      keyLight.intensity = 1.45;
      deskLampLight.intensity = 1.6;
      rackGlow.intensity = 0.9;
      pMat.opacity = 0.35;
    } else {
      scene.background = new THREE.Color(0x0c0f17);
      floorMat.color.setHex(0x161923);
      wallMat.color.setHex(0x131620);
      hemi.intensity = 0.42;
      keyLight.intensity = 0.48;
      deskLampLight.intensity = 3.1;
      rackGlow.intensity = 2.4;
      pMat.opacity = 0.72;
    }
  };

  setTheme("studio");

  const update = (elapsed: number, delta: number) => {
    // Refresh live cursor on CRT monitor canvas at ~2fps cleanly
    const sec = Math.floor(elapsed * 2);
    if (sec !== lastDrawSec && monCtx) {
      lastDrawSec = sec;
      drawMonitorOs(monCtx, elapsed);
      monTex.needsUpdate = true;
    }

    // Gentle drift of ambient particles + slow pulse on finial orb
    particles.rotation.y += delta * 0.04;
    postFinial.scale.setScalar(1 + Math.sin(elapsed * 2.5) * 0.05);
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { scene, hotspots, setTheme, update, dispose };
}
