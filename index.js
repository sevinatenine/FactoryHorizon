import { perlin } from "./perlin.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const hotbarSlots = 9;
const hotbarItemSlots = 8;
const UI = { cell: 0, pad: 0, hotbar: {}, inv: {} };

var items = {
    ironPickaxe: { name: "Iron Pickaxe", stackable: false, tool: { type: "pickaxe", speed: 2, tier: 2 } },
    copperPickaxe: { name: "Copper Pickaxe", stackable: false, tool: { type: "pickaxe", speed: 1.5, tier: 1 } },
    goldPickaxe: { name: "Gold Pickaxe", stackable: false, tool: { type: "pickaxe", speed: 3, tier: 1 } },
    ironShovel: { name: "Iron Shovel", stackable: false, tool: { type: "shovel", speed: 2, tier: 2 } },
    copperShovel: { name: "Copper Shovel", stackable: false, tool: { type: "shovel", speed: 1.5, tier: 1 } },
    goldShovel: { name: "Gold Shovel", stackable: false, tool: { type: "shovel", speed: 3, tier: 1 } },
    dirt: { name: "Dirt", stackable: true, maxStack: 99 },
    dirtBlock: { name: "Dirt Block", stackable: true, maxStack: 99, place: "dirt" },
    gravel: { name: "Gravel", stackable: true, maxStack: 99, place: "gravel" },
    gravelBlock: { name: "Gravel Block", stackable: true, maxStack: 99, place: "gravel" },
    sand: { name: "Sand", stackable: true, maxStack: 99, place: "sand" },
    sandBlock: { name: "Sand Block", stackable: true, maxStack: 99, place: "sand" },
    clay: { name: "Clay", stackable: true, maxStack: 99, place: "clay" },
    clayBlock: { name: "Clay Block", stackable: true, maxStack: 99, place: "clay" },
    stone: { name: "Stone", stackable: true, maxStack: 99 },
    ironOre: { name: "Iron Ore", stackable: true, maxStack: 99 },
    copperOre: { name: "Copper Ore", stackable: true, maxStack: 99 },
    coal: { name: "Coal", stackable: true, maxStack: 99 },
    goldOre: { name: "Gold Ore", stackable: true, maxStack: 99 },
    tinOre: { name: "Tin Ore", stackable: true, maxStack: 99 },
    leadOre: { name: "Lead Ore", stackable: true, maxStack: 99 },
    log: { name: "Log", stackable: true, maxStack: 99 },
    stick: { name: "Stick", stackable: true, maxStack: 99 },
    workbench: { name: "Workbench", stackable: true, maxStack: 99, placeObject: "workbench" },
    chest: { name: "Chest", stackable: true, maxStack: 99, placeObject: "chest" },
    smelter: { name: "Smelter", stackable: true, maxStack: 99, placeObject: "smelter" },
    kiln: { name: "Kiln", stackable: true, maxStack: 99 },
    berry: { name: "Berry", stackable: true, maxStack: 99 },
    plank: { name: "Plank", stackable: true, maxStack: 99 },
    cobblestone: { name: "Cobblestone", stackable: true, maxStack: 99, placeObject: "cobblestone" },
    plankBlock: { name: "Plank Block", stackable: true, maxStack: 99, placeObject: "plankBlock" },
    ironIngot:   { name: "Iron Ingot",   stackable: true, maxStack: 99 },
    copperIngot: { name: "Copper Ingot", stackable: true, maxStack: 99 },
    tinIngot:    { name: "Tin Ingot",    stackable: true, maxStack: 99 },
    leadIngot:   { name: "Lead Ingot",   stackable: true, maxStack: 99 },
    goldIngot:   { name: "Gold Ingot",   stackable: true, maxStack: 99 },
};

var blocks = {
    grass: { name: "Grass", layer: "surface", drops: "dirt", time: 0.5, tags: ["shovel"] },
    dirt: { name: "Dirt", layer: "surface", drops: "dirt", time: 0.5, tags: ["shovel"] },
    gravel: { name: "Gravel", layer: "surface", drops: "gravel", time: 0.7, tags: ["shovel"] },
    clay: { name: "Clay", layer: "surface", drops: "clay", time: 0.8, tags: ["shovel"] },
    sand: { name: "Sand", layer: "surface", drops: "sand", time: 0.5, tags: ["shovel"] },

    stone: { name: "Stone", layer: "under", drops: "stone", time: 1.5, tags: ["pickaxe"] },
    coalVein: { name: "Coal Vein", layer: "under", drops: "coal", time: 1.8, tags: ["pickaxe"] },
    ironVein: { name: "Iron Vein", layer: "under", drops: "ironOre", time: 2.0, tags: ["pickaxe"] },
    copperVein: { name: "Copper Vein", layer: "under", drops: "copperOre", time: 2.0, tags: ["pickaxe"], tier: 1 },
    tinVein: { name: "Tin Vein", layer: "under", drops: "tinOre", time: 2.2, tags: ["pickaxe"], tier: 1 },
    leadVein: { name: "Lead Vein", layer: "under", drops: "leadOre", time: 2.2, tags: ["pickaxe"], tier: 1 },
    goldVein: { name: "Gold Vein", layer: "under", drops: "goldOre", time: 3.0, tags: ["pickaxe"], tier: 2 },

    cave: { name: "Cave", layer: "under", drops: null, time: 0 },
    water: { name: "Water", layer: "surface", drops: null, time: 0, mineable: false, walkable: false, frames: ["water0", "water1"] },
    oil: { name: "Oil", layer: "surface", drops: null, time: 0, mineable: false, walkable: false },
};

