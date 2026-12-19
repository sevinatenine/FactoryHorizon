import { perlin } from "./perlin.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const hotbarSlots = 9;
const hotbarItemSlots = 8;
const UI = { cell: 0, pad: 0, hotbar: {}, inv: {} };

var items = {
    pickaxe: {
        name: "Pickaxe",
        stackable: false
    }
};

var player = {
    inventory: {
        hotbar: Array.from({ length: 8 }).map(e => { return { type: "pickaxe", qty: 1 } }),
        backpack: Array.from({ length: 32 }).map(e => { return { type: "", qty: 0 } })
    },
    x: 0,
    y: 0
};

const TILE_LOOKUP = [
    "dirt", "grass", "gravel", "clay", "stone", "sand",
    "ironVein", "copperVein", "coalVein", "goldVein", "tinVein", "leadVein",
    "cave"
];
const CAVE = TILE_LOOKUP.indexOf("cave");

const TILE_IMAGES = [];

for (var i = 0; i < TILE_LOOKUP.length; i++) {
    var img = new Image();
    img.src = "./assets/tiles/" + TILE_LOOKUP[i] + ".png";
    TILE_IMAGES[i] = img;
}

const CHUNK_SIZE = 16;
const CHUNK_RADIUS = 3;

var chunks = new Map();

function tileToId(tile) {
    return TILE_LOOKUP.indexOf(tile);
}

function idToTile(id) {
    return TILE_LOOKUP[id];
}

function coordsToChunk(x, y) {
    return {
        x: Math.floor(x / CHUNK_SIZE),
        y: Math.floor(y / CHUNK_SIZE)
    };
}

function chunkToID(chunk) {
    return `${chunk.x},${chunk.y}`;
}

function getPointsInCircle(cx, cy, r) {
  const points = [];
  const rSquared = r * r;

  for (let x = cx - r; x <= cx + r; x++) {
    for (let y = cy - r; y <= cy + r; y++) {
      const dx = x - cx;
      const dy = y - cy;
      
      if (dx * dx + dy * dy <= rSquared) {
        points.push({ x, y });
      }
    }
  }

  return points;
}

function fbm(x, y, octaves = 4, lacunarity = 2, gain = 0.5) {
    let sum = 0, amp = 1, freq = 1, norm = 0;

    for (let i = 0; i < octaves; i++) {
        sum += perlin.get(x * freq + i * 100, y * freq + i * 100) * amp;
        norm += amp;
        amp *= gain;
        freq *= lacunarity;
    }

    return sum / norm;
}

function generateTerrain(chunk, type) {
    const xStart = chunk.x * CHUNK_SIZE;
    const yStart = chunk.y * CHUNK_SIZE;
    const grid = [];

    for (let yOffset = 0; yOffset < CHUNK_SIZE; yOffset++) {
        const row = [];
        for (let xOffset = 0; xOffset < CHUNK_SIZE; xOffset++) {
            const wx = xStart + xOffset;
            const wy = yStart + yOffset;

            if (type == "surface") {
                row.push(surfaceTile(wx, wy));
            } else if (type == "under") {
                row.push(tileToId(Math.random() < 0.1 ? "ironVein" : "stone"));
            }
        }
        grid.push(row);
    }
    return grid;
}

function surfaceTile(wx, wy) {
    const base   = fbm(wx * 0.04, wy * 0.04, 4);
    const detail = fbm(wx * 0.3 + 500, wy * 0.3 + 500, 2) * 0.15;
    const n = base + detail;

    const clay   = fbm(wx * 0.08 + 2000, wy * 0.08 + 2000, 3);
    const gravel = fbm(wx * 0.10 + 4000, wy * 0.10 + 4000, 3);

    if (clay > 0.22)   return tileToId("clay");
    if (gravel > 0.22) return tileToId("gravel");
    return tileToId(n > -0.02 ? "grass" : "dirt");
}

function processChunks(playerX, playerY) {
    var playerChunk = coordsToChunk(playerX, playerY);

    var chunkPoints = getPointsInCircle(playerChunk.x, playerChunk.y, CHUNK_RADIUS);


    for (var i of chunkPoints) {
        var key = chunkToID(i);

        var c = chunks.get(key);
        if (!c || !c?.generated) {
            var surfaceGrid = generateTerrain(i, "surface");
            var underGrid = generateTerrain(i, "under");

            chunks.set(key, {
                generated: true,
                surface: surfaceGrid,
                under: underGrid
            });
        }
    }
}

var selectedSlot = 0;

