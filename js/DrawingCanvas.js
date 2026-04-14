// DrawingCanvas - Reusable freehand drawing engine using Phaser RenderTexture
// Supports: freehand strokes, color palette, brush sizes, eraser, undo, clear, stamps
class DrawingCanvas {
  constructor(scene, x, y, w, h, options = {}) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.brushColor = options.defaultColor || 0x333333;
    this.brushSize = options.defaultSize || 4;
    this.isEraser = false;
    this.isDrawing = false;
    this.lastX = 0;
    this.lastY = 0;
    this.undoStack = [];
    this.maxUndo = 15;
    this.onDrawCallback = options.onDraw || null;
    this.stampMode = false;
    this.stampEmoji = null;

    // Background color for the canvas area
    this.bgColor = options.bgColor !== undefined ? options.bgColor : 0xFFFFFF;

    // Create the render texture (our drawing surface)
    this.rt = scene.add.renderTexture(x, y, w, h).setOrigin(0);

    // Cache the internal canvas reference (works across Phaser 3.x versions)
    this._canvas = this.rt.canvas            // Phaser 3.60+ RenderTexture
      || (this.rt.texture && this.rt.texture.canvas)  // DynamicTexture.canvas
      || (this.rt.texture && this.rt.texture.getSourceImage && this.rt.texture.getSourceImage())
      || null;

    // If no native canvas found, create a shadow canvas we'll sync manually
    if (!this._canvas || !(this._canvas instanceof HTMLCanvasElement)) {
      this._shadowCanvas = document.createElement('canvas');
      this._shadowCanvas.width = w;
      this._shadowCanvas.height = h;
      this._shadowCtx = this._shadowCanvas.getContext('2d');
      this._useShadow = true;
    } else {
      this._useShadow = false;
    }

    // Fill with background
    this.clear();

    // Drawing brush (reusable graphics for stamping circles along strokes)
    this.brush = scene.add.graphics().setVisible(false);

