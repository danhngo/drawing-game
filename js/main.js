// Draw & Dine - Animation Drawing Game
const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#FFF8F0',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [TitleScene, CharacterDrawScene, FoodDrawScene, DiningScene],
};

const game = new Phaser.Game(config);