let width = 0, height = 0;

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeLayout();
}

const observer = new ResizeObserver(resizeCanvas);
observer.observe(canvas);

resizeCanvas();

const COLORS = {
    hotbarRim: "#212121",
    hotbarFill: "#434343",
    hotbarBorder: "white",
    hotbarSelect: "#2c56fc"
};

const IMAGES_TO_LOAD = {
    hotbarMenu: "./assets/hotbarMenu.png"
};

const IMAGES = {};

for (var i of Object.entries(IMAGES_TO_LOAD)) {
    var img = new Image();
    img.src = i[1];
    IMAGES[i[0]] = img;
}

var lastChunkKey = "";
function onPlayerMove() {
    const key = chunkToID(coordsToChunk(player.x, player.y));
    if (key === lastChunkKey) return;
    lastChunkKey = key;
    processChunks(player.x, player.y);
}

processChunks(player.x, player.y);

var keysDown = {};

var mouseX = 0, mouseY = 0;
var inventoryOpen = false;

function computeLayout() {
    const PAD_RATIO = 0.15;
    const MARGIN = 10;
    const invCols = 8, invRows = 4;

    const span = n => n * (1 + PAD_RATIO) + PAD_RATIO;

    const fitW = (width - MARGIN * 2) / span(hotbarSlots);
    const fitH = (height - MARGIN * 3) / (span(1) + span(invRows));
    const preferred = Math.max(height / 16, width / 40);

    const cell = Math.floor(Math.max(32, Math.min(preferred, fitW, fitH, 72)));
    const pad = Math.round(cell * PAD_RATIO);

    const hotbarW = (cell + pad) * hotbarSlots + pad;
    const hotbarH = cell + pad * 2;
    const hotbarX = Math.round(width / 2 - hotbarW / 2);
    const hotbarY = height - hotbarH - MARGIN;

    const invW = (cell + pad) * invCols + pad;
    const invH = (cell + pad) * invRows + pad;
    const invX = Math.round(width / 2 - invW / 2);
    const invY = hotbarY - invH - MARGIN;

    Object.assign(UI, {
        cell, pad,
        hotbar: { x: hotbarX, y: hotbarY, w: hotbarW, h: hotbarH },
        inv: { x: invX, y: invY, w: invW, h: invH }
    });
}

function slotRect(panel, index, cols) {
    return {
        x: panel.x + UI.pad + (UI.cell + UI.pad) * (index % cols),
        y: panel.y + UI.pad + (UI.cell + UI.pad) * Math.floor(index / cols),
        w: UI.cell, h: UI.cell
    };
}

function drawPanel(p) {
    ctx.fillStyle = COLORS.hotbarRim;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 1;
    ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
}

function drawSlot(r, selected) {
    ctx.fillStyle = COLORS.hotbarFill;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? COLORS.hotbarSelect : COLORS.hotbarBorder;
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
}

function drawHotbar() {
    ctx.save();
    drawPanel(UI.hotbar);

    ctx.font = `${Math.round(UI.cell * 0.2)}px monospace`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    for (let i = 0; i < hotbarSlots; i++) {
        const r = slotRect(UI.hotbar, i, hotbarSlots);

        if (i < hotbarItemSlots) {
            drawSlot(r, i === selectedSlot);
            ctx.fillStyle = "white";
            ctx.fillText(String(i + 1), r.x + 4, r.y + 5);
        } else {
            ctx.fillStyle = COLORS.hotbarFill;
            ctx.fillRect(r.x, r.y, r.w, r.h);
            ctx.drawImage(IMAGES.hotbarMenu, r.x, r.y - 1, r.w, r.h);
        }
    }
    ctx.restore();
}

function drawInventory() {
    ctx.save();
    drawPanel(UI.inv);
    for (let i = 0; i < 32; i++) {
        drawSlot(slotRect(UI.inv, i, 8), false);
    }
    ctx.restore();
}

const camera = { x: player.x, y: player.y };
const CAMERA_LAG = 8;

const TILE_SIZE = 32;

function getChunkAt(tx, ty) {
    return chunks.get(chunkToID(coordsToChunk(tx, ty)));
}