    // Interaction zone
    this.hitZone = scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0xFFFFFF, 0)
      .setInteractive();

    this.hitZone.on('pointerdown', (pointer) => this.onPointerDown(pointer));
    this.hitZone.on('pointermove', (pointer) => this.onPointerMove(pointer));
    this.hitZone.on('pointerup', () => this.onPointerUp());
    this.hitZone.on('pointerout', () => this.onPointerUp());

    // Border around canvas
    this.border = scene.add.graphics();
    this.border.lineStyle(3, 0xCCBBAA);
    this.border.strokeRoundedRect(x - 1, y - 1, w + 2, h + 2, 4);
  }

  onPointerDown(pointer) {
    // If stamp mode, place a stamp instead of drawing
    if (this.stampMode && this.stampEmoji) {
      this.drawStamp(this.stampEmoji, pointer.x, pointer.y, 28);
      return;
    }

    // Save state for undo before new stroke
    this.saveUndo();

    this.isDrawing = true;
    this.lastX = pointer.x - this.x;
    this.lastY = pointer.y - this.y;

    // Draw a single dot at click point
    this.drawDot(this.lastX, this.lastY);
  }

  onPointerMove(pointer) {
    if (!this.isDrawing || !pointer.isDown) return;

    const cx = pointer.x - this.x;
    const cy = pointer.y - this.y;

    // Draw line from last position to current
    this.drawLine(this.lastX, this.lastY, cx, cy);

    this.lastX = cx;
    this.lastY = cy;
  }

  onPointerUp() {
    if (this.isDrawing && this.onDrawCallback) {
      this.onDrawCallback();
    }
    this.isDrawing = false;
  }

  drawDot(x, y) {
    this.brush.clear();
    const r = this.isEraser ? this.brushSize + 2 : this.brushSize;
    const color = this.isEraser ? this.bgColor : this.brushColor;
    this.brush.fillStyle(color);
    this.brush.fillCircle(0, 0, r);
    this.rt.draw(this.brush, x, y);

    // Mirror to shadow canvas
    if (this._useShadow) {
      this._shadowCtx.fillStyle = '#' + color.toString(16).padStart(6, '0');
      this._shadowCtx.beginPath();
      this._shadowCtx.arc(x, y, r, 0, Math.PI * 2);
      this._shadowCtx.fill();
    }
  }

  drawLine(x1, y1, x2, y2) {
    const dist = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    const steps = Math.max(1, Math.floor(dist / (this.brushSize * 0.5)));
    const r = this.isEraser ? this.brushSize + 2 : this.brushSize;
    const color = this.isEraser ? this.bgColor : this.brushColor;

    this.brush.clear();
    this.brush.fillStyle(color);
    this.brush.fillCircle(0, 0, r);

    if (this._useShadow) {
      this._shadowCtx.fillStyle = '#' + color.toString(16).padStart(6, '0');
    }

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      this.rt.draw(this.brush, px, py);

      if (this._useShadow) {
        this._shadowCtx.beginPath();
        this._shadowCtx.arc(px, py, r, 0, Math.PI * 2);
        this._shadowCtx.fill();
      }
    }
  }

  drawStamp(emoji, x, y, size = 32) {
    this.saveUndo();
    const localX = x - this.x;
    const localY = y - this.y;
    const text = this.scene.add.text(0, 0, emoji, {
      fontSize: `${size}px`,
    }).setOrigin(0.5);
    this.rt.draw(text, localX, localY);
    text.destroy();

    // Mirror stamp on shadow canvas
    if (this._useShadow) {
      this._shadowCtx.font = `${size}px sans-serif`;
      this._shadowCtx.textAlign = 'center';
      this._shadowCtx.textBaseline = 'middle';
      this._shadowCtx.fillText(emoji, localX, localY);
    }

    sfx.stamp();
    if (this.onDrawCallback) this.onDrawCallback();
  }

  _getSourceCanvas() {
    if (this._useShadow) return this._shadowCanvas;
    return this._canvas;
  }

  // Sync shadow canvas from RenderTexture (called when we need pixel data but have no direct canvas)
  _syncShadow() {
    if (!this._useShadow) return;
    // Use Phaser's snapshot to sync - but it's async, so we sync on every stroke end instead
  }

  saveUndo() {
    const src = this._getSourceCanvas();
    if (!src) return;
    const snapshot = document.createElement('canvas');
    snapshot.width = this.w;
    snapshot.height = this.h;
    snapshot.getContext('2d').drawImage(src, 0, 0);
    this.undoStack.push(snapshot);
    if (this.undoStack.length > this.maxUndo) this.undoStack.shift();
  }

  undo() {
    if (this.undoStack.length === 0) return;
    const snapshot = this.undoStack.pop();
    this.rt.clear();

    // Restore from snapshot
    const texKey = '__undo_' + Date.now();
    this.scene.textures.addCanvas(texKey, snapshot);
    const img = this.scene.add.image(0, 0, texKey).setOrigin(0);
    this.rt.draw(img, 0, 0);
    img.destroy();
    this.scene.textures.remove(texKey);

    // Sync shadow canvas
    if (this._useShadow) {
      this._shadowCtx.clearRect(0, 0, this.w, this.h);
      this._shadowCtx.drawImage(snapshot, 0, 0);
    }

    sfx.undo();
  }

  clear() {
    this.rt.fill(this.bgColor);
    this.undoStack = [];
    if (this._useShadow) {
      this._shadowCtx.fillStyle = '#' + this.bgColor.toString(16).padStart(6, '0');
      this._shadowCtx.fillRect(0, 0, this.w, this.h);
    }
  }

  setColor(color) {
    this.brushColor = color;
    this.isEraser = false;
  }

  setSize(size) {
    this.brushSize = size;
  }

  setEraser(on) {
    this.isEraser = on;
    if (on) {
      this.stampMode = false;
      this.stampEmoji = null;
    }
  }

  // Get pixel data for color analysis
  getPixelData() {
    const src = this._getSourceCanvas();
    if (!src) return new ImageData(this.w, this.h);
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = this.w;
    tempCanvas.height = this.h;
    const ctx = tempCanvas.getContext('2d');
    ctx.drawImage(src, 0, 0);
    return ctx.getImageData(0, 0, this.w, this.h);
  }

  // Analyze drawn content: returns { colorCount, dominantColors, coverage, hasContent }
  analyze() {
    const imageData = this.getPixelData();
    const data = imageData.data;
    const totalPixels = this.w * this.h;

    // Convert bgColor to RGB
    const bgR = (this.bgColor >> 16) & 0xFF;
    const bgG = (this.bgColor >> 8) & 0xFF;
    const bgB = this.bgColor & 0xFF;

    const colorBuckets = {};
    let drawnPixels = 0;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      // Skip background pixels (within tolerance)
      if (Math.abs(r - bgR) < 15 && Math.abs(g - bgG) < 15 && Math.abs(b - bgB) < 15) continue;

      drawnPixels++;

      // Bucket colors into categories
      const cat = this.categorizeColor(r, g, b);
      colorBuckets[cat] = (colorBuckets[cat] || 0) + 1;
    }

    // Sort buckets by count
    const sorted = Object.entries(colorBuckets).sort((a, b) => b[1] - a[1]);
    const dominantColors = sorted.slice(0, 5).map(([name, count]) => ({
      name,
      percentage: Math.round((count / Math.max(1, drawnPixels)) * 100)
    }));

    return {
      coverage: Math.round((drawnPixels / totalPixels) * 100),
      hasContent: drawnPixels > totalPixels * 0.005, // at least 0.5% drawn
      colorCount: Object.keys(colorBuckets).length,
      dominantColors,
      drawnPixels,
    };
  }

  categorizeColor(r, g, b) {
    // Simple color categorization for rating heuristics
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    if (max - min < 30 && max < 60) return 'black';
    if (max - min < 30 && min > 200) return 'white';
    if (max - min < 40) return 'gray';

    if (r > g && r > b) {
      if (g > 150 && r > 200) return 'yellow';
      if (g > 100) return 'orange';
      return 'red';
    }
    if (g > r && g > b) {
      if (b > 150) return 'cyan';
      return 'green';
    }
    if (b > r && b > g) {
      if (r > 150) return 'purple';
      return 'blue';
    }
    if (r > 200 && g > 100 && b < 100) return 'orange';
    if (r > 150 && g < 100 && b > 150) return 'purple';
    if (r > 150 && g > 100 && b > 50) return 'brown';

    return 'mixed';
  }

  // Snapshot as Phaser texture for use in other scenes
  snapshot(textureKey) {
    const src = this._getSourceCanvas();
    if (!src) return;
    const copy = document.createElement('canvas');
    copy.width = this.w;
    copy.height = this.h;
    copy.getContext('2d').drawImage(src, 0, 0);

    // Remove existing texture with this key if any
    if (this.scene.textures.exists(textureKey)) {
      this.scene.textures.remove(textureKey);
    }
    this.scene.textures.addCanvas(textureKey, copy);
  }

  destroy() {
    this.hitZone.destroy();
    this.rt.destroy();
    this.brush.destroy();
    this.border.destroy();
  }
}

