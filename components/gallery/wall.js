import * as THREE from "three";

/* An endless wall of screens, bent like the inside of a sphere.
   Drag it any way you like: every column wraps round on itself. */

const Z = 10, FOV = 40, RATIO = 1.6;
const WIDTHS = [1.32, 0.9, 1.1, 0.84, 1.22, 0.96];
const wrap = (v, n) => ((((v + n / 2) % n) + n) % n) - n / 2;
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

const VERT = `
uniform float uBend; varying vec2 vUv;
void main(){
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  w.z += uBend * dot(w.xy, w.xy);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = `
uniform sampler2D uMap; uniform float uShow, uAlpha, uWide; varying vec2 vUv;
void main(){
  vec2 size = vec2(uWide, uWide / ${RATIO.toFixed(1)});
  vec2 q = abs(vUv - 0.5) * size - size * 0.5 + 0.035;
  float d = length(max(q, 0.0)) - 0.035;
  float edge = 1.0 - smoothstep(-fwidth(d), fwidth(d) * 0.5, d);
  vec3 c = mix(vec3(0.765, 0.765, 0.753), texture2D(uMap, vUv).rgb, uShow);
  gl_FragColor = vec4(c, edge * uAlpha);
}`;

/* spread each project's screens over the whole wall, so neighbours differ */
function spread(items) {
  const n = {}, k = {};
  items.forEach((i) => (n[i.work.id] = (n[i.work.id] || 0) + 1));
  return items
    .map((item, i) => {
      const at = (k[item.work.id] = (k[item.work.id] ?? -1) + 1);
      return { item, p: (at + ((i * 0.618) % 1)) / n[item.work.id] };
    })
    .sort((a, b) => a.p - b.p)
    .map((x) => x.item);
}

export function createWall(canvas, { small, calm, first, onHover, onOpen }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  const geo = new THREE.PlaneGeometry(1, 1 / RATIO, 14, 10);
  const blank = new THREE.DataTexture(new Uint8Array([195, 195, 192, 255]), 1, 1);
  blank.needsUpdate = true;
  const bend = { value: 0.034 };
  const H = 2 * Z * Math.tan((FOV * Math.PI) / 360);
  let W = H, vw = 1, vh = 1, unit = 1;

  const maps = new Map(); // src -> { tex, state }
  const uploads = [];
  let loading = 0, dead = false;
  const load = (src) => {
    const rec = { tex: null, ready: false };
    maps.set(src, rec);
    loading++;
    fetch(src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${src}: ${r.status}`))))
      .then((b) => createImageBitmap(b, { imageOrientation: "flipY", colorSpaceConversion: "none" }))
      .then((bmp) => {
        if (dead) return bmp.close();
        const t = new THREE.Texture(bmp);
        t.flipY = false;
        finish(t);
        rec.tex = t;
        uploads.push(rec);
      })
      .catch((e) => console.error("Gallery image failed:", e))
      .finally(() => loading--);
  };
  const finish = (t) => {
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
  };

  let tiles = [], cols = [], totalW = 1, born = 0, gone = 0, next = null, title = null, list = [];
  const pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, ptr = { x: 0, y: 0 };

  const drawTitle = ({ heading, count, hint }) => {
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 750;
    const g = c.getContext("2d"), family = getComputedStyle(document.body).fontFamily;
    g.fillStyle = "#161719";
    g.fillRect(0, 0, 1200, 750);
    g.fillStyle = "#fff";
    if ("fontStretch" in g) g.fontStretch = "semi-expanded";
    if ("letterSpacing" in g) g.letterSpacing = "-5px";
    let size = 158, lines;
    do {
      size -= 6;
      g.font = `580 ${size}px ${family}`;
      lines = [""];
      for (const w of heading.split(" ")) {
        const t = `${lines[lines.length - 1]} ${w}`.trim();
        if (g.measureText(t).width > 1060) lines.push(w);
        else lines[lines.length - 1] = t;
      }
    } while ((lines.length > 2 || lines.some((l) => g.measureText(l).width > 1060)) && size > 60);
    lines.forEach((l, i) => g.fillText(l, 66, 70 + size * 0.8 + i * size));
    if ("letterSpacing" in g) g.letterSpacing = "-0.5px";
    g.font = `480 46px ${family}`;
    g.fillText(count, 70, 614);
    g.fillStyle = "rgba(255,255,255,.7)";
    g.fillText(hint, 70, 676);
    const t = new THREE.CanvasTexture(c);
    finish(t);
    return t;
  };

  const clear = () => {
    tiles.forEach((t) => { scene.remove(t.mesh); t.mesh.material.dispose(); });
    tiles = [];
  };

  const build = () => {
    clear();
    unit = small ? W * 0.68 : Math.max(W * 0.225, H * 0.36);
    const gap = small ? 0.12 : 0.15;
    // enough columns to pass both edges, enough rows to pass top and bottom
    const need = Math.ceil((W * 1.25) / unit) + 2;
    const n = Math.max(need, Math.min(WIDTHS.length * 2, Math.round(Math.sqrt(list.length * 0.9))));
    let items = spread(list);
    const rows = Math.ceil((H * 1.5) / (unit / RATIO)) + 1;
    const once = items;
    while (items.length < n * rows) items = items.concat(once.slice(3), once.slice(0, 3));
    cols = [];
    let x = 0;
    for (let i = 0; i < n; i++) {
      const w = unit * (small ? 1 : WIDTHS[i % WIDTHS.length]);
      cols.push({ x: x + w / 2, w, h: 0, off: ((i * 0.37) % 1) * unit });
      x += w + gap;
    }
    totalW = x;
    const mid = Math.floor(n / 2);
    cols[mid].off = 0;
    const add = (item, col) => {
      const h = col.w / RATIO;
      const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
        uniforms: { uBend: bend, uMap: { value: blank }, uShow: { value: 0 }, uAlpha: { value: 0 }, uWide: { value: col.w } },
      }));
      mesh.frustumCulled = false;
      scene.add(mesh);
      tiles.push({ item, col, y: col.h + h / 2 + col.off, h, mesh, up: 0, show: 0, x: 0, py: 0 });
      col.h += h + gap;
    };
    add(null, cols[mid]);
    const home = tiles[0];
    if (home) {
      home.mesh.material.uniforms.uMap.value = title;
      home.show = 1;
    }
    items.forEach((item) => add(item, cols.reduce((a, b) => (b.h < a.h - 0.01 ? b : a))));
    // every slot has the same shape, so the opening view can be hand-picked
    const near = (t) => Math.hypot(wrap(t.col.x - home.col.x, totalW), wrap(t.y - home.y, t.col.h) * 1.2);
    const slots = tiles.slice(1).sort((a, b) => near(a) - near(b));
    slots.slice(0, first.length).forEach((slot, i) => {
      const from = slots.find((t, j) => j >= i && t.item.key.endsWith(`/${first[i]}.webp`));
      if (from) [slot.item, from.item] = [from.item, slot.item];
    });
    pos.x = -home.col.x;
    pos.y = -home.y;
    vel.x = vel.y = 0;
    born = clock;
  };

  const resize = () => {
    vw = canvas.clientWidth || 1;
    vh = canvas.clientHeight || 1;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    const was = W;
    W = H * camera.aspect;
    if (list.length && Math.abs(was - W) > 0.05) build();
  };

  /* the same bend as the shader, so clicks land where the eye sees the tile */
  const v = new THREE.Vector3();
  const project = (x, y, z) => {
    v.set(x, y, z + bend.value * (x * x + y * y)).project(camera);
    return [((v.x + 1) / 2) * vw, ((1 - v.y) / 2) * vh];
  };
  const box = (t) => {
    const w = (t.col.w / 2) * t.mesh.scale.x / t.col.w, h = w / RATIO, z = t.mesh.position.z;
    const p = [[-w, h], [w, h], [w, -h], [-w, -h]].map(([a, b]) => project(t.x + a, t.py + b, z));
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    const left = Math.min(...xs), top = Math.min(...ys);
    return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
  };
  const at = (px, py) => {
    let best = null, near = 1e9;
    for (const t of tiles) {
      if (!t.mesh.visible || !t.item) continue;
      const b = box(t);
      if (px < b.left || px > b.left + b.width || py < b.top || py > b.top + b.height) continue;
      const d = Math.hypot(px - b.left - b.width / 2, py - b.top - b.height / 2);
      if (d < near) { near = d; best = t; }
    }
    return best;
  };

  // ---- input ----
  let drag = null, hot = null, idle = 0, clock = 0, zoom = 0, inside = false;
  const mouse = { x: 0, y: 0 };
  const per = () => H / vh;
  const setHot = (t) => {
    if (t === hot) return;
    hot = t;
    canvas.style.cursor = drag?.far ? "grabbing" : t ? "pointer" : "grab";
    onHover(t ? t.item : null);
  };
  const local = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const open = (t) => t && onOpen(t.item, box(t));
  const down = (e) => {
    if (e.button) return;
    const [x, y] = local(e);
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x, y, sx: x, sy: y, far: false, t: performance.now() };
    vel.x = vel.y = 0;
    idle = 0;
  };
  const move = (e) => {
    const [x, y] = local(e);
    mouse.x = x; mouse.y = y; inside = e.pointerType === "mouse";
    aim.x = (x / vw) * 2 - 1;
    aim.y = 1 - (y / vh) * 2;
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.far && Math.hypot(x - drag.sx, y - drag.sy) > 6) { drag.far = true; setHot(null); canvas.style.cursor = "grabbing"; }
    if (drag.far) {
      const now = performance.now(), dt = Math.max(8, now - drag.t) / 1000;
      const dx = (x - drag.x) * per(), dy = -(y - drag.y) * per();
      pos.x += dx; pos.y += dy;
      vel.x += (dx / dt - vel.x) * 0.45;
      vel.y += (dy / dt - vel.y) * 0.45;
      drag.t = now;
    }
    drag.x = x; drag.y = y;
    idle = 0;
  };
  const up = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const was = drag;
    drag = null;
    canvas.style.cursor = "grab";
    if (e.type === "pointercancel") return;
    if (!was.far) open(at(was.x, was.y));
    else if (calm || performance.now() - was.t > 90) vel.x = vel.y = 0;
  };
  const leave = () => { inside = false; setHot(null); };
  const wheel = (e) => {
    e.preventDefault();
    const k = e.deltaMode === 1 ? 18 : 1, sideways = e.shiftKey && !e.deltaX;
    const dx = (sideways ? e.deltaY : e.deltaX) * k, dy = (sideways ? 0 : e.deltaY) * k;
    if (calm) { pos.x -= dx * per(); pos.y += dy * per(); }
    else { vel.x -= dx * per() * 5; vel.y += dy * per() * 5; }
    idle = 0;
  };
  const key = (e) => {
    const step = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) {
      e.preventDefault();
      if (calm) { pos.x += step[0] * unit * 0.6; pos.y += step[1] * unit * 0.6; }
      else { vel.x += step[0] * 7; vel.y += step[1] * 7; }
      idle = 0;
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      let best = null, near = 1e9;
      for (const t of tiles) if (t.item && t.mesh.visible) { const d = Math.hypot(t.x, t.py); if (d < near) { near = d; best = t; } }
      open(best);
    }
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("wheel", wheel, { passive: false });
  canvas.addEventListener("keydown", key);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---- frame ----
  let raf = 0, prev = performance.now(), paused = false;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
    prev = now;
    if (paused || !tiles.length) return;
    clock += dt;
    idle += dt;

    if (!drag) {
      const drift = calm || hot || idle < 2.2 ? 0 : Math.min(1, (idle - 2.2) / 2);
      const k = 1 - Math.exp(-dt * 3.2);
      vel.x += (-0.2 * drift - vel.x) * k;
      vel.y += (0.13 * drift - vel.y) * k;
      const top = Math.hypot(vel.x, vel.y);
      if (top > 34) { vel.x *= 34 / top; vel.y *= 34 / top; }
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;
    } else if (performance.now() - drag.t > 60) vel.x = vel.y = 0;

    // moving fast pulls you back and bends the wall harder
    const speed = calm ? 0 : Math.min(1, Math.hypot(vel.x, vel.y) / 16);
    zoom += ((drag?.far ? 0.25 : 0) + speed * 0.9 - zoom) * (1 - Math.exp(-dt * 5));
    bend.value = 0.034 + zoom * 0.016;
    if (!calm) {
      ptr.x += (aim.x - ptr.x) * (1 - Math.exp(-dt * 3));
      ptr.y += (aim.y - ptr.y) * (1 - Math.exp(-dt * 3));
    }
    camera.position.set(ptr.x * 0.22, ptr.y * 0.16, Z + zoom * 1.5);
    camera.lookAt(ptr.x * 0.05, ptr.y * 0.04, 0);
    camera.updateMatrixWorld();

    const age = clock - born, leaving = next ? Math.min(1, (clock - gone) / 0.42) : 0;
    const wants = [];
    for (const t of tiles) {
      t.x = wrap(t.col.x + pos.x, totalW);
      t.py = wrap(t.y + pos.y, t.col.h);
      const far = Math.hypot(t.x, t.py);
      t.mesh.visible = Math.abs(t.x) < W * 0.62 + t.col.w / 2 && Math.abs(t.py) < H * 0.68 + t.h / 2;
      if (t.item) {
        const rec = maps.get(t.item.small);
        if (!rec) { if (far < Math.max(W, H) * 1.1) wants.push([far, t.item.small]); }
        else if (rec.ready) {
          t.mesh.material.uniforms.uMap.value = rec.tex;
          t.show = Math.min(1, t.show + dt * 2.6);
        }
      }
      if (!t.mesh.visible) continue;
      // the wall arrives from far away, starting at the middle
      const a = calm ? 1 : ease((age - 0.1 - far * 0.075) / 1.15);
      const out = calm ? leaving : Math.min(1, Math.max(0, leaving * 1.5 - far * 0.05));
      t.up += ((t === hot ? 1 : 0) - t.up) * (1 - Math.exp(-dt * 10));
      const u = t.mesh.material.uniforms;
      u.uAlpha.value = Math.min(1, a * 1.4) * (1 - out);
      u.uShow.value = t.show;
      t.mesh.position.set(t.x * (0.35 + 0.65 * a), t.py * (0.35 + 0.65 * a), (a - 1) * 16 - out * 5 + t.up * 0.45);
      t.mesh.scale.setScalar(t.col.w * (1 + t.up * 0.025));
      t.mesh.renderOrder = t === hot ? 2 : 1;
    }
    wants.sort((a, b) => a[0] - b[0]);
    for (const [, src] of wants) { if (loading >= 6) break; if (!maps.has(src)) load(src); }
    // one upload a frame keeps the motion smooth
    const rec = uploads.shift();
    if (rec) { renderer.initTexture(rec.tex); rec.tex.image.close?.(); rec.ready = true; }

    if (leaving >= 1) { const go = next; next = null; go(); }
    if (inside && !drag && age > 0.9) setHot(at(mouse.x, mouse.y));
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    set(items, words) {
      const go = () => {
        title?.dispose();
        title = drawTitle(words);
        list = items;
        setHot(null);
        resize();
        build();
      };
      if (!tiles.length) go();
      else { next = go; gone = clock; }
    },
    pause(on) { paused = on; if (!on) { prev = performance.now(); idle = 0; } },
    /* where a screen is now, so the viewer can put it back */
    where(src) {
      const t = tiles.find((x) => x.item?.key === src && x.mesh.visible);
      return t ? box(t) : null;
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("keydown", key);
      clear();
      maps.forEach((m) => m.tex?.dispose());
      title?.dispose();
      blank.dispose();
      geo.dispose();
      renderer.dispose();
    },
  };
}
