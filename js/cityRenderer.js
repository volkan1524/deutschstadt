// DeutschStadt — Cities: Skylines Golden-Hour Metropolis 2.5D Engine (v9)
// Altın saat gün batımı, körfez & asma köprü, dönen rüzgar türbinleri, yoğun apartman blokları,
// her binanın yanında komşu apartmanlar, gemiler, uçak ve canlı şehir trafiği.

import { ARTICLE_COLORS, CITY_PLOTS, getBuildingDef } from './data.js';

const TILE_W = 108;
const TILE_H = 54;
const CORE_W = 9;
const CORE_H = 9;
const WORLD_PAD = 7;

export class CityRenderer {
  constructor(canvas, store, onSelectPlot) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.store = store;
    this.onSelectPlot = onSelectPlot;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cam = { x: 0, y: 0, zoom: 1 };
    this.particles = [];
    this.hitBoxes = [];
    this.hoveredPlotId = null;
    this.vehicles = this.createVehicles();
    this.boats = this.createBoats();
    this.worldDecor = this.generateUrbanLandscape();

    this.pointer = {
      dragging: false,
      moved: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      pinchDist: 0,
      pointers: new Map()
    };

    this.resize();
    this.bindEvents();
    this.loop = this.loop.bind(this);
    this.lastFrame = performance.now();
    requestAnimationFrame(this.loop);
  }

  hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  isBayTile(gx, gy) {
    // Cities: Skylines körfezi — şehrin sağ-üst ve sol-alt kıyılarını saran geniş mavi körfez
    const curve = Math.sin(gx * 0.42) * 0.75;
    return (gy >= 9.3 + curve && gy <= 12.8 + curve) || (gy <= -2.2 + curve && gy >= -5.2 + curve);
  }

  isBridgeOrHighway(gx, gy) {
    return (gx === 2 && (gy < 0 || gy >= CORE_H)) || (gy === 4 && (gx < 0 || gx >= CORE_W));
  }

  generateUrbanLandscape() {
    const items = [];
    // Şehir merkezini saran gerçekçi, yoğun apartman blokları + kıyı parkı & rüzgar türbinleri
    const aptPalettes = [
      { l: '#d6d3d1', r: '#78716c', t: '#57534e', g: '#93c5fd' }, // sıcak taş apartman
      { l: '#cbd5e1', r: '#64748b', t: '#475569', g: '#38bdf8' }, // modern gri-cam rezidans
      { l: '#e7e5e4', r: '#a8a29e', t: '#78716c', g: '#fde68a' }, // bej Avrupa apartmanı
      { l: '#94a3b8', r: '#475569', t: '#334155', g: '#7dd3fc' }, // çelik-cam ofis/konut
      { l: '#e2d4c0', r: '#9c8a72', t: '#6b5e4c', g: '#fef08a' }  // kumtaşı şehir bloğu
    ];

    for (let gx = -WORLD_PAD; gx < CORE_W + WORLD_PAD; gx++) {
      for (let gy = -WORLD_PAD; gy < CORE_H + WORLD_PAD; gy++) {
        const inCore = gx >= 0 && gx < CORE_W && gy >= 0 && gy < CORE_H;
        if (inCore) continue;
        if (this.isBayTile(gx, gy) || this.isBridgeOrHighway(gx, gy)) continue;

        const h = this.hash(gx, gy);
        const dist = Math.hypot(gx - 3, gy - 4);

        // Sol kıyı yarımadasında rüzgar türbinleri (Cities: Skylines görselindeki gibi!)
        if (gx <= -3 && gx >= -5 && gy >= 1 && gy <= 4 && h > 0.35) {
          items.push({ kind: 'turbine', gx, gy, phase: h * Math.PI * 2 });
          continue;
        }

        // Şehir çekirdeğini saran yoğun apartman & gökdelen silüeti
        if (dist < 8.6 && h > 0.14) {
          const clusterCount = dist < 5.8 ? 3 : 2;
          const towers = [];
          for (let k = 0; k < clusterCount; k++) {
            const kh = this.hash(gx * 13 + k, gy * 17 + k);
            const pal = aptPalettes[Math.floor(kh * 100) % aptPalettes.length];
            const isHighrise = dist < 6.4 && kh > 0.55;
            towers.push({
              ox: (k - 1) * 20 + (kh * 8 - 4),
              oy: (k % 2 === 0 ? -6 : 6),
              w: isHighrise ? 24 : 26,
              d: isHighrise ? 12 : 13,
              h: isHighrise ? 42 + Math.floor(kh * 34) : 18 + Math.floor(kh * 22),
              pal
            });
          }
          items.push({ kind: 'apt_cluster', gx, gy, towers });
        } else if (h > 0.25) {
          items.push({ kind: 'park_trees', gx, gy, seed: h });
        }
      }
    }
    return items;
  }

  createVehicles() {
    const palette = [
      { body: '#f8fafc', roof: '#cbd5e1', kind: 'sedan' },
      { body: '#dc2626', roof: '#991b1b', kind: 'bus' },
      { body: '#3b82f6', roof: '#1d4ed8', kind: 'sedan' },
      { body: '#f59e0b', roof: '#b45309', kind: 'van' },
      { body: '#475569', roof: '#1e293b', kind: 'sedan' }
    ];
    const lanes = [
      { axis: 'x', fixed: 0, dir: 1, laneOffset: 0.14, min: 0, max: CORE_W - 0.5 },
      { axis: 'x', fixed: 2, dir: -1, laneOffset: -0.14, min: 0, max: CORE_W - 0.5 },
      { axis: 'x', fixed: 4, dir: 1, laneOffset: 0.14, min: -WORLD_PAD, max: CORE_W + WORLD_PAD - 1 },
      { axis: 'x', fixed: 6, dir: -1, laneOffset: -0.14, min: 0, max: CORE_W - 0.5 },
      { axis: 'y', fixed: 2, dir: 1, laneOffset: 0.14, min: -WORLD_PAD, max: CORE_H + WORLD_PAD - 1 },
      { axis: 'y', fixed: 4, dir: -1, laneOffset: -0.14, min: 0, max: CORE_H - 0.5 }
    ];
    const list = [];
    for (let i = 0; i < 16; i++) {
      const lane = lanes[i % lanes.length];
      const style = palette[i % palette.length];
      list.push({
        ...lane,
        ...style,
        pos: lane.min + ((i * 1.13) % (lane.max - lane.min)),
        speed: style.kind === 'bus' ? 0.35 : 0.5 + (i % 3) * 0.14
      });
    }
    return list;
  }

  createBoats() {
    return [
      { gx: -4, gy: 10.7, speed: 0.28, size: 1.2 },
      { gx: 4.5, gy: 11.4, speed: -0.22, size: 0.9 },
      { gx: 0.5, gy: -3.5, speed: 0.24, size: 1.0 }
    ];
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.width = w;
    this.height = h;
    this.centerCamera();
  }

  centerCamera() {
    const fitZoomW = (this.width - 20) / 760;
    const fitZoomH = (this.height - 170) / 470;
    this.cam.zoom = Math.max(0.48, Math.min(1.06, Math.min(fitZoomW, fitZoomH)));
    const mid = this.gridToIso(3, 4.0);
    this.cam.x = this.width / 2 - mid.x * this.cam.zoom;
    this.cam.y = this.height / 2 - mid.y * this.cam.zoom + 24;
  }

  zoomBy(factor) {
    const cx = this.width / 2;
    const cy = this.height / 2;
    const nextZoom = Math.max(0.45, Math.min(2.1, this.cam.zoom * factor));
    const ratio = nextZoom / this.cam.zoom;
    this.cam.x = cx - (cx - this.cam.x) * ratio;
    this.cam.y = cy - (cy - this.cam.y) * ratio;
    this.cam.zoom = nextZoom;
  }

  gridToIso(gx, gy) {
    return {
      x: (gx - gy) * (TILE_W / 2),
      y: (gx + gy) * (TILE_H / 2)
    };
  }

  worldToScreen(wx, wy) {
    return {
      x: wx * this.cam.zoom + this.cam.x,
      y: wy * this.cam.zoom + this.cam.y
    };
  }

  spawnFloatingText(plotId, text, color = '#fde047') {
    const plot = CITY_PLOTS.find((p) => p.id === plotId);
    if (!plot) return;
    const iso = this.gridToIso(plot.gx, plot.gy);
    this.particles.push({
      x: iso.x + (Math.random() - 0.5) * 18,
      y: iso.y - 122,
      text,
      color,
      life: 1.5,
      maxLife: 1.5
    });
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      this.pointer.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointer.pointers.size === 1) {
        this.pointer.dragging = true;
        this.pointer.moved = false;
        this.pointer.startX = e.clientX;
        this.pointer.startY = e.clientY;
        this.pointer.lastX = e.clientX;
        this.pointer.lastY = e.clientY;
      } else if (this.pointer.pointers.size === 2) {
        this.pointer.dragging = false;
        this.pointer.moved = true;
        const pts = [...this.pointer.pointers.values()];
        this.pointer.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.pointer.pointers.has(e.pointerId)) {
        this.pointer.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (this.pointer.pointers.size === 2) {
        const pts = [...this.pointer.pointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.pointer.pinchDist > 10) this.zoomBy(dist / this.pointer.pinchDist);
        this.pointer.pinchDist = dist;
        return;
      }
      if (this.pointer.dragging) {
        const dx = e.clientX - this.pointer.lastX;
        const dy = e.clientY - this.pointer.lastY;
        this.cam.x += dx;
        this.cam.y += dy;
        this.pointer.lastX = e.clientX;
        this.pointer.lastY = e.clientY;
        if (Math.hypot(e.clientX - this.pointer.startX, e.clientY - this.pointer.startY) > 8) {
          this.pointer.moved = true;
        }
      } else {
        const hit = this.hitTest(e.clientX, e.clientY);
        this.hoveredPlotId = hit;
        this.canvas.style.cursor = hit ? 'pointer' : 'grab';
      }
    });

    const endPointer = (e) => {
      const wasTap = !this.pointer.moved && this.pointer.pointers.size === 1;
      this.pointer.pointers.delete(e.pointerId);
      if (this.pointer.pointers.size === 0) this.pointer.dragging = false;
      if (wasTap) {
        const hit = this.hitTest(e.clientX, e.clientY);
        if (hit && this.onSelectPlot) this.onSelectPlot(hit);
      }
    };

    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoomBy(e.deltaY < 0 ? 1.1 : 0.91);
    }, { passive: false });
  }

  hitTest(sx, sy) {
    for (let i = this.hitBoxes.length - 1; i >= 0; i--) {
      const b = this.hitBoxes[i];
      if (sx >= b.x1 && sx <= b.x2 && sy >= b.y1 && sy <= b.y2) return b.plotId;
    }
    return null;
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.update(dt);
    this.render(now);
    requestAnimationFrame(this.loop);
  }

  update(dt) {
    if (this.store.paused) return;
    this.vehicles.forEach((v) => {
      v.pos += v.dir * v.speed * dt;
      if (v.pos > v.max) v.pos = v.min;
      if (v.pos < v.min) v.pos = v.max;
    });
    this.boats.forEach((b) => {
      b.gx += b.speed * dt;
      if (b.gx > 11) b.gx = -7;
      if (b.gx < -7) b.gx = 11;
    });
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.y -= 28 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  drawDiamond(ctx, cx, cy, w, h, fill, stroke = null, lineWidth = 1) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2);
    ctx.lineTo(cx + w / 2, cy);
    ctx.lineTo(cx, cy + h / 2);
    ctx.lineTo(cx - w / 2, cy);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }

  drawIsoBox(ctx, cx, cy, w, d, h, leftCol, rightCol, topCol, strokeCol = 'rgba(15,23,42,0.22)') {
    const hw = w / 2;
    const hd = d / 2;
    // Left shaded cool side (Cities: Skylines sun from right!)
    ctx.beginPath();
    ctx.moveTo(cx - hw, cy);
    ctx.lineTo(cx, cy + hd);
    ctx.lineTo(cx, cy + hd - h);
    ctx.lineTo(cx - hw, cy - h);
    ctx.closePath();
    ctx.fillStyle = rightCol;
    ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 0.7; ctx.stroke(); }

    // Right warm sunlit side (golden hour glow from right!)
    ctx.beginPath();
    ctx.moveTo(cx + hw, cy);
    ctx.lineTo(cx, cy + hd);
    ctx.lineTo(cx, cy + hd - h);
    ctx.lineTo(cx + hw, cy - h);
    ctx.closePath();
    ctx.fillStyle = leftCol;
    ctx.fill();
    if (strokeCol) ctx.stroke();

    // Top roof face
    ctx.beginPath();
    ctx.moveTo(cx, cy - hd - h);
    ctx.lineTo(cx + hw, cy - h);
    ctx.lineTo(cx, cy + hd - h);
    ctx.lineTo(cx - hw, cy - h);
    ctx.closePath();
    ctx.fillStyle = topCol;
    ctx.fill();
    if (strokeCol) ctx.stroke();
  }

  drawPitchedRoof(ctx, cx, cy, w, d, roofH, leftCol, rightCol) {
    const hw = w / 2;
    const hd = d / 2;
    ctx.beginPath();
    ctx.moveTo(cx - hw, cy);
    ctx.lineTo(cx, cy + hd);
    ctx.lineTo(cx, cy - roofH);
    ctx.lineTo(cx - hw * 0.45, cy - hd * 0.45 - roofH);
    ctx.closePath();
    ctx.fillStyle = rightCol;
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.22)';
    ctx.lineWidth = 0.7;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + hw, cy);
    ctx.lineTo(cx, cy + hd);
    ctx.lineTo(cx, cy - roofH);
    ctx.lineTo(cx + hw * 0.45, cy - hd * 0.45 - roofH);
    ctx.closePath();
    ctx.fillStyle = leftCol;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy - hd);
    ctx.lineTo(cx + hw * 0.45, cy - hd * 0.45 - roofH);
    ctx.lineTo(cx, cy - roofH);
    ctx.lineTo(cx - hw * 0.45, cy - hd * 0.45 - roofH);
    ctx.closePath();
    ctx.fillStyle = leftCol;
    ctx.fill();
  }

  drawGlassFacade(ctx, cx, cy, w, d, h, floors, cols, tint = '#38bdf8', warmLights = true) {
    const hw = w / 2;
    const hd = d / 2;
    const winH = Math.max(2.5, Math.min(5.2, (h - 6) / (floors * 1.55)));
    for (let r = 0; r < floors; r++) {
      const fY = (r + 0.45) / (floors + 0.35);
      const wy = h * (1 - fY);
      for (let c = 0; c < cols; c++) {
        const t1 = (c + 0.16) / (cols + 0.16);
        const t2 = (c + 0.82) / (cols + 0.16);
        const isWarm = warmLights && ((r + c) % 3 === 0);
        // Right golden-sunlit windows
        ctx.fillStyle = isWarm ? '#fef08a' : '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(cx + hw * t1, cy + hd * (1 - t1) - wy);
        ctx.lineTo(cx + hw * t2, cy + hd * (1 - t2) - wy);
        ctx.lineTo(cx + hw * t2, cy + hd * (1 - t2) - wy + winH);
        ctx.lineTo(cx + hw * t1, cy + hd * (1 - t1) - wy + winH);
        ctx.closePath();
        ctx.fill();

        // Left cool-shaded windows
        ctx.fillStyle = isWarm ? '#fde68a' : tint;
        ctx.beginPath();
        ctx.moveTo(cx - hw * t1, cy + hd * (1 - t1) - wy);
        ctx.lineTo(cx - hw * t2, cy + hd * (1 - t2) - wy);
        ctx.lineTo(cx - hw * t2, cy + hd * (1 - t2) - wy + winH);
        ctx.lineTo(cx - hw * t1, cy + hd * (1 - t1) - wy + winH);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // Gerçek şehir yoğunluğu için çevredeki ve binaların yanındaki apartman bloğu çizici
  drawApartmentBlock(ctx, x, y, w, d, h, pal) {
    // Cast left-ward shadow (sun from upper-right)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.moveTo(x, y + d / 2);
    ctx.lineTo(x - w * 0.55 - h * 0.35, y + 2);
    ctx.lineTo(x - w * 0.25 - h * 0.35, y - d / 2);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();

    this.drawIsoBox(ctx, x, y, w, d, h, pal.l, pal.r, pal.t);
    const floors = Math.max(2, Math.floor(h / 9));
    this.drawGlassFacade(ctx, x, y, w, d, h - 3, floors, 2, pal.g, true);
    // Subtle rooftop AC/penthouse box
    this.drawIsoBox(ctx, x, y - h + 1, w * 0.36, d * 0.36, 3.5, '#cbd5e1', '#64748b', '#94a3b8', null);
  }

  drawRealisticTree(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-4, 2, 9, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4b3621';
    ctx.fillRect(-1.4, -9, 2.8, 10);
    ctx.fillStyle = '#2d4f28';
    ctx.beginPath();
    ctx.arc(-1.5, -12, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4b7a38';
    ctx.beginPath();
    ctx.arc(1.5, -14, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#84a94c';
    ctx.beginPath();
    ctx.arc(3, -16, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawWindTurbine(ctx, gx, gy, phase, now) {
    const iso = this.gridToIso(gx, gy);
    ctx.save();
    // Tower pole
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(iso.x, iso.y);
    ctx.lineTo(iso.x, iso.y - 42);
    ctx.stroke();
    // Spinning 3 blades
    const angle = now * 0.0022 + phase;
    ctx.translate(iso.x, iso.y - 42);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      const a = angle + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawSuspensionBridgePylon(ctx, gx, gy) {
    const iso = this.gridToIso(gx, gy);
    ctx.save();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(iso.x - 10, iso.y + 4);
    ctx.lineTo(iso.x - 10, iso.y - 44);
    ctx.moveTo(iso.x + 10, iso.y - 4);
    ctx.lineTo(iso.x + 10, iso.y - 52);
    ctx.moveTo(iso.x - 10, iso.y - 38);
    ctx.lineTo(iso.x + 10, iso.y - 46);
    ctx.stroke();
    // Suspension cables
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(iso.x - 10, iso.y - 42);
    ctx.quadraticCurveTo(iso.x - 42, iso.y - 8, iso.x - 74, iso.y + 22);
    ctx.moveTo(iso.x + 10, iso.y - 50);
    ctx.quadraticCurveTo(iso.x + 42, iso.y - 24, iso.x + 74, iso.y - 26);
    ctx.stroke();
    ctx.restore();
  }

  drawBoat(ctx, b) {
    const iso = this.gridToIso(b.gx, b.gy);
    ctx.save();
    // White water wake
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(iso.x, iso.y);
    ctx.lineTo(iso.x - Math.sign(b.speed) * 18, iso.y - Math.sign(b.speed) * 9);
    ctx.stroke();
    // Ferry hull
    this.drawIsoBox(ctx, iso.x, iso.y, 16 * b.size, 7 * b.size, 4 * b.size, '#f8fafc', '#cbd5e1', '#e2e8f0', 'rgba(15,23,42,0.3)');
    this.drawIsoBox(ctx, iso.x, iso.y - 4 * b.size, 9 * b.size, 4 * b.size, 3.5 * b.size, '#38bdf8', '#0284c7', '#ffffff', null);
    ctx.restore();
  }

  drawVehicle(ctx, car) {
    const gx = car.axis === 'x' ? car.pos : car.fixed + car.laneOffset;
    const gy = car.axis === 'y' ? car.pos : car.fixed + car.laneOffset;
    const iso = this.gridToIso(gx, gy);
    const len = car.kind === 'bus' ? 15 : car.kind === 'van' ? 12 : 9.5;
    const wid = car.kind === 'bus' ? 7.5 : 5.5;
    const h = car.kind === 'bus' ? 5.5 : 3.8;
    this.drawDiamond(ctx, iso.x - 1.5, iso.y + 1, len + 2, wid + 1, 'rgba(15, 23, 42, 0.3)');
    this.drawIsoBox(ctx, iso.x, iso.y, len, wid, h, car.body, car.roof, car.body, 'rgba(15,23,42,0.32)');
  }

  drawBuilding(ctx, plot, inst, now) {
    const def = getBuildingDef(inst.buildingId);
    if (!def) return;
    const iso = this.gridToIso(plot.gx, plot.gy);
    const tier = inst.tier || 1;
    const isHovered = this.hoveredPlotId === plot.id;

    // 1. Concrete downtown urban city block base
    this.drawDiamond(
      ctx, iso.x, iso.y, TILE_W * 0.96, TILE_H * 0.96,
      isHovered ? '#e2e8f0' : '#94a3b8',
      isHovered ? '#38bdf8' : '#64748b',
      isHovered ? 2.5 : 1
    );
    this.drawDiamond(ctx, iso.x, iso.y, TILE_W * 0.86, TILE_H * 0.86, '#7b8794');

    // 2. GERÇEK ŞEHİR HİSSİ: Her binanın arkasında/yanında komşu şehir apartmanları (tek başına durmasın!)
    const neighborPal1 = { l: '#d6d3d1', r: '#78716c', t: '#57534e', g: '#93c5fd' };
    const neighborPal2 = { l: '#cbd5e1', r: '#64748b', t: '#475569', g: '#fde68a' };
    // Arka-sol komşu apartman bloğu
    this.drawApartmentBlock(ctx, iso.x - 26, iso.y - 6, 22, 11, 22 + tier * 6, neighborPal1);
    // Arka-sağ komşu apartman bloğu
    this.drawApartmentBlock(ctx, iso.x + 26, iso.y - 6, 22, 11, 18 + tier * 5, neighborPal2);

    // 3. Ana Hero Bina (daha belirgin, detaylı ve seviyesine göre yükselen)
    const isTall = def.arch === 'skyscraper' || def.arch === 'tower';
    const baseH = (isTall ? 68 : 42) + (tier - 1) * 18;
    const bw = 54;
    const bd = 27;

    // Left-cast golden hour shadow
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.moveTo(iso.x, iso.y + 18);
    ctx.lineTo(iso.x - 28 - baseH * 0.36, iso.y + 6);
    ctx.lineTo(iso.x - 10 - baseH * 0.36, iso.y - 12);
    ctx.lineTo(iso.x + 20, iso.y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    let topY = iso.y + 6 - baseH;
    if (def.arch === 'bakery') {
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw, bd, baseH, '#fef3c7', '#cbb89d', '#b45309');
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw, bd, baseH - 4, tier + 2, 3, '#38bdf8', true);
      this.drawIsoBox(ctx, iso.x + 10, iso.y + 1, 22, 9, 4, '#ea580c', '#9a3412', '#f97316', null);
      this.drawPitchedRoof(ctx, iso.x, iso.y + 6 - baseH, bw + 4, bd + 2, 14, '#c2410c', '#7c2d12');
      topY -= 14;
    } else if (def.arch === 'skyscraper') {
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw, bd, baseH, '#94a3b8', '#475569', '#1e293b');
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw, bd, baseH - 4, tier + 5, 4, '#0ea5e9', true);
      if (tier >= 2) {
        this.drawIsoBox(ctx, iso.x, topY, bw * 0.65, bd * 0.65, 22, '#cbd5e1', '#64748b', '#0f172a');
        this.drawGlassFacade(ctx, iso.x, topY, bw * 0.65, bd * 0.65, 20, 2, 3, '#38bdf8', true);
        topY -= 22;
      }
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(iso.x, topY - 2);
      ctx.lineTo(iso.x, topY - 24);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(iso.x, topY - 24, 2.6, 0, Math.PI * 2);
      ctx.fill();
      topY -= 24;
    } else if (def.arch === 'tower') {
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw * 0.78, bd * 0.78, baseH, '#ede9fe', '#7c3aed', '#4c1d95');
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw * 0.78, bd * 0.78, baseH - 8, 4, 2, '#fde047', true);
      this.drawPitchedRoof(ctx, iso.x, topY, bw * 0.8, bd * 0.8, 18, '#6d28d9', '#3b0764');
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(iso.x + 10, topY + 12, 5, 0, Math.PI * 2);
      ctx.fill();
      topY -= 20;
    } else if (def.arch === 'hospital') {
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw + 2, bd + 2, baseH, '#ffffff', '#cbd5e1', '#94a3b8');
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw + 2, bd + 2, baseH - 4, tier + 2, 4, '#38bdf8', false);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(iso.x, topY, 13, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(iso.x - 5, topY - 2, 10, 4);
      ctx.fillRect(iso.x - 2, topY - 5, 4, 10);
    } else if (def.arch === 'dome') {
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw, bd, baseH * 0.76, '#f8fafc', '#94a3b8', '#64748b');
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw, bd, baseH * 0.68, 2, 3, '#06b6d4', false);
      topY = iso.y + 6 - baseH * 0.76;
      ctx.fillStyle = 'rgba(125, 211, 252, 0.9)';
      ctx.beginPath();
      ctx.arc(iso.x, topY - 1, 18, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      topY -= 18;
    } else if (def.arch === 'club') {
      // Modern neon gece kulübü / Reeperbahn mimarisi (koyu cam + neon pembe-mor çatı + kırmızı halı girişi)
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw + 2, bd + 2, baseH, '#312e81', '#1e1b4b', '#4c1d95');
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw + 2, bd + 2, baseH - 4, tier + 2, 3, '#ec4899', true);
      // Kırmızı halı / giriş tentesi
      this.drawIsoBox(ctx, iso.x + 12, iso.y + 2, 22, 9, 4, '#db2777', '#9d174d', '#f472b6', null);
      // Parlayan neon çatı şeridi
      const pulse = 0.72 + 0.28 * Math.sin(now * 0.004);
      ctx.save();
      ctx.globalAlpha = pulse;
      this.drawDiamond(ctx, iso.x, topY + 2, bw * 0.92, bd * 0.92, null, '#f472b6', 2.4);
      ctx.restore();
      if (tier >= 2) {
        this.drawIsoBox(ctx, iso.x, topY, bw * 0.56, bd * 0.56, 14, '#581c87', '#3b0764', '#ec4899');
        topY -= 14;
      }
    } else if (def.arch === 'stadium') {
      // Modern oval spor stadyumu: beton tribün halkası, yeşil çim saha ve köşe projektörleri
      const stH = 16 + tier * 5;
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw + 6, bd + 4, stH, '#e2e8f0', '#94a3b8', '#64748b');
      topY = iso.y + 6 - stH;
      // Yeşil futbol/spor sahası
      this.drawDiamond(ctx, iso.x, topY + 2, bw * 0.72, bd * 0.72, '#16a34a', '#ffffff', 1.2);
      // Stadyum projektör direkleri
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      [[-bw * 0.38, -2], [bw * 0.38, -2], [0, -bd * 0.42]].forEach(([ox, oy]) => {
        ctx.beginPath();
        ctx.moveTo(iso.x + ox, topY + oy);
        ctx.lineTo(iso.x + ox, topY + oy - 14);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(iso.x + ox, topY + oy - 15, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      topY -= 16;
    } else if (def.arch === 'mall') {
      // Modern alışveriş merkezi (Einkaufszentrum): geniş cam atriyum + parlak tavan ışıklığı
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw + 6, bd + 4, baseH * 0.85, '#f8fafc', '#cbd5e1', '#0369a1');
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw + 6, bd + 4, baseH * 0.78, tier + 1, 4, '#38bdf8', true);
      topY = iso.y + 6 - baseH * 0.85;
      // Cam tavan atriyumu + turuncu-altın tabela bandı
      this.drawIsoBox(ctx, iso.x, topY + 1, bw * 0.54, bd * 0.54, 7, '#7dd3fc', '#0284c7', '#e0f2fe', 'rgba(15,23,42,0.2)');
      this.drawIsoBox(ctx, iso.x + 14, iso.y + 3, 20, 8, 5, '#f59e0b', '#b45309', '#fde047', null);
      topY -= 10;
    } else if (def.arch === 'station') {
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw + 4, bd + 2, baseH * 0.72, '#f1f5f9', '#94a3b8', '#475569');
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw + 4, bd + 2, baseH * 0.65, 2, 4, '#38bdf8', false);
      const archY = iso.y + 6 - baseH * 0.72;
      ctx.fillStyle = 'rgba(125, 211, 252, 0.8)';
      ctx.beginPath();
      ctx.ellipse(iso.x, archY - 2, 24, 12, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();
      topY = archY - 14;
    } else {
      const c = def.colors;
      this.drawIsoBox(ctx, iso.x, iso.y + 6, bw, bd, baseH, c.left, c.right, c.roof);
      this.drawGlassFacade(ctx, iso.x, iso.y + 6, bw, bd, baseH - 4, tier + 2, 3, c.glass, true);
      if (tier >= 2) {
        this.drawIsoBox(ctx, iso.x, topY, bw * 0.56, bd * 0.56, 15, c.left, c.accent, '#f8fafc');
        topY -= 15;
      }
      if (tier >= 3) {
        this.drawIsoBox(ctx, iso.x, topY, bw * 0.34, bd * 0.34, 12, c.accent, c.glass, '#ffffff');
        topY -= 12;
      }
    }

    // Ön-sol küçük şehir ağacı (sokak peyzajı)
    this.drawRealisticTree(ctx, iso.x - 32, iso.y + 9, 0.48);

    const pTop = this.worldToScreen(iso.x, topY - 26);
    const pBot = this.worldToScreen(iso.x, iso.y + TILE_H / 2);
    const halfScreenW = (TILE_W * 0.48) * this.cam.zoom;
    this.hitBoxes.push({
      plotId: plot.id,
      x1: pTop.x - halfScreenW,
      x2: pTop.x + halfScreenW,
      y1: pTop.y,
      y2: pBot.y
    });

    this.drawBuildingBadge(ctx, iso.x, topY - 12, def, inst, now);
  }

  drawBuildingBadge(ctx, wx, wy, def, inst, now) {
    ctx.save();
    ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const art = def.article || '';
    const title = `${art} ${def.name}`.trim();
    const lvText = `Lv.${inst.tier}`;
    const pillW = Math.max(96, ctx.measureText(title).width + 46);
    const pillH = inst.hasManager ? 32 : 21;
    const x = wx - pillW / 2;
    const y = wy - pillH;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = inst.hasManager && inst.efficiency < 40
      ? (Math.sin(now / 220) > 0 ? '#ef4444' : '#f59e0b')
      : 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = inst.hasManager && inst.efficiency < 40 ? 2 : 1;
    this.roundRect(ctx, x, y, pillW, pillH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ARTICLE_COLORS[def.article] || '#94a3b8';
    ctx.beginPath();
    ctx.arc(x + 8, y + 10.5, 3.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, x + 15, y + 10.5);

    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'right';
    ctx.fillText(lvText, x + pillW - 6, y + 10.5);

    if (inst.hasManager) {
      const eff = Math.round(inst.efficiency);
      const barX = x + 8;
      const barY = y + 21;
      const barW = Math.max(30, pillW - 56);
      ctx.fillStyle = '#1e293b';
      this.roundRect(ctx, barX, barY, barW, 5.5, 3);
      ctx.fill();

      ctx.fillStyle = eff >= 60 ? '#22c55e' : eff >= 35 ? '#f59e0b' : '#ef4444';
      this.roundRect(ctx, barX, barY, Math.max(4, (barW * eff) / 100), 5.5, 3);
      ctx.fill();

      ctx.fillStyle = eff < 40 ? '#fca5a5' : '#cbd5e1';
      ctx.font = '700 9.5px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(eff < 40 ? 'Tekrar!' : `${eff}%`, x + pillW - 6, barY + 2.8);
    }
    ctx.restore();
  }

  drawEmptyPlot(ctx, plot) {
    const iso = this.gridToIso(plot.gx, plot.gy);
    const isHovered = this.hoveredPlotId === plot.id;
    // Boş imar parseli — köşesinde küçük çevre apartmanı ile şehir bütünlüğü bozulmaz!
    this.drawDiamond(ctx, iso.x, iso.y, TILE_W * 0.96, TILE_H * 0.96, '#94a3b8', '#64748b', 0.9);
    this.drawDiamond(
      ctx, iso.x, iso.y, TILE_W * 0.84, TILE_H * 0.84,
      isHovered ? 'rgba(56, 189, 248, 0.45)' : 'rgba(52, 211, 153, 0.25)',
      isHovered ? '#0284c7' : '#059669',
      isHovered ? 2 : 1.2
    );

    // Arka köşede minik bir komşu apartman bloğu (boş arsa bile şehrin içinde dursun)
    this.drawApartmentBlock(
      ctx, iso.x - 24, iso.y - 8, 18, 9, 18,
      { l: '#cbd5e1', r: '#64748b', t: '#475569', g: '#93c5fd' }
    );

    ctx.save();
    ctx.fillStyle = isHovered ? '#0284c7' : 'rgba(15, 23, 42, 0.8)';
    this.roundRect(ctx, iso.x - 28, iso.y - 8, 62, 20, 6);
    ctx.fill();
    ctx.font = '700 10.5px -apple-system, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+ İnşa Et', iso.x + 3, iso.y + 2);
    ctx.restore();

    const pCenter = this.worldToScreen(iso.x, iso.y);
    const hw = (TILE_W * 0.44) * this.cam.zoom;
    const hh = (TILE_H * 0.48) * this.cam.zoom;
    this.hitBoxes.push({
      plotId: plot.id,
      x1: pCenter.x - hw,
      x2: pCenter.x + hw,
      y1: pCenter.y - hh,
      y2: pCenter.y + hh
    });
  }

  drawSkyAndMountains(ctx, now) {
    // 1. Cities: Skylines Golden-Hour Horizon Sky (üst şerit: yumuşak geçişli gökyüzü, sisli dağlar ve uçak)
    const skyH = Math.min(132, this.height * 0.17);
    const skyGrad = ctx.createLinearGradient(0, 0, this.width, skyH);
    skyGrad.addColorStop(0, '#1d4ed8');
    skyGrad.addColorStop(0.5, '#60a5fa');
    skyGrad.addColorStop(0.84, '#fde68a');
    skyGrad.addColorStop(1, '#fff7ed');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, skyH);

    // Distant misty blue mountain range silhouettes
    ctx.fillStyle = 'rgba(147, 197, 253, 0.62)';
    ctx.beginPath();
    ctx.moveTo(0, skyH);
    ctx.lineTo(this.width * 0.14, skyH * 0.48);
    ctx.lineTo(this.width * 0.28, skyH * 0.72);
    ctx.lineTo(this.width * 0.46, skyH * 0.44);
    ctx.lineTo(this.width * 0.65, skyH * 0.68);
    ctx.lineTo(this.width * 0.82, skyH * 0.38);
    ctx.lineTo(this.width, skyH * 0.6);
    ctx.lineTo(this.width, skyH);
    ctx.closePath();
    ctx.fill();

    // Closer slate-blue mountain layer
    ctx.fillStyle = 'rgba(100, 116, 139, 0.36)';
    ctx.beginPath();
    ctx.moveTo(0, skyH);
    ctx.lineTo(this.width * 0.2, skyH * 0.68);
    ctx.lineTo(this.width * 0.38, skyH * 0.82);
    ctx.lineTo(this.width * 0.58, skyH * 0.62);
    ctx.lineTo(this.width * 0.78, skyH * 0.78);
    ctx.lineTo(this.width, skyH * 0.66);
    ctx.lineTo(this.width, skyH);
    ctx.closePath();
    ctx.fill();

    // Soft atmospheric horizon mist blending sky seamlessly into the metropolis below
    const mistGrad = ctx.createLinearGradient(0, skyH - 18, 0, skyH + 46);
    mistGrad.addColorStop(0, 'rgba(186, 230, 253, 0.72)');
    mistGrad.addColorStop(0.45, 'rgba(224, 242, 254, 0.34)');
    mistGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, skyH - 18, this.width, 64);

    // Tiny airplane flying across the sky with white contrail (Cities: Skylines art!)
    const planeX = ((now * 0.018) % (this.width + 160)) - 80;
    const planeY = skyH * 0.42;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(planeX - 55, planeY + 4);
    ctx.lineTo(planeX, planeY);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(planeX, planeY, 5, 1.8, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  render(now) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Grounded Urban Bay & Terrain Base (hiçbir yerde boşluk yok)
    const baseGrad = ctx.createLinearGradient(0, 0, this.width, this.height);
    baseGrad.addColorStop(0, '#4b6b43');
    baseGrad.addColorStop(0.5, '#5b7252');
    baseGrad.addColorStop(1, '#3b5249');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.translate(this.cam.x, this.cam.y);
    ctx.scale(this.cam.zoom, this.cam.zoom);

    this.hitBoxes = [];

    // 2. Full-Bleed Metropolitan Ground, Shimmering Bay Water, Suspension Bridges & Asphalt Boulevards
    for (let gx = -WORLD_PAD; gx < CORE_W + WORLD_PAD; gx++) {
      for (let gy = -WORLD_PAD; gy < CORE_H + WORLD_PAD; gy++) {
        const iso = this.gridToIso(gx, gy);
        const inCore = gx >= 0 && gx < CORE_W && gy >= 0 && gy < CORE_H;
        const isBay = this.isBayTile(gx, gy);
        const isHwy = this.isBridgeOrHighway(gx, gy);

        if (isBay && !isHwy) {
          // Sakin, göz yormayan, titreşimsiz pürüzsüz körfez suyu
          const waterCol = '#4777a6';
          this.drawDiamond(ctx, iso.x, iso.y, TILE_W + 2, TILE_H + 2, waterCol);
        } else if (isHwy) {
          // Highway / Suspension Bridge Deck
          this.drawDiamond(ctx, iso.x, iso.y, TILE_W, TILE_H, isBay ? '#cbd5e1' : '#94a3b8', '#475569', 0.8);
          this.drawDiamond(ctx, iso.x, iso.y, TILE_W * 0.78, TILE_H * 0.78, '#334155');
          ctx.save();
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 1.3;
          ctx.setLineDash([6, 6]);
          if (gy === 4) {
            ctx.beginPath();
            ctx.moveTo(iso.x - TILE_W * 0.25, iso.y - TILE_H * 0.25);
            ctx.lineTo(iso.x + TILE_W * 0.25, iso.y + TILE_H * 0.25);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(iso.x + TILE_W * 0.25, iso.y - TILE_H * 0.25);
            ctx.lineTo(iso.x - TILE_W * 0.25, iso.y + TILE_H * 0.25);
            ctx.stroke();
          }
          ctx.restore();
        } else if (inCore) {
          const isRoadX = gy % 2 === 0;
          const isRoadY = gx % 2 === 0;
          if (isRoadX || isRoadY) {
            this.drawDiamond(ctx, iso.x, iso.y, TILE_W, TILE_H, '#cbd5e1', '#94a3b8', 0.7);
            this.drawDiamond(ctx, iso.x, iso.y, TILE_W * 0.78, TILE_H * 0.78, '#374151');
            ctx.save();
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([5, 5]);
            if (isRoadX && !isRoadY) {
              ctx.beginPath();
              ctx.moveTo(iso.x - TILE_W * 0.24, iso.y - TILE_H * 0.24);
              ctx.lineTo(iso.x + TILE_W * 0.24, iso.y + TILE_H * 0.24);
              ctx.stroke();
            } else if (isRoadY && !isRoadX) {
              ctx.beginPath();
              ctx.moveTo(iso.x + TILE_W * 0.24, iso.y - TILE_H * 0.24);
              ctx.lineTo(iso.x - TILE_W * 0.24, iso.y + TILE_H * 0.24);
              ctx.stroke();
            }
            ctx.restore();
          } else {
            this.drawDiamond(ctx, iso.x, iso.y, TILE_W, TILE_H, '#64748b', '#475569', 0.6);
          }
        } else {
          // Outer dense urban concrete / muted natural park terrain
          const dist = Math.hypot(gx - 3, gy - 4);
          const col = dist < 8.6 ? '#7b8794' : (this.hash(gx, gy) > 0.5 ? '#587846' : '#4b6b3c');
          this.drawDiamond(ctx, iso.x, iso.y, TILE_W + 1, TILE_H + 1, col, 'rgba(30,41,59,0.16)', 0.5);
        }
      }
    }

    // 3. Bay Boats/Ferries & City Traffic
    this.boats.forEach((b) => this.drawBoat(ctx, b));
    this.vehicles.forEach((v) => this.drawVehicle(ctx, v));

    // Suspension bridge pylons over the bay
    this.drawSuspensionBridgePylon(ctx, 2, 10.6);
    this.drawSuspensionBridgePylon(ctx, 2, -3.5);

    // 4. Depth-Sorted Metropolis: Dense Apartment Clusters, Wind Turbines, Parks & Playable Buildings
    const renderQueue = [];
    this.worldDecor.forEach((item) => renderQueue.push({ depth: item.gx + item.gy, kind: item.kind, data: item }));
    CITY_PLOTS.forEach((plot) => renderQueue.push({ depth: plot.gx + plot.gy, kind: 'plot', data: plot }));
    renderQueue.sort((a, b) => a.depth - b.depth);

    renderQueue.forEach((entry) => {
      if (entry.kind === 'apt_cluster') {
        const iso = this.gridToIso(entry.data.gx, entry.data.gy);
        entry.data.towers.forEach((tw) => {
          this.drawApartmentBlock(ctx, iso.x + tw.ox, iso.y + tw.oy, tw.w, tw.d, tw.h, tw.pal);
        });
      } else if (entry.kind === 'turbine') {
        this.drawWindTurbine(ctx, entry.data.gx, entry.data.gy, entry.data.phase, now);
      } else if (entry.kind === 'park_trees') {
        const iso = this.gridToIso(entry.data.gx, entry.data.gy);
        this.drawRealisticTree(ctx, iso.x - 14, iso.y - 2, 0.9);
        this.drawRealisticTree(ctx, iso.x + 14, iso.y + 4, 0.8);
      } else if (entry.kind === 'plot') {
        const plot = entry.data;
        const inst = this.store.state.placed[plot.id];
        if (inst) this.drawBuilding(ctx, plot, inst, now);
        else this.drawEmptyPlot(ctx, plot);
      }
    });

    // Floating +€ Income Particles
    this.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.font = '800 13px -apple-system, sans-serif';
      ctx.fillStyle = p.color;
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    ctx.restore(); // exit world camera transform

    // 5. Screen-Space Cities: Skylines Golden-Hour Atmosphere: Distant Mountains, Sky, Airplane & Warm Sun Flare!
    this.drawSkyAndMountains(ctx, now);

    // Warm golden sunlight bloom from top-right (matching the uploaded Cities: Skylines artwork!)
    const sunGrad = ctx.createRadialGradient(
      this.width * 0.96, this.height * 0.08, 12,
      this.width * 0.96, this.height * 0.08, Math.max(this.width, this.height) * 0.58
    );
    sunGrad.addColorStop(0, 'rgba(255, 247, 214, 0.42)');
    sunGrad.addColorStop(0.35, 'rgba(253, 224, 150, 0.16)');
    sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.restore();
  }
}
