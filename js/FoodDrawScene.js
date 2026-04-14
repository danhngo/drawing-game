class FoodDrawScene extends Phaser.Scene {
  constructor() {
    super({ key: 'FoodDrawScene' });
  }

  create() {
    const { width, height } = this.scale;

    sfx.init();

    // Background - kitchen style
    const bg = this.add.graphics();
    bg.fillGradientStyle(0xFFF8F0, 0xFFF0E8, 0xFFEBD6, 0xFFF0E0);
    bg.fillRect(0, 0, width, height);

    // Kitchen tile pattern (subtle)
    bg.lineStyle(1, 0xEEDDCC, 0.3);
    for (let y = 0; y < height; y += 40) bg.lineBetween(0, y, width, y);
    for (let x = 0; x < width; x += 40) bg.lineBetween(x, 0, x, height);

    // Title
    this.add.text(width / 2, 28, '\u{1F373} Draw Your Food!', {
      fontSize: '26px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#FF6B6B',
      stroke: '#FFF',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.add.text(width / 2, 55, 'Draw a delicious meal on the plate! Use lots of colors for a better rating.', {
      fontSize: '13px',
      fontFamily: 'Comic Sans MS, cursive',
      color: '#B09878',
    }).setOrigin(0.5);

    // Table surface
    this.drawTableSurface(width, height);

    // Plate (drawn behind the canvas)
    const canvasW = 280;
    const canvasH = 280;
    const canvasX = (width - canvasW) / 2;
    const canvasY = 75;
    this.drawPlate(canvasX + canvasW / 2, canvasY + canvasH / 2, canvasW, canvasH);

    // Drawing canvas - circular feel on the plate
    this.drawingCanvas = new DrawingCanvas(this, canvasX, canvasY, canvasW, canvasH, {
      bgColor: 0xFFFDF8,
      defaultColor: 0xFF4444,
      defaultSize: 5,
    });

    // Toolbar
    this.toolbar = new DrawingToolbar(this, this.drawingCanvas, 0, canvasY + canvasH + 22, {
      stamps: ['\u{1F345}', '\u{1F96C}', '\u{1F9C0}', '\u{1F356}', '\u{1F35E}', '\u{1F353}', '\u{1F95A}', '\u{1F33D}'],
    });

    // Character preview (small thumbnail of what they drew)
    this.showCharacterPreview(width - 70, 110);

    // Done button
    this.createDoneButton(width / 2, height - 30);

    // Back button
    this.createBackButton();

    sfx.startMusic('drawing');

    this.cameras.main.fadeIn(400, 255, 245, 230);
  }

  drawTableSurface(width, height) {
    const g = this.add.graphics();
    // Tablecloth
    g.fillStyle(0xFFE8E0, 0.3);
    g.fillRect(0, height - 80, width, 80);
    g.fillStyle(0xDEB887, 0.3);
    g.fillRect(0, height - 85, width, 8);
  }

  drawPlate(cx, cy, w, h) {
    const plate = this.add.graphics();
    // Plate shadow
    plate.fillStyle(0x000000, 0.06);
    plate.fillEllipse(cx + 4, cy + 4, w + 30, h + 30);
    // Plate outer rim
    plate.fillStyle(0xF0EEEC);
    plate.fillEllipse(cx, cy, w + 25, h + 25);
    // Plate inner rim
    plate.fillStyle(0xFAF8F6);
    plate.fillEllipse(cx, cy, w + 15, h + 15);
    // Rim decoration (subtle circles)
    plate.lineStyle(1, 0xE8E0D8);
    plate.strokeEllipse(cx, cy, w + 20, h + 20);
    plate.strokeEllipse(cx, cy, w + 8, h + 8);
    // Rim shine
    plate.fillStyle(0xFFFFFF, 0.3);
    plate.fillEllipse(cx - w * 0.15, cy - h * 0.15, w * 0.4, h * 0.15);
  }

  showCharacterPreview(x, y) {
    if (!this.textures.exists('character-drawing')) return;

    // Small frame
    const frame = this.add.graphics();
    frame.fillStyle(0xFFFFFF, 0.9);
    frame.fillRoundedRect(x - 40, y - 40, 80, 80, 8);
    frame.lineStyle(2, 0xDDCCBB);
    frame.strokeRoundedRect(x - 40, y - 40, 80, 80, 8);

    const preview = this.add.image(x, y, 'character-drawing')
      .setDisplaySize(70, 70);

    this.add.text(x, y + 48, 'Your Chef', {
      fontSize: '11px',
      fontFamily: 'Comic Sans MS, cursive',
      color: '#B09878',
    }).setOrigin(0.5);

    // Gentle bob
    this.tweens.add({
      targets: [frame, preview],
      y: '-=3',
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  createDoneButton(x, y) {
    const btn = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0xFF6B8A);
    bg.fillRoundedRect(-90, -22, 180, 44, 22);
    bg.fillStyle(0xFFFFFF, 0.2);
    bg.fillRoundedRect(-80, -20, 160, 18, { tl: 16, tr: 16, bl: 3, br: 3 });
    bg.lineStyle(3, 0xE85577);
    bg.strokeRoundedRect(-90, -22, 180, 44, 22);
    btn.add(bg);

    const text = this.add.text(0, 0, '\u{1F37D}\uFE0F  Serve It! \u2192', {
      fontSize: '18px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#FFFFFF',
      stroke: '#D44D6E',
      strokeThickness: 2,
    }).setOrigin(0.5);
    btn.add(text);

    this.tweens.add({
      targets: btn,
      scaleX: 1.03, scaleY: 1.03,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const hit = this.add.rectangle(x, y, 180, 44).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      const analysis = this.drawingCanvas.analyze();
      if (!analysis.hasContent) {
        this.showMessage('Draw some food first!');
        return;
      }

      sfx.done();

      // Save food drawing
      this.drawingCanvas.snapshot('food-drawing');
      this.registry.set('foodAnalysis', analysis);

      this.tweens.add({
        targets: btn,
        scaleX: 0.9, scaleY: 0.9,
        duration: 100,
        yoyo: true,
        onComplete: () => {
          this.cameras.main.fadeOut(400, 255, 245, 230);
          this.time.delayedCall(400, () => this.scene.start('DiningScene'));
        }
      });
    });
  }

  createBackButton() {
    const btn = this.add.text(35, 28, '\u2B05', { fontSize: '24px' })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
      sfx.click();
      this.cameras.main.fadeOut(300, 255, 245, 230);
      this.time.delayedCall(300, () => this.scene.start('CharacterDrawScene'));
    });
    btn.on('pointerover', () => this.tweens.add({ targets: btn, scaleX: 1.2, scaleY: 1.2, duration: 80 }));
    btn.on('pointerout', () => this.tweens.add({ targets: btn, scaleX: 1, scaleY: 1, duration: 80 }));
  }

  showMessage(text) {
    const { width, height } = this.scale;
    const msgBg = this.add.graphics();
    msgBg.fillStyle(0x000000, 0.6);
    msgBg.fillRoundedRect(width / 2 - 140, height / 2 - 25, 280, 50, 25);

    const msg = this.add.text(width / 2, height / 2, text, {
      fontSize: '16px',
      fontFamily: 'Comic Sans MS, cursive',
      color: '#FFFFFF',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [msgBg, msg],
      alpha: 0, y: '-=20',
      duration: 800, delay: 1500,
      onComplete: () => { msgBg.destroy(); msg.destroy(); }
    });
  }
}