var objects = {
    tree: {
        name: "Tree", time: 1.5, tags: ["axe"], solid: true,
        sprites: ["treeTop", "treeBottom"],
        drops: [{ item: "log", min: 2, max: 4 }, { item: "stick", min: 1, max: 2, chance: 0.5 }]
    },
    bush: {
        name: "Bush", time: 0.4, tags: [], solid: false,
        sprites: ["bush"],
        drops: [{ item: "berry", min: 1, max: 3 }, { item: "stick", chance: 0.3 }]
    },
    workbench: {
        name: "Workbench", time: 1, tags: ["axe"], solid: true,
        w: 2, sprites: ["workbenchLeft", "workbenchRight"],
        drops: "workbench", ui: "workbench", slots: 10
    },
    chest: {
        name: "Chest", time: 1, tags: ["axe"], solid: true,
        sprites: ["chest"], drops: "chest", ui: "chest", slots: 16
    },
    cobblestone: {
        name: "Cobblestone", time: 0.75, tags: ["pickaxe"], solid: true,
        sprites: ["cobblestone"],
        drops: "cobblestone"
    },
    plankBlock: {
        name: "Plank Block", time: 0.75, tags: ["pickaxe"], solid: true,
        sprites: ["plankBlock"],
        drops: "plankBlock"
    },
    smelter: {
        name: "Smelter", time: 1, tags: ["pickaxe"], solid: true,
        sprites: ["smelter"], drops: "smelter", ui: "smelter", slots: 3
    },
};

const recipies = [
    { for: "plank", qty: 2, type: "noOrder", ingredients: { log: 1 } },
    { for: "gravel", qty: 3, type: "noOrder", ingredients: { dirt: 1, stone: 1, sand: 1 } },
    { for: "stick", qty: 4, type: "noOrder", ingredients: { plank: 1 } },
    { for: "cobblestone", qty: 4, type: "noOrder", ingredients: { stone: 4 } },
    { for: "plankBlock", qty: 1, type: "noOrder", ingredients: { plank: 4 } },
    { for: "plank", qty: 4, type: "noOrder", ingredients: { plankBlock: 1 } },
    { for: "dirtBlock", qty: 4, type: "noOrder", ingredients: { dirt: 4 } },
    { for: "sandBlock", qty: 4, type: "noOrder", ingredients: { sand: 4 } },
    { for: "clayBlock", qty: 4, type: "noOrder", ingredients: { clay: 4 } },
    { for: "gravelBlock", qty: 4, type: "noOrder", ingredients: { gravel: 4 } },
    {
        for: "workbench",
        qty: 1,
        type: "ordered",
        recipie: [
            ["log", "log"],
            ["plank", "plank"]
        ]
    }
];

const toolRecipes = [];
for (const m of ["iron", "copper", "gold"]) {
    const ing = m + "Ingot";
    toolRecipes.push(
        { for: m + "Pickaxe", qty: 1, type: "ordered", recipie: [
            [ing, ing, ing], ["", "stick", ""], ["", "stick", ""]] },
        { for: m + "Shovel", qty: 1, type: "ordered", recipie: [
            ["", ing, ""], ["", "stick", ""], ["", "stick", ""]] },
    );
}

const recipies3x3 = [
    ...recipies.filter(r => r.type !== "ordered"),
    {
        for: "chest", qty: 1, type: "ordered", recipie: [
            ["plank", "plank", "plank"],
            ["plank", "", "plank"],
            ["plank", "plank", "plank"]
        ]
    },
    ...toolRecipes,
    { for: "smelter", qty: 1, type: "ordered", recipie: [
        ["cobblestone","cobblestone","cobblestone"],
        ["cobblestone","","cobblestone"],
        ["cobblestone","cobblestone","cobblestone"]
    ]},

];

const smelting = {
    ironOre:   { out: "ironIngot",   time: 4 },
    copperOre: { out: "copperIngot", time: 3 },
    tinOre:    { out: "tinIngot",    time: 3 },
    leadOre:   { out: "leadIngot",   time: 3 },
    goldOre:   { out: "goldIngot",   time: 5 },
};

const fuels = { coal: 40, log: 12, plank: 6, stick: 3 };

const BLOCK_UI = {
    chest: {
        rows: 2,
        slots(b, panel) {
            return getBlockData(b.x, b.y).slots.map((slot, i) => ({ slot, rect: slotRect(panel, i, 8) }));
        }
    },
    workbench: {
        rows: 3,
        slots(b, panel) {
            const d = getBlockData(b.x, b.y).slots;
            const step = UI.cell + UI.pad;
            const grid = { x: panel.x + step * 1.5, y: panel.y };
            const out = { x: panel.x + step * 6, y: panel.y + step };
            const list = [];
            for (let i = 0; i < 9; i++) list.push({ slot: d[i], rect: slotRect(grid, i, 3) });
            list.push({ slot: d[9], rect: slotRect(out, 0, 1), output: true });
            return list;
        }
    },
    smelter: {
        rows: 2,
        slots(b, panel) {
            const d = getBlockData(b.x, b.y).slots;
            const step = UI.cell + UI.pad;
            const at = (dx, dy) => slotRect({ x: panel.x + step * dx, y: panel.y + step * dy }, 0, 1);
            return [
                { slot: d[0], rect: at(2, 0) },
                { slot: d[1], rect: at(2, 1) },
                { slot: d[2], rect: at(5, 0.5) },
            ];
        },
        drawExtra(b, panel) {
            const d = getBlockData(b.x, b.y);
            const step = UI.cell + UI.pad;
            const rec = d.slots[0].type && smelting[d.slots[0].type];
            const frac = rec ? Math.min(d.progress / rec.time, 1) : 0;
            const bx = panel.x + step * 3.4, by = panel.y + step * 0.5 + UI.pad + UI.cell / 2 - 4;
            ctx.fillStyle = "#222"; ctx.fillRect(bx, by, step * 1.2, 8);
            ctx.fillStyle = "#fff"; ctx.fillRect(bx, by, step * 1.2 * frac, 8);
            const fb = d.burnMax ? Math.max(d.burn / d.burnMax, 0) : 0;
            ctx.fillStyle = "#222"; ctx.fillRect(panel.x + step * 3.2, panel.y + step + UI.pad, 6, UI.cell);
            ctx.fillStyle = "#f80"; ctx.fillRect(panel.x + step * 3.2, panel.y + step + UI.pad + UI.cell * (1 - fb), 6, UI.cell * fb);
        }
    },
};