// === TOOLBAR: Color palette, brush size, tools ===
class DrawingToolbar {
  constructor(scene, canvas, x, y, options = {}) {
    this.scene = scene;
    this.canvas = canvas;
    this.elements = [];
    this.colorButtons = [];
    this.sizeButtons = [];

    const colors = options.colors || [
      { color: 0x333333, name: 'black' },
      { color: 0xFF4444, name: 'red' },
      { color: 0xFF8C42, name: 'orange' },
      { color: 0xFFDD44, name: 'yellow' },
      { color: 0x44BB44, name: 'green' },
      { color: 0x4488FF, name: 'blue' },
      { color: 0x9944FF, name: 'purple' },
      { color: 0xFF66AA, name: 'pink' },
      { color: 0x8B6914, name: 'brown' },
      { color: 0xFFFFFF, name: 'white' },
    ];

    const sizes = [2, 4, 8, 14];
    const stamps = options.stamps || [];

    // Row 1: colors + sizes + tools (centered at x=400)
    const row1Items = colors.length * 26 + 10 + sizes.length * 28 + 10 + 3 * 34;
    let cx = (800 - row1Items) / 2;
    const row1Y = y;

    // Color palette
    colors.forEach((item, i) => {
      const btn = this.createColorButton(cx + i * 26, row1Y, 10, item.color, i === 0);
      this.colorButtons.push(btn);
    });
    cx += colors.length * 26 + 10;

    // Brush sizes
    sizes.forEach((size, i) => {
      const btn = this.createSizeButton(cx + i * 28, row1Y, size, i === 1);
      this.sizeButtons.push(btn);
    });
    cx += sizes.length * 28 + 10;

    // Eraser button
    this.eraserBtn = this.createToolButton(cx, row1Y, 'eraser');
    cx += 34;

    // Undo button
    this.undoBtn = this.createToolButton(cx, row1Y, 'undo');
    cx += 34;

    // Clear button
    this.clearBtn = this.createToolButton(cx, row1Y, 'clear');

    // Row 2: stamps (centered, below row 1)
    if (stamps.length > 0) {
      const row2Y = row1Y + 30;
      const stampW = stamps.length * 32;
      const stampStartX = (800 - stampW) / 2;

      // Stamp label
      this.elements.push(
        scene.add.text(stampStartX - 50, row2Y, 'Stickers:', {
          fontSize: '12px', fontFamily: 'Comic Sans MS, cursive', color: '#B09878',
        }).setOrigin(0, 0.5)
      );

      stamps.forEach((emoji, i) => {
        this.createStampButton(stampStartX + i * 32, row2Y, emoji);
      });
    }
  }

