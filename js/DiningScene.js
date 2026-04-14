class DiningScene extends Phaser.Scene {
  constructor() {
    super({ key: 'DiningScene' });
  }

  create() {
    const { width, height } = this.scale;

    sfx.init();

    // Restaurant background
    this.drawRestaurant(width, height);

    // Table with tablecloth
    this.drawDiningTable(width, height);

    // Place the food drawing on the plate
    this.foodSprite = null;
    if (this.textures.exists('food-drawing')) {
      // Plate
      this.drawServingPlate(width / 2 + 80, height - 170);
      this.foodSprite = this.add.image(width / 2 + 80, height - 185, 'food-drawing')
        .setDisplaySize(140, 140);
    }

    // Place the character drawing (animated!)
    this.character = null;
    this.charContainer = this.add.container(width / 2 - 120, height - 240);
    if (this.textures.exists('character-drawing')) {
      this.character = this.add.image(0, 0, 'character-drawing')
        .setDisplaySize(160, 160);
      this.charContainer.add(this.character);
    }

    // Speech bubble (hidden initially)
    this.bubble = this.createSpeechBubble(width / 2 - 120, height - 360);
    this.bubble.container.setAlpha(0);

    // Title
    this.add.text(width / 2, 25, '\u{1F37D}\uFE0F Dinner Time!', {
      fontSize: '28px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#FF8C42',
      stroke: '#FFF',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Star rating display (hidden initially)
    this.starsContainer = this.add.container(width / 2, 70);
    this.starsContainer.setAlpha(0);

    // Start the dining animation sequence
    sfx.startMusic('dining');
    this.cameras.main.fadeIn(500, 255, 245, 230);

    this.time.delayedCall(800, () => this.playDiningSequence());
  }

  drawRestaurant(width, height) {
    const bg = this.add.graphics();
    // Wall
    bg.fillGradientStyle(0xFFF5E6, 0xFFF0E0, 0xFFEBD6, 0xFFE8D0);
    bg.fillRect(0, 0, width, height);

    // Wainscoting (lower wall panel)
    bg.fillStyle(0xF5E6D0, 0.5);
    bg.fillRect(0, height / 2, width, height / 2);
    bg.lineStyle(3, 0xDEB887, 0.4);
    bg.lineBetween(0, height / 2, width, height / 2);

    // Picture frame on wall
    bg.lineStyle(3, 0xC9A96E);
    bg.strokeRoundedRect(width / 2 - 50, 70, 100, 75, 4);
    bg.fillStyle(0xE8D8C8, 0.3);
    bg.fillRoundedRect(width / 2 - 46, 74, 92, 67, 2);
    // Picture content (abstract)
    bg.fillStyle(0x87CEEB, 0.3);
    bg.fillRect(width / 2 - 40, 80, 80, 35);
    bg.fillStyle(0x8BC34A, 0.3);
    bg.fillRect(width / 2 - 40, 105, 80, 30);
    bg.fillStyle(0xFFDD44, 0.3);
    bg.fillCircle(width / 2 + 15, 90, 12);

    // Wall lamp left
    this.drawWallLamp(bg, 100, 100);
    // Wall lamp right
    this.drawWallLamp(bg, width - 100, 100);

    // Window
    bg.fillStyle(0x87CEEB, 0.3);
    bg.fillRoundedRect(width - 150, 80, 100, 120, 6);
    bg.lineStyle(3, 0xC9A96E);
    bg.strokeRoundedRect(width - 150, 80, 100, 120, 6);
    bg.lineBetween(width - 100, 80, width - 100, 200);
    bg.lineBetween(width - 150, 140, width - 50, 140);
    // Curtains
    bg.fillStyle(0xE8B8B8, 0.3);
    bg.fillRect(width - 158, 75, 15, 130);
    bg.fillRect(width - 42, 75, 15, 130);
  }

  drawWallLamp(bg, x, y) {
    // Bracket
    bg.fillStyle(0xC9A96E);
    bg.fillRect(x - 3, y - 20, 6, 15);
    // Lamp shade
    bg.fillStyle(0xFFE4B5, 0.6);
    bg.fillTriangle(x - 15, y, x, y - 10, x + 15, y);
    // Glow
    bg.fillStyle(0xFFDD88, 0.15);
    bg.fillCircle(x, y + 10, 25);
  }

  drawDiningTable(width, height) {
    const table = this.add.graphics();

    // Table shadow
    table.fillStyle(0x000000, 0.06);
    table.fillRoundedRect(60, height - 115, width - 120, 20, 10);

    // Table top
    table.fillStyle(0xDEB887);
    table.fillRoundedRect(50, height - 130, width - 100, 30, 6);
    // Table shine
    table.fillStyle(0xFFFFFF, 0.15);
    table.fillRoundedRect(60, height - 128, width - 120, 10, 4);
    // Table edge
    table.fillStyle(0xC9A96E);
    table.fillRoundedRect(50, height - 102, width - 100, 6, 3);

    // Tablecloth
    table.fillStyle(0xFFE0E0, 0.5);
    table.fillRoundedRect(100, height - 128, width - 200, 25, 4);
    // Checkered pattern
    table.fillStyle(0xFFCCCC, 0.3);
    for (let x = 100; x < width - 200; x += 30) {
      if ((x / 30) % 2 === 0) table.fillRect(x, height - 128, 30, 25);
    }

    // Table legs
    table.fillStyle(0xC9A96E);
    table.fillRoundedRect(120, height - 96, 12, 95, 4);
    table.fillRoundedRect(width - 132, height - 96, 12, 95, 4);

    // Fork and knife
    this.drawUtensils(width / 2 + 80, height - 140);
  }

  drawUtensils(cx, cy) {
    const u = this.add.graphics();
    // Fork (left of plate)
    u.lineStyle(2.5, 0xC0C0C0);
    u.lineBetween(cx - 95, cy - 15, cx - 95, cy + 30);
    u.lineBetween(cx - 100, cy - 15, cx - 100, cy - 5);
    u.lineBetween(cx - 95, cy - 15, cx - 95, cy - 5);
    u.lineBetween(cx - 90, cy - 15, cx - 90, cy - 5);

    // Knife (right of plate)
    u.lineStyle(2.5, 0xC0C0C0);
    u.lineBetween(cx + 95, cy - 15, cx + 95, cy + 30);
    u.fillStyle(0xC8C8C8);
    u.fillRoundedRect(cx + 91, cy - 18, 8, 15, 2);

    // Napkin
    u.fillStyle(0xFFE8E8, 0.6);
    u.fillRoundedRect(cx - 120, cy - 10, 20, 35, 3);
  }

  drawServingPlate(cx, cy) {
    const plate = this.add.graphics();
    // Shadow
    plate.fillStyle(0x000000, 0.06);
    plate.fillEllipse(cx + 3, cy + 8, 170, 50);
    // Outer rim
    plate.fillStyle(0xF0EEEC);
    plate.fillEllipse(cx, cy, 175, 55);
    // Inner
    plate.fillStyle(0xFAF8F6);
    plate.fillEllipse(cx, cy, 155, 48);
    // Rim detail
    plate.lineStyle(1, 0xE0D8D0);
    plate.strokeEllipse(cx, cy, 165, 52);
    // Gold rim accent
    plate.lineStyle(1, 0xDAC090, 0.4);
    plate.strokeEllipse(cx, cy, 170, 54);
  }

  createSpeechBubble(x, y) {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0xFFFFFF, 0.95);
    bg.fillRoundedRect(-80, -30, 160, 50, 16);
    bg.lineStyle(2, 0xDDCCBB);
    bg.strokeRoundedRect(-80, -30, 160, 50, 16);
    // Tail
    bg.fillStyle(0xFFFFFF, 0.95);
    bg.fillTriangle(-10, 20, 10, 20, 0, 35);
    container.add(bg);

    const text = this.add.text(0, -5, '', {
      fontSize: '16px',
      fontFamily: 'Comic Sans MS, cursive',
      color: '#6B4E3D',
      align: 'center',
    }).setOrigin(0.5);
    container.add(text);

    return { container, bg, text };
  }

  say(message, duration = 2000) {
    this.bubble.text.setText(message);
    this.bubble.container.setAlpha(0).setScale(0.5);
    this.tweens.add({
      targets: this.bubble.container,
      alpha: 1,
      scaleX: 1, scaleY: 1,
      duration: 300,
      ease: 'Back.easeOut',
    });

    if (duration > 0) {
      this.time.delayedCall(duration, () => {
        this.tweens.add({
          targets: this.bubble.container,
          alpha: 0,
          scaleY: 0.5,
          duration: 200,
        });
      });
    }
  }

  // === MAIN ANIMATION SEQUENCE ===
  playDiningSequence() {
    const { width, height } = this.scale;

    // Phase 1: Character looks at food (idle bounce + turn toward food)
    this.playIdleBounce();

    this.time.delayedCall(500, () => {
      this.say('Ooh, what\'s this?', 1800);
    });

    // Phase 2: Character leans toward food
    this.time.delayedCall(2500, () => {
      this.say('Let me taste it...', 1500);

      this.tweens.add({
        targets: this.charContainer,
        x: this.charContainer.x + 30,
        rotation: 0.08,
        duration: 600,
        ease: 'Sine.easeInOut',
      });
    });

    // Phase 3: Eating animation
    this.time.delayedCall(4500, () => {
      this.playEatingAnimation();
    });

    // Phase 4: Rating
    this.time.delayedCall(7500, () => {
      this.showRating();
    });
  }

  playIdleBounce() {
    this.tweens.add({
      targets: this.charContainer,
      y: this.charContainer.y - 5,
      duration: 800,
      yoyo: true,
      repeat: 8,
      ease: 'Sine.easeInOut'
    });
  }

  playEatingAnimation() {
    const { width, height } = this.scale;

    // Character bobs toward food repeatedly (chewing motion)
    sfx.eat();

    let chewCount = 0;
    const maxChews = 5;

    const chewTimer = this.time.addEvent({
      delay: 500,
      repeat: maxChews - 1,
      callback: () => {
        chewCount++;
        sfx.chew();

        // Bob character
        this.tweens.add({
          targets: this.charContainer,
          scaleX: 1.05, scaleY: 0.95,
          duration: 120,
          yoyo: true,
        });

        // Food shrinks a bit with each bite
        if (this.foodSprite) {
          const scale = 1 - (chewCount / maxChews) * 0.5;
          this.tweens.add({
            targets: this.foodSprite,
            scaleX: scale,
            scaleY: scale,
            duration: 200,
          });
        }

        // Nom text particles
        const nomTexts = ['Nom!', 'Munch!', 'Chomp!', '*chew*', 'Mmm!'];
        const nom = this.add.text(
          this.charContainer.x + Phaser.Math.Between(-20, 40),
          this.charContainer.y - 50 - chewCount * 10,
          nomTexts[chewCount - 1],
          {
            fontSize: '18px',
            fontFamily: 'Comic Sans MS, cursive',
            color: '#FF8C42',
            stroke: '#FFF',
            strokeThickness: 3,
          }
        ).setOrigin(0.5);

        this.tweens.add({
          targets: nom,
          y: nom.y - 30,
          alpha: 0,
          duration: 700,
          onComplete: () => nom.destroy(),
        });
      }
    });

    // Reaction in the middle
    this.time.delayedCall(1500, () => {
      const foodAnalysis = this.registry.get('foodAnalysis');
      const rating = this.calculateRating(foodAnalysis);

      if (rating >= 4) {
        this.say('This is AMAZING!', 1500);
      } else if (rating >= 3) {
        this.say('Pretty good!', 1500);
      } else if (rating >= 2) {
        this.say('Hmm, it\'s okay...', 1500);
      } else {
        this.say('What... is this?', 1500);
      }
    });
  }

  calculateRating(foodAnalysis) {
    if (!foodAnalysis) return 3;

    let score = 0;

    // Coverage (did they draw enough?)
    // 0-5% = 0, 5-15% = 1, 15-30% = 2, 30%+ = 3
    if (foodAnalysis.coverage > 30) score += 3;
    else if (foodAnalysis.coverage > 15) score += 2;
    else if (foodAnalysis.coverage > 5) score += 1;

    // Color variety (more colors = more effort = better)
    // 1 color = 0, 2-3 = 1, 4-5 = 2, 6+ = 3
    if (foodAnalysis.colorCount >= 6) score += 3;
    else if (foodAnalysis.colorCount >= 4) score += 2;
    else if (foodAnalysis.colorCount >= 2) score += 1;

    // "Food-like" colors bonus
    // Green (vegetables), red (tomato/meat), yellow (cheese), orange (warmth), brown (bread/meat)
    const foodColors = ['green', 'red', 'yellow', 'orange', 'brown'];
    const dominantNames = (foodAnalysis.dominantColors || []).map(c => c.name);
    const foodColorCount = dominantNames.filter(c => foodColors.includes(c)).length;
    if (foodColorCount >= 3) score += 2;
    else if (foodColorCount >= 1) score += 1;

    // Convert to 1-5 stars
    // score range: 0-8
    if (score >= 7) return 5;
    if (score >= 5) return 4;
    if (score >= 3) return 3;
    if (score >= 1) return 2;
    return 1;
  }

  showRating() {
    const { width, height } = this.scale;
    const foodAnalysis = this.registry.get('foodAnalysis');
    const rating = this.calculateRating(foodAnalysis);

    // Character returns to normal pose
    this.tweens.add({
      targets: this.charContainer,
      rotation: 0,
      x: width / 2 - 120,
      duration: 400,
      ease: 'Sine.easeOut',
    });

    // Final reaction
    this.time.delayedCall(500, () => {
      const reactions = {
        5: ['MASTERPIECE!', 'Best meal EVER!', '5 stars, no doubt!'],
        4: ['Delicious!', 'Really yummy!', 'Great cooking!'],
        3: ['Not bad at all!', 'Decent meal!', 'I\'d eat it again.'],
        2: ['Could be better...', 'Needs more flavor.', 'A for effort!'],
        1: ['Um... interesting.', 'Did you even try?', 'Is this food?'],
      };
      const msg = Phaser.Math.RND.pick(reactions[rating]);
      this.say(msg, 0); // stays visible

      if (rating >= 4) sfx.fanfare();
      else if (rating >= 3) sfx.happy();
      else sfx.yuck();
    });

    // Animate stars appearing one by one
    this.time.delayedCall(1000, () => {
      this.starsContainer.setAlpha(1);

      // Star rating background
      const starBg = this.add.graphics();
      starBg.fillStyle(0x000000, 0.4);
      starBg.fillRoundedRect(-110, -20, 220, 45, 14);
      this.starsContainer.add(starBg);

      for (let i = 0; i < 5; i++) {
        const filled = i < rating;
        const starX = -80 + i * 40;

        this.time.delayedCall(i * 300, () => {
          const star = this.add.text(starX, 0, filled ? '\u2B50' : '\u2606', {
            fontSize: filled ? '28px' : '24px',
            color: filled ? '#FFD700' : '#999999',
          }).setOrigin(0.5);

          if (filled) {
            star.setScale(0);
            this.tweens.add({
              targets: star,
              scaleX: 1, scaleY: 1,
              duration: 300,
              ease: 'Back.easeOut',
            });
            sfx.star();
          }

          this.starsContainer.add(star);
        });
      }

      // Show rating text
      this.time.delayedCall(5 * 300 + 200, () => {
        const ratingLabels = {
          1: 'Needs Work',
          2: 'Okay',
          3: 'Good!',
          4: 'Great!',
          5: 'PERFECT!',
        };

        const label = this.add.text(0, 30, `${ratingLabels[rating]} (${rating}/5)`, {
          fontSize: '20px',
          fontFamily: 'Fredoka One, Comic Sans MS, cursive',
          color: rating >= 4 ? '#FFD700' : rating >= 3 ? '#66BB6A' : '#FF8C42',
          stroke: '#000',
          strokeThickness: 3,
        }).setOrigin(0.5);
        this.starsContainer.add(label);

        // Character celebration or disappointment
        if (rating >= 4) {
          this.celebrateCharacter();
        }

        // Show action buttons
        this.time.delayedCall(1500, () => {
          this.showEndButtons(width, height);
        });
      });
    });
  }

  celebrateCharacter() {
    // Bounce and emit particles
    this.tweens.add({
      targets: this.charContainer,
      y: this.charContainer.y - 20,
      duration: 300,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeOut',
    });

    // Confetti-like emojis
    const confetti = ['\u2728', '\u{1F389}', '\u{1F31F}', '\u2764\uFE0F', '\u{1F38A}'];
    for (let i = 0; i < 12; i++) {
      this.time.delayedCall(i * 100, () => {
        const emoji = Phaser.Math.RND.pick(confetti);
        const particle = this.add.text(
          this.charContainer.x + Phaser.Math.Between(-60, 60),
          this.charContainer.y - 30,
          emoji,
          { fontSize: `${14 + Phaser.Math.Between(0, 10)}px` }
        ).setOrigin(0.5);

        this.tweens.add({
          targets: particle,
          y: particle.y - Phaser.Math.Between(40, 100),
          x: particle.x + Phaser.Math.Between(-40, 40),
          alpha: 0,
          rotation: Phaser.Math.Between(-1, 1),
          duration: 800 + Math.random() * 500,
          ease: 'Sine.easeOut',
          onComplete: () => particle.destroy(),
        });
      });
    }
  }

  showEndButtons(width, height) {
    // "Cook Again" button
    const againBtn = this.createEndButton(width / 2 - 100, height - 40, '\u{1F373} Cook Again', 0x66BB6A, () => {
      sfx.click();
      this.cameras.main.fadeOut(400, 255, 245, 230);
      this.time.delayedCall(400, () => this.scene.start('FoodDrawScene'));
    });

    // "New Character" button
    const newBtn = this.createEndButton(width / 2 + 100, height - 40, '\u{1F3A8} New Character', 0xFF8C42, () => {
      sfx.click();
      this.cameras.main.fadeOut(400, 255, 245, 230);
      this.time.delayedCall(400, () => this.scene.start('CharacterDrawScene'));
    });

    // Fade in buttons
    [againBtn, newBtn].forEach(btn => {
      btn.setAlpha(0);
      this.tweens.add({
        targets: btn,
        alpha: 1,
        y: btn.y - 5,
        duration: 400,
        ease: 'Sine.easeOut',
      });
    });
  }

  createEndButton(x, y, label, color, callback) {
    const btn = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(color);
    bg.fillRoundedRect(-80, -18, 160, 36, 18);
    bg.lineStyle(2, Phaser.Display.Color.ValueToColor(color).darken(20).color);
    bg.strokeRoundedRect(-80, -18, 160, 36, 18);
    bg.fillStyle(0xFFFFFF, 0.2);
    bg.fillRoundedRect(-72, -16, 144, 15, { tl: 14, tr: 14, bl: 3, br: 3 });
    btn.add(bg);

    const text = this.add.text(0, 0, label, {
      fontSize: '14px',
      fontFamily: 'Fredoka One, Comic Sans MS, cursive',
      color: '#FFFFFF',
      stroke: '#00000044',
      strokeThickness: 2,
    }).setOrigin(0.5);
    btn.add(text);

    const hit = this.add.rectangle(x, y, 160, 36).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      this.tweens.add({
        targets: btn,
        scaleX: 0.9, scaleY: 0.9,
        duration: 80,
        yoyo: true,
        onComplete: callback,
      });
    });
    hit.on('pointerover', () => this.tweens.add({ targets: btn, scaleX: 1.08, scaleY: 1.08, duration: 100 }));
    hit.on('pointerout', () => this.tweens.add({ targets: btn, scaleX: 1, scaleY: 1, duration: 100 }));

    return btn;
  }
}