function blockLayout() {
    if (!openBlock) return null;
    const def = BLOCK_UI[openBlock.type];
    const panel = blockPanelRect(def.rows);
    return { panel, slots: def.slots(openBlock, panel) };
}

const OBJ_IMG = {};
for (const o of Object.values(objects)) {
    for (const name of o.sprites) {
        const img = new Image();
        img.src = `./assets/objects/${name}.png`;
        OBJ_IMG[name] = img;
    }
}

const TILE_LOOKUP = Object.keys(blocks);

const PLAYER_REACH = 12;

var player = {
    inventory: {
        hotbar: Array.from({ 0: { type: "ironPickaxe", qty: 1 }, length: 8 }).map(e => e ? e : { type: "", qty: 0 }),
        backpack: Array.from({ length: 32 }).map(e => { return { type: "", qty: 0 } })
    },
    crafting: Array.from({ length: 4 }, () => ({ type: "", qty: 0 })),
    output: { type: "", qty: 0, output: true },
    x: 0,
    y: 0
};

function heldTool() {
    const s = player.inventory.hotbar[selectedSlot];
    return s && s.type ? items[s.type].tool || null : null;
}

function toolSpeed(block) {
    const t = heldTool();
    if (!t || !block.tags || !block.tags.includes(t.type)) return 1;
    return t.speed;
}

function targetDef(tx, ty) {
    const o = getObject(tx, ty);
    if (o) return objects[o];
    const id = getTile(tx, ty);
    return id < 0 || id === CAVE ? null : blocks[idToTile(id)];
}

const SPEED = 10;

const CAVE = TILE_LOOKUP.indexOf("cave");

const TILE_IMG = {};
{
    const names = new Set();
    for (const [name, b] of Object.entries(blocks)) {
        if (b.frames) b.frames.forEach(f => names.add(f));
        else names.add(name);
    }
    for (const name of names) {
        const img = new Image();
        img.src = `./assets/tiles/${name}.png`;
        TILE_IMG[name] = img;
    }
}

const ITEM_IMG = {};
for (const name of Object.keys(items)) {
    const img = new Image();
    img.src = `./assets/items/${name}.png`;
    ITEM_IMG[name] = img;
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

function rawObject(tx, ty) {
    const c = getChunkAt(tx, ty);
    if (!c) return null;
    const { x, y } = localIndex(tx, ty);
    return c.objects[y][x];
}

function getObject(tx, ty) {
    const v = rawObject(tx, ty);
    return v && typeof v === "object" ? rawObject(v.x, v.y) : v;
}

function getAnchor(tx, ty) {
    const v = rawObject(tx, ty);
    if (!v) return null;
    return typeof v === "object" ? { x: v.x, y: v.y } : { x: tx, y: ty };
}

function addObject(tx, ty, name) {
    const w = objects[name].w ?? 1;
    setObject(tx, ty, name);
    for (let i = 1; i < w; i++) setObject(tx + i, ty, { x: tx, y: ty });
}

function removeObject(ax, ay) {
    const name = getObject(ax, ay);
    const c = getChunkAt(ax, ay);
    const k = `${ax},${ay}`;
    const data = c.blockData.get(k);
    if (data) {
        for (const s of data.slots) {
            if (s.type && !s.output) addToInventory(s.type, s.qty);
        }
        c.blockData.delete(k);
    }
    const w = objects[name].w ?? 1;
    for (let i = 0; i < w; i++) setObject(ax + i, ay, null);
}

function resolveTarget(tx, ty) {
    return getAnchor(tx, ty) ?? { x: tx, y: ty };
}

function setObject(tx, ty, v) {
    const c = getChunkAt(tx, ty);
    if (!c) return;
    const { x, y } = localIndex(tx, ty);
    c.objects[y][x] = v;
}

function canPlace(tx, ty) {
    const s = player.inventory.hotbar[selectedSlot];
    if (!s || !s.type) return false;
    const def = items[s.type];
    if (!def.place && !def.placeObject) return false;

    const c = getChunkAt(tx, ty);
    if (!c || getObject(tx, ty)) return false;
    if (Math.hypot(tx + 0.5 - player.x, ty + 0.5 - player.y) > PLAYER_REACH) return false;

    const { x, y } = localIndex(tx, ty);
    const top = c.surface[y][x];
    if (def.placeObject) {
        const w = objects[def.placeObject].w ?? 1;
        for (let i = 0; i < w; i++) {
            const cc = getChunkAt(tx + i, ty);
            if (!cc || getObject(tx + i, ty)) return false;
            const l = localIndex(tx + i, ty);
            const t = cc.surface[l.y][l.x];
            if (t !== -1 && blocks[idToTile(t)].mineable === false) return false;
        }
        return true;
    }
    return top === -1;
}

function placeTile(tx, ty) {
    if (!canPlace(tx, ty)) return;
    const s = player.inventory.hotbar[selectedSlot];
    const def = items[s.type];
    if (def.placeObject) addObject(tx, ty, def.placeObject);
    else {
        const c = getChunkAt(tx, ty);
        const { x, y } = localIndex(tx, ty);
        c.surface[y][x] = tileToId(def.place);
    }
    if (--s.qty <= 0) { s.type = ""; s.qty = 0; }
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

function hash2(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function generateObjects(chunk, surface) {
    const grid = [];
    for (let y = 0; y < CHUNK_SIZE; y++) {
        const row = [];
        for (let x = 0; x < CHUNK_SIZE; x++) {
            const wx = chunk.x * CHUNK_SIZE + x, wy = chunk.y * CHUNK_SIZE + y;
            let o = null;
            if (surface[y][x] === tileToId("grass")) {
                const forest = fbm(wx * 0.05 + 8000, wy * 0.05 + 8000, 3);
                if (forest > 0.1 && hash2(wx, wy) < 0.35) o = "tree";
                else if (hash2(wx + 5000, wy + 5000) < (forest > 0 ? 0.05 : 0.015)) o = "bush";
            }
            row.push(o);
        }
        grid.push(row);
    }
    return grid;
}

const ORES = [
    { tile: "goldVein", off: 10000, thr: 0.34 },
    { tile: "leadVein", off: 12000, thr: 0.30 },
    { tile: "tinVein", off: 14000, thr: 0.30 },
    { tile: "copperVein", off: 16000, thr: 0.27 },
    { tile: "ironVein", off: 18000, thr: 0.27 },
    { tile: "coalVein", off: 20000, thr: 0.25 },
];

function underTile(wx, wy) {
    for (const o of ORES) {
        if (fbm(wx * 0.12 + o.off, wy * 0.12 + o.off, 3) > o.thr) return tileToId(o.tile);
    }
    return tileToId("stone");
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
                row.push(underTile(wx, wy));
            }
        }
        grid.push(row);
    }
    return grid;
}

