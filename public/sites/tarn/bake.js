// Light bouncing around the house, worked out once in a worker.
// A grid of points; from each, rays go out to see how much sky, lamp light and reflected sunlight arrives from six directions.
onmessage = ({ data: { boxes, lamps, suns, N, O, D } }) => {
  const [NX, NY, NZ] = N, n = NX * NY * NZ, B = boxes.length, X0 = new Float32Array(B), X1 = X0.slice(), Y0 = X0.slice(), Y1 = X0.slice(), Z0 = X0.slice(), Z1 = X0.slice(), AL = X0.slice();
  boxes.forEach((b, i) => { X0[i] = b[0]; X1[i] = b[1]; Y0[i] = b[2]; Y1[i] = b[3]; Z0[i] = b[4]; Z1[i] = b[5]; AL[i] = b[6]; });
  let hitN = 0, hitI = 0;
  const cast = (x, y, z, dx, dy, dz, far, any) => { const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let best = far; hitI = -1; for (let i = 0; i < B; i++) {
    let a = (X0[i] - x) * ix, b = (X1[i] - x) * ix, t0, t1, ax = 0; if (a > b) { t0 = b; t1 = a; } else { t0 = a; t1 = b; } if (t1 < 0 || t0 > best) continue;
    a = (Y0[i] - y) * iy; b = (Y1[i] - y) * iy; if (a > b) { const t = a; a = b; b = t; } if (a > t0) { t0 = a; ax = 1; } if (b < t1) t1 = b; if (t1 < t0 || t1 < 0 || t0 > best) continue;
    a = (Z0[i] - z) * iz; b = (Z1[i] - z) * iz; if (a > b) { const t = a; a = b; b = t; } if (a > t0) { t0 = a; ax = 2; } if (b < t1) t1 = b; if (t1 < t0 || t1 < 0 || t0 > best || t0 < 1e-3) continue;
    best = t0; hitI = i; hitN = ax; if (any) return best; } return best; };
  const RAYS = 72, dirs = []; for (let i = 0; i < RAYS; i++) { const y = 1 - 2 * (i + .5) / RAYS, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  const at = (i, j, k) => (k * NY + j) * NX + i, solid = new Uint8Array(n), hI = new Int16Array(n * RAYS), hT = new Float32Array(n * RAYS), hA = new Uint8Array(n * RAYS), C = 2 + suns.length, F = Array.from({ length: C }, () => new Float32Array(n * 6)), DN = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const pos = q => [O[0] + (q % NX) * D[0], O[1] + (Math.floor(q / NX) % NY) * D[1], O[2] + Math.floor(q / NX / NY) * D[2]];
  for (let q = 0; q < n; q++) { const [x, y, z] = pos(q); for (let i = 0; i < B; i++) if (x > X0[i] && x < X1[i] && y > Y0[i] && y < Y1[i] && z > Z0[i] && z < Z1[i]) { solid[q] = 1; break; } if (solid[q]) continue;
    for (let r = 0; r < RAYS; r++) { const d = dirs[r], t = cast(x, y, z, d[0], d[1], d[2], 60), o = q * RAYS + r; hI[o] = hitI; hT[o] = t; hA[o] = hitN; }
    for (const l of lamps) { let vx = l[0] - x, vy = l[1] - y, vz = l[2] - z; const L = Math.hypot(vx, vy, vz) || .01; vx /= L; vy /= L; vz /= L; if (cast(x, y, z, vx, vy, vz, L - .12, true) < L - .13) continue; const E = l[3] / (L * L + .12); for (let c = 0; c < 6; c++) { const k = vx * DN[c][0] + vy * DN[c][1] + vz * DN[c][2]; if (k > 0) F[1][q * 6 + c] += E * k; } } }
  // light on the surface each ray meets
  const grid = (f, x, y, z, c) => { const i = Math.min(NX - 1, Math.max(0, Math.round((x - O[0]) / D[0]))), j = Math.min(NY - 1, Math.max(0, Math.round((y - O[1]) / D[1]))), k = Math.min(NZ - 1, Math.max(0, Math.round((z - O[2]) / D[2]))); return f[at(i, j, k) * 6 + c]; };
  const direct = F[1].slice();
  // sunlit patches seen by each ray
  const patch = suns.map(s => { const P = new Float32Array(n * RAYS); for (let q = 0; q < n; q++) if (!solid[q]) { const [x, y, z] = pos(q); for (let r = 0; r < RAYS; r++) { const o = q * RAYS + r, i = hI[o]; if (i < 0) continue; const d = dirs[r], a = hA[o], sg = d[a] > 0 ? -1 : 1, k = sg * s[a]; if (k <= 0) continue; const t = hT[o] - .02; if (cast(x + d[0] * t, y + d[1] * t, z + d[2] * t, s[0], s[1], s[2], 60, true) >= 60) P[o] = k * AL[i] * .8; } } return P; });
  for (let bounce = 0; bounce < 3; bounce++) for (let c = 0; c < C; c++) { const src = F[c], out = new Float32Array(n * 6); for (let q = 0; q < n; q++) { if (solid[q]) continue; const [x, y, z] = pos(q); for (let r = 0; r < RAYS; r++) { const o = q * RAYS + r, i = hI[o], d = dirs[r]; let v; if (i < 0) v = c ? 0 : 1; else { const a = hA[o], t = hT[o] - .3, face = a * 2 + (d[a] > 0 ? 1 : 0); v = AL[i] * grid(src, x + d[0] * t, y + d[1] * t, z + d[2] * t, face); if (c > 1) v += patch[c - 2][o]; }
        if (v) for (let e = 0; e < 6; e++) { const k = d[0] * DN[e][0] + d[1] * DN[e][1] + d[2] * DN[e][2]; if (k > 0) out[q * 6 + e] += v * k; } } }
    for (let i = 0; i < out.length; i++) out[i] = out[i] * 4 / RAYS + (c === 1 ? direct[i] : 0); F[c] = out; }
  // points buried in walls borrow from the darker side, so light doesn't leak through
  for (let q = 0; q < n; q++) if (solid[q]) { const i = q % NX, j = Math.floor(q / NX) % NY, k = Math.floor(q / NX / NY); let pick = -1, low = 9; for (const [a, b, c] of DN) { const u = i + a, v = j + b, w = k + c; if (u < 0 || v < 0 || w < 0 || u >= NX || v >= NY || w >= NZ) continue; const p = at(u, v, w); if (solid[p]) continue; let s = 0; for (let e = 0; e < 6; e++) s += F[0][p * 6 + e]; if (s < low) { low = s; pick = p; } } if (pick >= 0) for (const f of F) for (let e = 0; e < 6; e++) f[q * 6 + e] = f[pick * 6 + e]; }
  postMessage(F, F.map(f => f.buffer));
};