  createColorButton(x, y, radius, color, selected) {
    const gfx = this.scene.add.graphics();
    this.drawColorDot(gfx, x, y, radius, color, selected);
    this.elements.push(gfx);

    const hit = this.scene.add.circle(x, y, radius + 3).setInteractive({ useHandCursor: true });
    this.elements.push(hit);

    hit.on('pointerdown', () => {
      sfx.click();
      this.canvas.setColor(color);
      this.canvas.setEraser(false);
      this.canvas.stampMode = false;
      this.canvas.stampEmoji = null;
      // Update visual selection
      this.colorButtons.forEach(btn => {
        btn.gfx.clear();
        this.drawColorDot(btn.gfx, btn.x, btn.y, btn.r, btn.color, btn.color === color);
      });
      // Deselect eraser
      this.updateEraserVisual(false);
    });

    return { gfx, x, y, r: radius, color };
  }

  drawColorDot(gfx, x, y, r, color, selected) {
    if (selected) {
      gfx.lineStyle(3, 0xFF8C42);
      gfx.strokeCircle(x, y, r + 3);
    }
    gfx.fillStyle(color);
    gfx.fillCircle(x, y, r);
    gfx.fillStyle(0xFFFFFF, 0.3);
    gfx.fillCircle(x - r * 0.25, y - r * 0.25, r * 0.3);
    gfx.lineStyle(1.5, 0xCCBBAA);
    gfx.strokeCircle(x, y, r);
  }