function surfaceTile(wx, wy) {
    const base = fbm(wx * 0.04, wy * 0.04, 4);
    const detail = fbm(wx * 0.3 + 500, wy * 0.3 + 500, 2) * 0.15;
    const n = base + detail;

    const clay = fbm(wx * 0.08 + 2000, wy * 0.08 + 2000, 3);
    const gravel = fbm(wx * 0.10 + 4000, wy * 0.10 + 4000, 3);
    const oil = fbm(wx * 0.06 + 6000, wy * 0.06 + 6000, 3);

    if (n < -0.22) return tileToId("water");
    if (oil > 0.25) return tileToId("oil");
    if (n < -0.17) return tileToId("sand");
    if (clay > 0.22) return tileToId("clay");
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
                under: underGrid,
                objects: generateObjects(i, surfaceGrid),
                blockData: new Map()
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
    break0: "./assets/break0.png",
    break1: "./assets/break1.png",
    break2: "./assets/break2.png",
    break3: "./assets/break3.png",
    break4: "./assets/break4.png",
    hotbarMenu: "./assets/hotbarMenu.png",
    arrow: "./assets/arrow.png",
    boxing: "./assets/boxing.png",
    crossOut: "./assets/crossOut.png",
    checkMark: "./assets/checkMark.png"

};

const IMAGES = {};

for (var i of Object.entries(IMAGES_TO_LOAD)) {
    var img = new Image();
    img.src = i[1];
    IMAGES[i[0]] = img;
}

