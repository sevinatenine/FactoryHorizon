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
    }
};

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

function drawUI() {
    drawHotbar();
    if (inventoryOpen) drawInventory();
}

function collides(px, py, x, y, w, h) {
    return px >= x && px <= x + w && py >= y && py <= y + h;
}

function tick() {
    for (var i = 1; i <= 8; i++) {
        if (keysDown[i]) {
            selectedSlot = i - 1;
        }
    }

    ctx.clearRect(0, 0, width, height);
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
    }
});

requestAnimationFrame(tick);