  createSizeButton(x, y, size, selected) {
    const gfx = this.scene.add.graphics();
    this.drawSizeDot(gfx, x, y, size, selected);
    this.elements.push(gfx);

    const hit = this.scene.add.circle(x, y, 14).setInteractive({ useHandCursor: true });
    this.elements.push(hit);

    hit.on('pointerdown', () => {
      sfx.click();
      this.canvas.setSize(size);
      this.sizeButtons.forEach(btn => {
        btn.gfx.clear();
        this.drawSizeDot(btn.gfx, btn.x, btn.y, btn.size, btn.size === size);
      });
    });

    return { gfx, x, y, size };
  }

  drawSizeDot(gfx, x, y, size, selected) {
    if (selected) {
      gfx.lineStyle(2, 0xFF8C42);
      gfx.strokeCircle(x, y, 14);
    }
    gfx.fillStyle(0x555555);
    gfx.fillCircle(x, y, Math.min(size, 10));
  }

  createToolButton(x, y, tool) {
    const labels = { eraser: '\u{1F9F9}', undo: '\u21A9\uFE0F', clear: '\u{1F5D1}\uFE0F' };
    const btn = this.scene.add.container(x, y);

    const bg = this.scene.add.graphics();
    bg.fillStyle(0xFFFFFF, 0.8);
    bg.fillRoundedRect(-15, -14, 30, 28, 8);
    bg.lineStyle(1.5, 0xDDCCBB);
    bg.strokeRoundedRect(-15, -14, 30, 28, 8);
    btn.add(bg);

    const icon = this.scene.add.text(0, 0, labels[tool], { fontSize: '16px' }).setOrigin(0.5);
    btn.add(icon);
    this.elements.push(btn);

    btn.bg = bg;
    btn._toolName = tool;

    const hit = this.scene.add.rectangle(x, y, 32, 30).setInteractive({ useHandCursor: true });
    this.elements.push(hit);

    hit.on('pointerdown', () => {
      sfx.click();
      if (tool === 'eraser') {
        const nowEraser = !this.canvas.isEraser;
        this.canvas.setEraser(nowEraser);
        this.canvas.stampMode = false;
        this.canvas.stampEmoji = null;
        this.updateEraserVisual(nowEraser);
      } else if (tool === 'undo') {
        this.canvas.undo();
      } else if (tool === 'clear') {
        this.canvas.clear();
      }
    });

    hit.on('pointerover', () => {
      this.scene.tweens.add({ targets: btn, scaleX: 1.15, scaleY: 1.15, duration: 80 });
    });
    hit.on('pointerout', () => {
      this.scene.tweens.add({ targets: btn, scaleX: 1, scaleY: 1, duration: 80 });
    });

    return btn;
  }

  updateEraserVisual(active) {
    this.eraserBtn.bg.clear();
    if (active) {
      this.eraserBtn.bg.fillStyle(0xFF8C42, 0.2);
      this.eraserBtn.bg.fillRoundedRect(-15, -14, 30, 28, 8);
      this.eraserBtn.bg.lineStyle(2, 0xFF8C42);
      this.eraserBtn.bg.strokeRoundedRect(-15, -14, 30, 28, 8);
    } else {
      this.eraserBtn.bg.fillStyle(0xFFFFFF, 0.8);
      this.eraserBtn.bg.fillRoundedRect(-15, -14, 30, 28, 8);
      this.eraserBtn.bg.lineStyle(1.5, 0xDDCCBB);
      this.eraserBtn.bg.strokeRoundedRect(-15, -14, 30, 28, 8);
    }
  }

  createStampButton(x, y, emoji) {
    const btn = this.scene.add.text(x, y, emoji, { fontSize: '22px' })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.elements.push(btn);

    btn.on('pointerdown', () => {
      // Set stamp mode on the canvas itself
      this.canvas.stampMode = true;
      this.canvas.stampEmoji = emoji;
      this.canvas.setEraser(false);
      this.updateEraserVisual(false);
      sfx.click();
    });
  }

  destroy() {
    this.elements.forEach(e => e.destroy());
  }
}