function addToInventory(type, qty = 1) {
    const def = items[type];
    if (!def) return qty;
    const inv = player.inventory;
    const slots = [...inv.hotbar, ...inv.backpack];

    if (def.stackable) {
        for (const s of slots) {
            if (s.type === type && s.qty < def.maxStack) {
                const n = Math.min(qty, def.maxStack - s.qty);
                s.qty += n;
                qty -= n;
                if (qty <= 0) return 0;
            }
        }
    }

    for (const s of slots) {
        if (s.type) continue;
        const n = def.stackable ? Math.min(qty, def.maxStack) : 1;
        s.type = type;
        s.qty = n;
        qty -= n;
        if (qty <= 0) return 0;
    }
    return qty;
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

var draggingItem = false;
var draggingType = null;
var draggingQty = 0;

var openBlock = null;

function getBlockData(tx, ty) {
    const c = getChunkAt(tx, ty);
    const k = `${tx},${ty}`;
    if (!c.blockData.has(k)) {
        const def = objects[getObject(tx, ty)];
        const slots = Array.from({ length: def.slots ?? 0 }, () => ({ type: "", qty: 0 }));
        if (def.ui === "workbench") slots[9].output = true;
        if (def.ui === "smelter") {
            slots[0].accepts = t => !!smelting[t];
            slots[1].accepts = t => !!fuels[t];
            slots[2].takeOnly = true;
        }
        c.blockData.set(k, { slots, smelter: def.ui === "smelter", burn: 0, burnMax: 0, progress: 0 });
    }
    return c.blockData.get(k);
}

function blockPanelRect(rows) {
    const h = (UI.cell + UI.pad) * rows + UI.pad;
    return { x: UI.inv.x, y: UI.inv.y - 10 - h, w: UI.inv.w, h };
}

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

    const playerH = (cell + pad) * 2 + pad;
    const playerX = invX;
    const playerY = invY - playerH - MARGIN;

    const step = cell + pad;
    const craftGrid = { x: playerX + step * 4.5, y: playerY };
    const craftOut = { x: playerX + step * 7, y: playerY + step * 0.5 };

    const iconCount = 6;
    const iconSize = 32;
    const iconPad = 8;

    const infoW = iconPad + (iconSize + iconPad) * iconCount;
    const infoH = 150;
    const infoX = width - infoW - MARGIN;
    const infoY = height - infoH - MARGIN;

    Object.assign(UI, {
        cell, pad,
        hotbar: { x: hotbarX, y: hotbarY, w: hotbarW, h: hotbarH },
        inv: { x: invX, y: invY, w: invW, h: invH },
        player: { x: playerX, y: playerY, w: invW, h: playerH },
        craftGrid, craftOut,
        info: { x: infoX, y: infoY, w: infoW, h: infoH },
        iconPad,
        iconSize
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

            drawItem(player.inventory.hotbar[i], r);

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

    if (!openBlock) {
        drawPanel(UI.player);

        for (let i = 0; i < 4; i++) {
            const r = slotRect(UI.craftGrid, i, 2);
            drawSlot(r, false);
            drawItem(player.crafting[i], r);
        }

        const out = slotRect(UI.craftOut, 0, 1);
        drawSlot(out, false);
        drawItem(player.output, out);

        const arrow = IMAGES.arrow;
        if (arrow.complete && arrow.naturalWidth > 0) {
            const gridRight = UI.craftGrid.x + 2 * (UI.cell + UI.pad);
            const cx = (gridRight + out.x) / 2;
            const cy = out.y + UI.cell / 2;
            const aw = UI.cell * 0.5;
            const ah = aw * arrow.naturalHeight / arrow.naturalWidth;
            ctx.drawImage(arrow, Math.round(cx - aw / 2), Math.round(cy - ah / 2), aw, ah);
        }
    }

    drawPanel(UI.inv);
    for (let i = 0; i < 32; i++) {
        const r = slotRect(UI.inv, i, 8);
        drawSlot(r, false);
        drawItem(player.inventory.backpack[i], r);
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

function updateSmelters(dt) {
    for (const c of chunks.values()) {
        for (const d of c.blockData.values()) {
            if (!d.smelter) continue;
            const [inp, fuel, out] = d.slots;
            const rec = inp.type ? smelting[inp.type] : null;
            if (d.cur !== inp.type) { d.cur = inp.type; d.progress = 0; }
            const roomOut = rec && (!out.type || (out.type === rec.out && out.qty < items[rec.out].maxStack));

            if (d.burn <= 0 && roomOut && fuel.type && fuels[fuel.type]) {
                d.burn = d.burnMax = fuels[fuel.type];
                if (--fuel.qty <= 0) { fuel.type = ""; fuel.qty = 0; }
            }

            if (d.burn > 0) {
                d.burn -= dt;
                if (roomOut) {
                    d.progress += dt;
                    if (d.progress >= rec.time) {
                        d.progress = 0;
                        if (--inp.qty <= 0) { inp.type = ""; inp.qty = 0; }
                        out.type = rec.out;
                        out.qty += 1;
                    }
                } else d.progress = 0;
            } else d.progress = 0;
        }
    }
}

let camX = 0, camY = 0;

var miningTile = false;
var miningCoords = { x: 0, y: 0 };

const MINING_STAGES = 5;

var miningValue = 0;

function miningProgress() { return miningValue; }

function startMiningTile(tx, ty) {
    miningCoords = { x: tx, y: ty };
    miningTile = true;
    miningValue = 0;
}

function stopMiningTile() {
    miningTile = false;
    miningValue = 0;
}

function updateMining(dt) {
    if (!miningTile) return;
    const b = targetDef(miningCoords.x, miningCoords.y);
    if (!b || !b.time) { stopMiningTile(); return; }

    miningValue += dt * toolSpeed(b) / b.time;
    if (miningValue >= 1) {
        mineTile(miningCoords.x, miningCoords.y);
        stopMiningTile();
    }
}

function canMine(tx, ty) {
    const id = getTile(tx, ty);
    if (id < 0) return false;
    const b = targetDef(tx, ty);
    if (!b || b.mineable === false) return false;

    if (b.tier) {
        const t = heldTool();
        if (!t || !b.tags || !b.tags.includes(t.type) || t.tier < b.tier) return false;
    }
    return Math.hypot(tx + 0.5 - player.x, ty + 0.5 - player.y) <= PLAYER_REACH;
}

const INSET = 0.15;

function drawImageFit(img, x, y, w, h) {
    const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.drawImage(img, Math.round(x + (w - dw) / 2), Math.round(y + (h - dh) / 2), dw, dh);
}

function overUI(px, py) {
    const h = UI.hotbar, v = UI.inv, p = UI.player;
    const L = blockLayout();
    return collides(px, py, h.x, h.y, h.w, h.h) ||
        (inventoryOpen && (collides(px, py, v.x, v.y, v.w, v.h) ||
            (L ? collides(px, py, L.panel.x, L.panel.y, L.panel.w, L.panel.h)
                : collides(px, py, p.x, p.y, p.w, p.h))));
}

function drawItem(stack, r) {
    if (!stack || !stack.type) return;
    const img = ITEM_IMG[stack.type];
    if (img && img.complete && img.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = false;

        const ix = r.x + r.w * INSET;
        const iy = r.y + r.h * INSET;
        const iw = r.w * (1 - INSET * 2);
        const ih = r.h * (1 - INSET * 2);
        drawImageFit(img, ix, iy, iw, ih);
    } else {
        ctx.fillStyle = "#888";
        ctx.fillRect(r.x + r.w * 0.2, r.y + r.h * 0.2, r.w * 0.6, r.h * 0.6);
    }
    if (stack.qty > 1) {
        ctx.save();
        ctx.fillStyle = "white";
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.font = `${Math.round(UI.cell * 0.25)}px monospace`;
        ctx.fillText(String(stack.qty), r.x + r.w - 3, r.y + r.h - 2);
        ctx.restore();
    }
}

function drawPlayer() {
    const px = Math.round(player.x * TILE_SIZE - camX - TILE_SIZE / 2);
    const py = Math.round(player.y * TILE_SIZE - camY - TILE_SIZE / 2);
    ctx.fillStyle = "#e33";
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
}

function normDrops(drops) {
    if (!drops) return [];
    if (typeof drops === "string") return [{ item: drops }];
    return drops;
}

function rollDrops(drops) {
    for (const d of normDrops(drops)) {
        if (Math.random() >= (d.chance ?? 1)) continue;
        const min = d.min ?? 1, max = d.max ?? min;
        addToInventory(d.item, min + Math.floor(Math.random() * (max - min + 1)));
    }
}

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

            const b = blocks[idToTile(id)];
            const imgName = b.frames
                ? b.frames[Math.floor(performance.now() / 500) % b.frames.length]
                : idToTile(id);
            const img = TILE_IMG[imgName];
            if (!img || !img.complete || img.naturalWidth === 0) continue;

            const sx = Math.round(tx * TILE_SIZE - camX);
            const sy = Math.round(ty * TILE_SIZE - camY);
            ctx.drawImage(img, sx, sy, TILE_SIZE, TILE_SIZE);

            if (miningTile && miningCoords.x === tx && miningCoords.y === ty) {
                const f = Math.min(Math.floor(miningProgress() * MINING_STAGES), MINING_STAGES - 1);
                ctx.drawImage(IMAGES["break" + f], sx, sy, TILE_SIZE, TILE_SIZE);
            }
        }
    }

    const playerRow = Math.floor(player.y);
    let playerDrawn = false;

    for (let ty = y0; ty <= y1 + 2; ty++) {
        if (!playerDrawn && ty > playerRow) { drawPlayer(); playerDrawn = true; }
        for (let tx = x0 - 1; tx <= x1; tx++) {
            const o = rawObject(tx, ty);
            if (typeof o !== "string") continue;
            const d = objects[o];
            const w = d.w ?? 1, rows = d.sprites.length / w;
            d.sprites.forEach((name, i) => {
                const img = OBJ_IMG[name];
                if (!img || !img.complete || img.naturalWidth === 0) return;
                const c = i % w, r = Math.floor(i / w);
                ctx.drawImage(img,
                    Math.round((tx + c) * TILE_SIZE - camX),
                    Math.round((ty + 1 - rows + r) * TILE_SIZE - camY),
                    TILE_SIZE, TILE_SIZE);
            });

            if (miningTile && miningCoords.x === tx && miningCoords.y === ty) {
                const f = Math.min(Math.floor(miningProgress() * MINING_STAGES), MINING_STAGES - 1);
                ctx.drawImage(IMAGES["break" + f], Math.round(tx * TILE_SIZE - camX), Math.round(ty * TILE_SIZE - camY), TILE_SIZE, TILE_SIZE);
            }
        }
    }
    if (!playerDrawn) drawPlayer();

    ctx.restore();
}

function mineTile(tx, ty) {
    const a = getAnchor(tx, ty);
    if (a) {
        rollDrops(objects[getObject(a.x, a.y)].drops);
        removeObject(a.x, a.y);
        return;
    }

    const c = getChunkAt(tx, ty);
    if (!c) return;
    const { x, y } = localIndex(tx, ty);

    if (c.surface[y][x] !== -1) {
        rollDrops(blocks[idToTile(c.surface[y][x])].drops);
        c.surface[y][x] = -1;
    } else if (c.under[y][x] !== CAVE) {
        rollDrops(blocks[idToTile(c.under[y][x])].drops);
        c.under[y][x] = CAVE;
    }
}

function drawInfo() {
    const p = UI.info;
    drawPanel(p);

    const tx = Math.floor((mouseX + camX) / TILE_SIZE);
    const ty = Math.floor((mouseY + camY) / TILE_SIZE);
    const def = overUI(mouseX, mouseY) ? null : targetDef(tx, ty);

    ctx.save();
    ctx.fillStyle = "white";
    ctx.font = `${Math.round(UI.cell * 0.25)}px monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(def ? def.name : "-", p.x + 8, p.y + 8);

    if (def && def.mineable !== false) {
        const need = def.tier ?? 0;
        const works = t => t && def.tags && def.tags.includes(t.type) && t.tier >= need;

        const list = [];
        if (!need) list.push({ id: "hand", img: IMAGES.boxing });
        for (const [key, it] of Object.entries(items)) {
            if (works(it.tool)) list.push({ id: key, img: ITEM_IMG[key] });
        }

        const stack = player.inventory.hotbar[selectedSlot];
        const heldId = stack && stack.type && items[stack.type].tool ? stack.type : "hand";

        const entries = list.map(e => ({ ...e, mark: e.id === heldId ? IMAGES.checkMark : null }));

        if (!list.some(e => e.id === heldId)) {
            entries.unshift({
                id: heldId,
                img: heldId === "hand" ? IMAGES.boxing : ITEM_IMG[heldId],
                mark: IMAGES.crossOut
            });
        }

        ctx.imageSmoothingEnabled = false;
        entries.forEach((e, i) => {
            const x = p.x + UI.iconPad + (UI.iconSize + UI.iconPad) * i;
            const y = p.y + 40;
            if (e.img && e.img.complete && e.img.naturalWidth > 0) {
                ctx.drawImage(e.img, x, y, UI.iconSize, UI.iconSize);
            }
            if (e.mark && e.mark.complete && e.mark.naturalWidth > 0) {
                ctx.drawImage(e.mark, x, y, UI.iconSize, UI.iconSize);
            }
        });

        const drops = normDrops(def.drops);
        const rowY = p.y + 40 + UI.iconSize + 10;
        ctx.font = `${Math.max(10, Math.round(UI.cell * 0.2))}px monospace`;
        ctx.textBaseline = "top";

        drops.forEach((d, i) => {
            const x = p.x + UI.iconPad + (UI.iconSize + UI.iconPad) * i;
            const img = ITEM_IMG[d.item];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, x, rowY, UI.iconSize, UI.iconSize);
            } else {
                ctx.fillStyle = "#888";
                ctx.fillRect(x + 6, rowY + 6, UI.iconSize - 12, UI.iconSize - 12);
            }

            const min = d.min ?? 1, max = d.max ?? min;
            ctx.fillStyle = "white";
            ctx.fillText(min === max ? `${min}` : `${min}-${max}`, x, rowY + UI.iconSize + 2);

            if ((d.chance ?? 1) < 1) {
                ctx.fillStyle = "#aaa";
                ctx.fillText(`${Math.round(d.chance * 100)}%`, x, rowY + UI.iconSize + 2 + 14);
            }
        });
    }
    ctx.restore();
}

function drawBlockUI() {
    const L = blockLayout();
    if (!L) return;
    drawPanel(L.panel);
    for (const { slot, rect } of L.slots) {
        drawSlot(rect, false);
        drawItem(slot, rect);
    }
    const ex = BLOCK_UI[openBlock.type].drawExtra;
    if (ex) ex(openBlock, L.panel);
}

function drawUI() {
    drawHotbar();

    if (inventoryOpen) {
        drawInventory();
        drawBlockUI();
    }

    if (cursor.type) {
        const c = UI.cell;
        drawItem(cursor, { x: mouseX - c / 2, y: mouseY - c / 2, w: c, h: c });
    }

    drawInfo();
}

function collides(px, py, x, y, w, h) {
    return px >= x && px <= x + w && py >= y && py <= y + h;
}

let lastTime = performance.now();

let mouseDown = false;

const cursor = { type: "", qty: 0 };

function slotAt(px, py) {
    for (let i = 0; i < hotbarItemSlots; i++) {
        const r = slotRect(UI.hotbar, i, hotbarSlots);
        if (collides(px, py, r.x, r.y, r.w, r.h)) return player.inventory.hotbar[i];
    }
    if (inventoryOpen) {
        for (let i = 0; i < 32; i++) {
            const r = slotRect(UI.inv, i, 8);
            if (collides(px, py, r.x, r.y, r.w, r.h)) return player.inventory.backpack[i];
        }

        const L = blockLayout();
        if (L) {
            for (const { slot, rect: r } of L.slots)
                if (collides(px, py, r.x, r.y, r.w, r.h)) return slot;
        } else {
            for (let i = 0; i < 4; i++) {
                const r = slotRect(UI.craftGrid, i, 2);
                if (collides(px, py, r.x, r.y, r.w, r.h)) return player.crafting[i];
            }
            const o = slotRect(UI.craftOut, 0, 1);
            if (collides(px, py, o.x, o.y, o.w, o.h)) return player.output;
        }
    }
    return null;
}

function matchRecipe(slots, list = recipies) {
    const ing = slots.map(s => s.type);
    const counts = {};
    for (const t of ing) if (t) counts[t] = (counts[t] || 0) + 1;

    for (const r of list) {
        if (r.type === "ordered") {
            const flat = r.recipie.flat();
            if (ing.every((t, i) => t === (flat[i] ?? ""))) return { type: r.for, qty: r.qty };
        } else {
            const need = Object.entries(r.ingredients);
            if (need.length === Object.keys(counts).length &&
                need.every(([t, n]) => counts[t] === n)) {
                return { type: r.for, qty: r.qty };
            }
        }
    }
    return null;
}

function refreshOutput() {
    const r = matchRecipe(player.crafting);
    player.output.type = r ? r.type : "";
    player.output.qty = r ? r.qty : 0;

    if (openBlock && openBlock.type === "workbench") {
        const d = getBlockData(openBlock.x, openBlock.y).slots;
        const r3 = matchRecipe(d.slice(0, 9), recipies3x3);
        d[9].type = r3 ? r3.type : "";
        d[9].qty = r3 ? r3.qty : 0;
    }
}

function clickSlot(s, right) {
    if (s.output) {
        if (!s.type) return;
        if (cursor.type && (cursor.type !== s.type || !items[s.type].stackable ||
            cursor.qty + s.qty > items[s.type].maxStack)) return;
        cursor.type = s.type;
        cursor.qty += s.qty;
        const grid = s === player.output
            ? player.crafting
            : getBlockData(openBlock.x, openBlock.y).slots.slice(0, 9);
        for (const c of grid) {
            if (c.type && --c.qty <= 0) { c.type = ""; c.qty = 0; }
        }
        refreshOutput();
        return;
    }

    if (s.takeOnly) {
        if (!s.type) return;
        if (cursor.type && cursor.type !== s.type) return;
        const n = Math.min(s.qty, items[s.type].maxStack - cursor.qty);
        if (n <= 0) return;
        cursor.type = s.type; cursor.qty += n;
        s.qty -= n;
        if (s.qty <= 0) { s.type = ""; s.qty = 0; }
        return;
    }
    if (cursor.type && s.accepts && !s.accepts(cursor.type)) return;

    const def = cursor.type ? items[cursor.type] : null;

    if (!cursor.type) {
        if (!s.type) return;
        const n = right && s.qty > 1 ? Math.ceil(s.qty / 2) : s.qty;
        cursor.type = s.type; cursor.qty = n;
        s.qty -= n;
        if (s.qty <= 0) { s.type = ""; s.qty = 0; }
    } else if (!s.type) {
        const n = right ? 1 : cursor.qty;
        s.type = cursor.type; s.qty = n;
        cursor.qty -= n;
    } else if (s.type === cursor.type && def.stackable) {
        const n = Math.min(right ? 1 : cursor.qty, def.maxStack - s.qty);
        s.qty += n; cursor.qty -= n;
    } else if (!right) {
        [s.type, cursor.type] = [cursor.type, s.type];
        [s.qty, cursor.qty] = [cursor.qty, s.qty];
    }

    if (cursor.qty <= 0) { cursor.type = ""; cursor.qty = 0; }

    refreshOutput();
}

function closeInventory() {
    const grid = openBlock && openBlock.type === "workbench" && getObject(openBlock.x, openBlock.y)
        ? getBlockData(openBlock.x, openBlock.y).slots.slice(0, 9)
        : [];
    inventoryOpen = false;
    openBlock = null;
    for (const s of [cursor, ...player.crafting, ...grid]) {
        if (!s.type) continue;
        s.qty = addToInventory(s.type, s.qty);
        if (s.qty <= 0) { s.type = ""; s.qty = 0; }
    }
    refreshOutput();
}

function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    let dx = (keysDown["KeyD"] ? 1 : 0) - (keysDown["KeyA"] ? 1 : 0);
    let dy = (keysDown["KeyS"] ? 1 : 0) - (keysDown["KeyW"] ? 1 : 0);
    if (dx || dy) {
        const len = Math.hypot(dx, dy);
        player.x += (dx / len) * SPEED * dt;
        player.y += (dy / len) * SPEED * dt;
        onPlayerMove();
    }

    for (let i = 1; i <= 8; i++) {
        if (keysDown["Digit" + i]) selectedSlot = i - 1;
    }

    updateCamera(dt);

    if (mouseDown && !inventoryOpen && !overUI(mouseX, mouseY)) {
        const tx = Math.floor((mouseX + camX) / TILE_SIZE);
        const ty = Math.floor((mouseY + camY) / TILE_SIZE);
        const t = resolveTarget(Math.floor((mouseX + camX) / TILE_SIZE), Math.floor((mouseY + camY) / TILE_SIZE));
        if (!miningTile || t.x !== miningCoords.x || t.y !== miningCoords.y) {
            canMine(t.x, t.y) ? startMiningTile(t.x, t.y) : stopMiningTile();
        }
    } else if (miningTile) {
        stopMiningTile();
    }

    if (miningTile && !canMine(miningCoords.x, miningCoords.y)) stopMiningTile();

    updateMining(dt);
    updateSmelters(dt);

    if (openBlock && (getObject(openBlock.x, openBlock.y) === null ||
        Math.hypot(openBlock.x + 0.5 - player.x, openBlock.y + 0.5 - player.y) > PLAYER_REACH)) {
        closeInventory();
    }

    ctx.clearRect(0, 0, width, height);
    drawWorld();
    drawUI();
    requestAnimationFrame(tick);
}

window.addEventListener("keydown", (event) => {
    keysDown[event.code] = true;
    if (event.code === "KeyE" && !event.repeat) {
        inventoryOpen ? closeInventory() : (inventoryOpen = true)
    } else if (event.code === "Escape" && !event.repeat) {
        closeInventory();
    }
});

window.addEventListener("keyup", (event) => {
    keysDown[event.code] = false;
});

window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
});

window.addEventListener("contextmenu", e => e.preventDefault());

window.addEventListener("mousedown", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;

    const b = slotRect(UI.hotbar, hotbarSlots - 1, hotbarSlots);
    if (collides(mouseX, mouseY, b.x, b.y, b.w, b.h)) {
        inventoryOpen ? closeInventory() : (inventoryOpen = true);
        return;
    }

    if (inventoryOpen && overUI(mouseX, mouseY)) {
        const s = slotAt(mouseX, mouseY);
        if (s) clickSlot(s, event.button === 2);
        return;
    }

    if (event.button === 2 && !inventoryOpen) {
        const t = resolveTarget(Math.floor((mouseX + camX) / TILE_SIZE), Math.floor((mouseY + camY) / TILE_SIZE));
        const o = getObject(t.x, t.y);
        if (o && objects[o].ui && Math.hypot(t.x + 0.5 - player.x, t.y + 0.5 - player.y) <= PLAYER_REACH) {
            openBlock = { x: t.x, y: t.y, type: objects[o].ui };
            inventoryOpen = true;
        } else {
            placeTile(Math.floor((mouseX + camX) / TILE_SIZE), Math.floor((mouseY + camY) / TILE_SIZE));
        }
        return;
    }

    if (event.button === 0) mouseDown = true;
});

window.addEventListener("mouseup", () => {
    mouseDown = false;
    stopMiningTile();
});

requestAnimationFrame(tick);