function localIndex(tx, ty) {
    return {
        x: ((tx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE,
        y: ((ty % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE
    };
}

function getTile(tx, ty) {
    const c = getChunkAt(tx, ty);
    if (!c) return -1;
    const { x, y } = localIndex(tx, ty);
    const s = c.surface[y][x];
    return s !== -1 ? s : c.under[y][x];
}

function isSolid(tx, ty) {
    const c = getChunkAt(tx, ty);
    if (!c) return true;
    const { x, y } = localIndex(tx, ty);
    return c.surface[y][x] === -1 && c.under[y][x] !== CAVE;
}

function updateCamera(dt) {
    const t = 1 - Math.exp(-CAMERA_LAG * dt);
    camera.x += (player.x - camera.x) * t;
    camera.y += (player.y - camera.y) * t;
}

let camX = 0, camY = 0;

function drawWorld() {
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    camX = camera.x * TILE_SIZE - width / 2;
    camY = camera.y * TILE_SIZE - height / 2;

    const x0 = Math.floor(camX / TILE_SIZE);
    const y0 = Math.floor(camY / TILE_SIZE);
    const x1 = Math.floor((camX + width) / TILE_SIZE);
    const y1 = Math.floor((camY + height) / TILE_SIZE);

    for (let ty = y0; ty <= y1; ty++) {
        for (let tx = x0; tx <= x1; tx++) {
            const id = getTile(tx, ty);
            if (id < 0) continue;

            const img = TILE_IMAGES[id];
            if (!img.complete) continue;

            const sx = Math.round(tx * TILE_SIZE - camX);
            const sy = Math.round(ty * TILE_SIZE - camY);
            ctx.drawImage(img, sx, sy, TILE_SIZE, TILE_SIZE);

            if (miningTile && miningCoords.x == tx && miningCoords.y == ty) {
                ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
            }
        }
    }

    const px = Math.round(player.x * TILE_SIZE - camX - TILE_SIZE / 2);
    const py = Math.round(player.y * TILE_SIZE - camY - TILE_SIZE / 2);
    ctx.fillStyle = "#e33";
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

    ctx.restore();
}

var miningTile = false;
var miningCoords = { x: 0, y: 0 };
var miningProgress = 0;

function startMiningTile(tx, ty) {
    miningCoords = { x: tx, y: ty };
    miningTile = true;
    miningProgress = 10;
}

function stopMiningTile() {
    miningTile = false;
    miningProgress = 0;
}

// const c = getChunkAt(tx, ty);
//     if (!c) return;
//     const { x, y } = localIndex(tx, ty);

//     if (c.surface[y][x] !== -1) {
//         c.surface[y][x] = -1;
//     } else if (c.under[y][x] !== CAVE) {
//         // addToInventory(idToTile(c.under[y][x]), 1);
//         c.under[y][x] = CAVE;
//     }

function drawUI() {
    drawHotbar();
    if (inventoryOpen) drawInventory();
}

function collides(px, py, x, y, w, h) {
    return px >= x && px <= x + w && py >= y && py <= y + h;
}

let lastTime = performance.now();

function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    
    for (var i = 1; i <= 8; i++) {
        if (keysDown[i]) {
            selectedSlot = i - 1;
        }
    }

    const speed = 0.1;
    let moved = false;
    if (keysDown["w"]) { player.y -= speed; moved = true; }
    if (keysDown["s"]) { player.y += speed; moved = true; }
    if (keysDown["a"]) { player.x -= speed; moved = true; }
    if (keysDown["d"]) { player.x += speed; moved = true; }
    if (moved) onPlayerMove();

    updateCamera(dt);

    ctx.clearRect(0, 0, width, height);
    drawWorld();
    drawUI();
    requestAnimationFrame(tick);
}

window.addEventListener("keydown", (event) => {
    keysDown[event.key] = true;
    if (event.code == "KeyE" && !event.repeat) {
        if (inventoryOpen) {
            inventoryOpen = false;
        } else {
            inventoryOpen = true;
        }
    } else if (event.code == "Escape" && !event.repeat) {
        if (inventoryOpen) inventoryOpen = false;
    }
});

window.addEventListener("keyup", (event) => {
    keysDown[event.key] = false;
});

window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
});

window.addEventListener("mousedown", (event) => {
    const b = slotRect(UI.hotbar, hotbarSlots - 1, hotbarSlots);
    if (collides(event.clientX, event.clientY, b.x, b.y, b.w, b.h)) {
        inventoryOpen = !inventoryOpen;
    } else {
        if (!inventoryOpen) {
            const tx = Math.floor((event.clientX + camX) / TILE_SIZE);
            const ty = Math.floor((event.clientY + camY) / TILE_SIZE);
            startMiningTile(tx, ty);
        }
    }
});

window.addEventListener("mouseup", (event) => {
    if (miningTile) {
        stopMiningTile();
    }
})

requestAnimationFrame(tick);