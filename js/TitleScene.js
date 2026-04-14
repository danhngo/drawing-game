class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  create() {
    const { width, height } = this.scale;

    // Background gradient
    const bg = this.add.graphics();
    bg.fillGradientStyle(0xFFF8F0, 0xFFF0E8, 0xFFE8D8, 0xFFF0E0);
    bg.fillRect(0, 0, width, height);

    // Decorative table at bottom
    this.drawTable(width, height);

    // Floating food emojis
    this.createFloatingEmojis(width, height);

    // Title shadow
    this.add.text(width / 2 + 3, 103, 'Draw & Dine', {
      fontSize: '56px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#C07030',
    }).setOrigin(0.5);

    // Title
    const title = this.add.text(width / 2, 100, 'Draw & Dine', {
      fontSize: '56px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#FF8C42',
      stroke: '#FFFFFF',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: title,
      y: '-=6',
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Subtitle
    this.add.text(width / 2, 160, 'draw characters, cook food, get rated!', {
      fontSize: '18px',
      fontFamily: 'Comic Sans MS, cursive',
      color: '#A08060',
    }).setOrigin(0.5);

    // Preview: a pencil drawing a squiggly line
    this.drawPencilPreview(width / 2, height / 2 + 10);

    // Play button
    const btnY = height - 110;
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xFF6B8A);
    btnBg.fillRoundedRect(width / 2 - 110, btnY - 30, 220, 60, 30);
    btnBg.lineStyle(4, 0xE85577);
    btnBg.strokeRoundedRect(width / 2 - 110, btnY - 30, 220, 60, 30);

    const shine = this.add.graphics();
    shine.fillStyle(0xFFFFFF, 0.25);
    shine.fillRoundedRect(width / 2 - 95, btnY - 25, 190, 25, { tl: 20, tr: 20, bl: 5, br: 5 });

    const btnText = this.add.text(width / 2, btnY, '\u{1F3A8}  Start Drawing!', {
      fontSize: '24px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#FFFFFF',
      stroke: '#D44D6E',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [btnBg, shine, btnText],
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const hitArea = this.add.rectangle(width / 2, btnY, 220, 60).setInteractive({ useHandCursor: true });
    hitArea.on('pointerdown', () => {
      sfx.init();
      sfx.click();
      this.tweens.add({
        targets: [btnBg, shine, btnText, hitArea],
        scaleX: 0.9, scaleY: 0.9,
        duration: 100,
        yoyo: true,
        onComplete: () => {
          this.cameras.main.fadeOut(500, 255, 245, 230);
          this.time.delayedCall(500, () => this.scene.start('CharacterDrawScene'));
        }
      });
    });

    // Instructions at bottom
    this.add.text(width / 2, height - 40, '1. Draw a character  \u2192  2. Draw food  \u2192  3. Watch them eat & rate it!', {
      fontSize: '13px',
      fontFamily: 'Comic Sans MS, cursive',
      color: '#B09878',
    }).setOrigin(0.5);

    // Music button
    this.createMusicButton(width - 30, 25);

    sfx.init();
    sfx.startMusic('title');

    this.cameras.main.fadeIn(800, 255, 248, 240);
  }

  drawTable(width, height) {
    const g = this.add.graphics();
    // Tablecloth
    g.fillStyle(0xFFE0E0, 0.4);
    g.fillRect(0, height - 70, width, 70);
    // Table edge
    g.fillStyle(0xDEB887, 0.6);
    g.fillRoundedRect(0, height - 75, width, 12, 0);
    // Checkered pattern
    g.fillStyle(0xFFCCCC, 0.2);
    for (let x = 0; x < width; x += 40) {
      for (let row = 0; row < 2; row++) {
        if ((x / 40 + row) % 2 === 0) {
          g.fillRect(x, height - 60 + row * 30, 40, 30);
        }
      }
    }
  }

  createFloatingEmojis(width, height) {
    const emojis = ['\u{1F354}', '\u{1F355}', '\u{1F370}', '\u{1F363}', '\u{1F96A}', '\u{1F352}', '\u{1F969}', '\u{1F368}'];
    emojis.forEach((e, i) => {
      const x = 60 + (i % 4) * 190 + Phaser.Math.Between(-30, 30);
      const y = 200 + Math.floor(i / 4) * 130 + Phaser.Math.Between(-20, 20);
      const emoji = this.add.text(x, y, e, { fontSize: '28px' }).setOrigin(0.5).setAlpha(0.25);

      this.tweens.add({
        targets: emoji,
        y: y - 10,
        rotation: { from: -0.1, to: 0.1 },
        duration: 2000 + i * 300,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    });
  }

  drawPencilPreview(cx, cy) {
    // Animated pencil drawing a line
    const pencil = this.add.text(cx - 80, cy, '\u270F\uFE0F', { fontSize: '32px' }).setOrigin(0.5);
    const trail = this.add.graphics();

    let progress = 0;
    const points = [];
    for (let i = 0; i < 40; i++) {
      points.push({
        x: cx - 80 + i * 4,
        y: cy + Math.sin(i * 0.4) * 15
      });
    }

    this.time.addEvent({
      delay: 60,
      repeat: points.length - 1,
      callback: () => {
        if (progress >= points.length) return;
        const pt = points[progress];
        trail.fillStyle(0xFF8C42, 0.5);
        trail.fillCircle(pt.x, pt.y, 2.5);
        pencil.setPosition(pt.x + 15, pt.y - 15);
        progress++;

        // Reset after completion
        if (progress >= points.length) {
          this.time.delayedCall(1500, () => {
            trail.clear();
            progress = 0;
            pencil.setPosition(cx - 80, cy);
            // Restart
            this.time.addEvent({
              delay: 60,
              repeat: points.length - 1,
              callback: () => {
                if (progress >= points.length) return;
                const pt2 = points[progress];
                trail.fillStyle(0xFF8C42, 0.5);
                trail.fillCircle(pt2.x, pt2.y, 2.5);
                pencil.setPosition(pt2.x + 15, pt2.y - 15);
                progress++;
              }
            });
          });
        }
      }
    });
  }

  createMusicButton(x, y) {
    const btn = this.add.container(x, y).setDepth(100);
    const bg = this.add.graphics();
    bg.fillStyle(0xFFFFFF, 0.7);
    bg.fillCircle(0, 0, 18);
    bg.lineStyle(2, 0xE8D0B8);
    bg.strokeCircle(0, 0, 18);
    btn.add(bg);

    const icon = this.add.text(0, 0, sfx.isMusicOn() ? '\u{1F3B5}' : '\u{1F507}', { fontSize: '18px' }).setOrigin(0.5);
    btn.add(icon);

    const hit = this.add.circle(x, y, 20).setInteractive({ useHandCursor: true }).setDepth(100);
    hit.on('pointerdown', () => {
      const isOn = sfx.toggleMusic();
      icon.setText(isOn ? '\u{1F3B5}' : '\u{1F507}');
      sfx.click();
    });
  }
}
