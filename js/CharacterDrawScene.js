class CharacterDrawScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CharacterDrawScene' });
  }

  create() {
    const { width, height } = this.scale;

    sfx.init();

    // Background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0xFFF8F0, 0xFFF0E8, 0xFFEBD6, 0xFFF0E0);
    bg.fillRect(0, 0, width, height);

    // Title
    this.add.text(width / 2, 28, '\u{1F3A8} Draw Your Character!', {
      fontSize: '26px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#FF8C42',
      stroke: '#FFF',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Hint text
    this.add.text(width / 2, 55, 'Draw a face, body, anything! This will come alive and eat your food.', {
      fontSize: '13px',
      fontFamily: 'Comic Sans MS, cursive',
      color: '#B09878',
    }).setOrigin(0.5);

    // Drawing canvas (centered, large)
    const canvasW = 340;
    const canvasH = 310;
    const canvasX = (width - canvasW) / 2;
    const canvasY = 70;

    this.drawingCanvas = new DrawingCanvas(this, canvasX, canvasY, canvasW, canvasH, {
      bgColor: 0xFFFDF8,
      defaultColor: 0x333333,
      defaultSize: 4,
    });

    // Drawing guide silhouette (faint hint of a character shape)
    this.drawGuide(canvasX, canvasY, canvasW, canvasH);

    // Toolbar below canvas
    this.toolbar = new DrawingToolbar(this, this.drawingCanvas, 0, canvasY + canvasH + 22, {
      stamps: ['\u{1F440}', '\u{1F60A}', '\u{2764}\uFE0F', '\u2B50', '\u{1F451}', '\u{1F380}'],
    });

    // "Done" button
    this.createDoneButton(width / 2, height - 30);

    // Back to title
    this.createBackButton();

    // Music
    sfx.startMusic('drawing');

    this.cameras.main.fadeIn(400, 255, 245, 230);
  }

  drawGuide(cx, cy, w, h) {
    const g = this.add.graphics();
    g.setAlpha(0.08);
    const midX = cx + w / 2;
    const midY = cy + h / 2;

    // Simple body outline hint
    g.lineStyle(2, 0xCCBBAA);
    // Head circle
    g.strokeCircle(midX, midY - 60, 50);
    // Body oval
    g.strokeEllipse(midX, midY + 40, 80, 100);
    // Arms
    g.lineBetween(midX - 40, midY + 10, midX - 70, midY + 50);
    g.lineBetween(midX + 40, midY + 10, midX + 70, midY + 50);
    // Legs
    g.lineBetween(midX - 20, midY + 90, midX - 30, midY + 140);
    g.lineBetween(midX + 20, midY + 90, midX + 30, midY + 140);

    // Fade out the guide after 5 seconds
    this.tweens.add({
      targets: g,
      alpha: 0,
      duration: 2000,
      delay: 4000,
    });
  }

  createDoneButton(x, y) {
    const btn = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x66BB6A);
    bg.fillRoundedRect(-90, -22, 180, 44, 22);
    bg.fillStyle(0xFFFFFF, 0.2);
    bg.fillRoundedRect(-80, -20, 160, 18, { tl: 16, tr: 16, bl: 3, br: 3 });
    bg.lineStyle(3, 0x4CAF50);
    bg.strokeRoundedRect(-90, -22, 180, 44, 22);
    btn.add(bg);

    const text = this.add.text(0, 0, '\u2714  Done! Cook Food \u2192', {
      fontSize: '18px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#FFFFFF',
      stroke: '#388E3C',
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
      // Check if anything was drawn
      const analysis = this.drawingCanvas.analyze();
      if (!analysis.hasContent) {
        this.showMessage('Draw something first!');
        return;
      }

      sfx.done();

      // Save the character drawing as a texture
      this.drawingCanvas.snapshot('character-drawing');

      // Store analysis data for rating
      this.registry.set('characterAnalysis', analysis);

      this.tweens.add({
        targets: btn,
        scaleX: 0.9, scaleY: 0.9,
        duration: 100,
        yoyo: true,
        onComplete: () => {
          this.cameras.main.fadeOut(400, 255, 245, 230);
          this.time.delayedCall(400, () => this.scene.start('FoodDrawScene'));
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
      this.time.delayedCall(300, () => this.scene.start('TitleScene'));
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
      align: 'center',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [msgBg, msg],
      alpha: 0,
      y: '-=20',
      duration: 800,
      delay: 1500,
      onComplete: () => { msgBg.destroy(); msg.destroy(); }
    });
  }
}
