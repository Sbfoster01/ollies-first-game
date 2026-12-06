// =====================================================================
//  CHICKENS vs WITCHES  -  all the creatures and levels live here.
//
//  Want a new creature?  Copy one entry below, give it a new key and a
//  new name, change the numbers, and it shows up in the game and in the
//  Creature Book.  For a new chicken, also add it as an "unlock" on a
//  level (or to STARTING_FLOCK) so you can use it in Adventure.
// =====================================================================

window.GAME_DATA = (function () {
  // ---------------- THE FLOCK (the good guys) ----------------
  // kind: producer | shooter | lobber | mine | wall | chomper | kicker | stomper
  const DEFENDERS = {
    hen: {
      name: 'Tater Hen', emoji: '🐔', badge: '🥔', cost: 50, hp: 300, cooldown: 5,
      kind: 'producer', rate: 11, first: 5, amount: 25,
      desc: 'Scratches in the dirt and digs up potatoes. Potatoes buy more chickens!'
    },
    rooster: {
      name: 'Egg Blaster', emoji: '🐓', cost: 100, hp: 300, cooldown: 5,
      kind: 'shooter', rate: 1.4, damage: 20, shot: 'egg',
      desc: 'A rooster with his very own egg cannon. He blasts eggs down his lane. BOOM! SPLAT!'
    },
    popchick: {
      name: 'Pop Chick', emoji: '🐣', armEmoji: '🥚', cost: 25, hp: 300, cooldown: 20,
      kind: 'mine', arm: 9, damage: 1800,
      desc: 'Hides in its egg for a little while. Once it hatches, anything that steps on it goes POP!'
    },
    turkey: {
      name: 'Gobble Wall', emoji: '🦃', cost: 50, hp: 4000, cooldown: 20,
      kind: 'wall',
      desc: 'A big, puffy turkey. Witches have to nibble on it for a looong time.'
    },
    spud: {
      name: 'Spud Chucker', emoji: '🐥', badge: '🥔', cost: 150, hp: 300, cooldown: 7,
      kind: 'lobber', rate: 3, damage: 70, splash: 0.7,
      desc: 'Throws giant potatoes high in the air. BONK! Hits everything nearby.'
    },
    duck: {
      name: 'Splash Duck', emoji: '🦆', cost: 175, hp: 300, cooldown: 7,
      kind: 'shooter', rate: 1.4, damage: 20, shot: 'water', slow: 4,
      desc: 'Squirts pond water. Soggy monsters move and munch at half speed.'
    },
    raptor: {
      name: 'Chomp-a-saurus', emoji: '🦖', cost: 150, hp: 300, cooldown: 7,
      kind: 'chomper', chew: 18,
      desc: 'Chickens are cousins of dinosaurs! This one swallows a monster in one big CHOMP, then needs a long time to chew.'
    },
    flamingo: {
      name: 'Kick Flamingo', emoji: '🦩', cost: 125, hp: 400, cooldown: 7,
      kind: 'kicker', rate: 2, damage: 40, push: 1.1,
      desc: 'Stands on one leg and kicks with the other. Sends monsters flying backwards!'
    },
    parrot: {
      name: 'Double Parrot', emoji: '🦜', cost: 200, hp: 300, cooldown: 7,
      kind: 'shooter', rate: 1.4, damage: 20, shot: 'seed', shots: 2,
      desc: 'Says everything twice. Shoots everything twice. Shoots everything twice.'
    },
    longneck: {
      name: 'Stomp-a-saurus', emoji: '🦕', cost: 150, hp: 9999, cooldown: 35,
      kind: 'stomper', delay: 0.8, damage: 1800,
      desc: 'A giant dino cousin. Drops in, does one HUGE stomp on everything around it, then stomps off home.'
    },
    owl: {
      name: 'Triple Owl', emoji: '🦉', cost: 325, hp: 300, cooldown: 7,
      kind: 'shooter', rate: 1.4, damage: 20, shot: 'feather', spread: true,
      desc: 'Can look three ways at once. Throws feathers down its lane AND the lanes next to it.'
    },
    peacock: {
      name: 'Rainbow Peacock', emoji: '🦚', cost: 250, hp: 300, cooldown: 7,
      kind: 'shooter', rate: 2, damage: 35, shot: 'rainbow', pierce: true,
      desc: 'Shakes its fancy tail and fires a rainbow feather that zooms through EVERY monster in the lane.'
    }
  };

  // ---------------- THE WITCH GANG (the baddies) ----------------
  // magic: how much it costs in "Be the Witch" mode.
  const ATTACKERS = {
    witch: {
      name: 'Wobbly Witch', emoji: '🧙‍♀️', hp: 200, speed: 0.22, bite: 50, points: 1, magic: 50,
      desc: 'Wants the magic potatoes from the coop. Walks slowly and nibbles on chickens.'
    },
    broomwitch: {
      name: 'Zoomy Broom Witch', emoji: '🧙‍♀️', badge: '🧹', hp: 190, speed: 0.48, bite: 50, points: 2, magic: 75,
      desc: 'Zooms in on her broomstick. Twice as fast as a normal witch!'
    },
    pumpkinwitch: {
      name: 'Pumpkin-Hat Witch', emoji: '🧙‍♀️', badge: '🎃', hp: 200, shield: 380, speed: 0.22, bite: 50, points: 2, magic: 100,
      desc: 'Wears a giant pumpkin hat. Knock the pumpkin off first!'
    },
    spider: {
      name: 'Skitter Spider', emoji: '🕷️', hp: 110, speed: 0.5, bite: 35, scale: 0.75, points: 1, magic: 25,
      desc: "The witches' creepy-crawly helper. Small and speedy, but chickens love snacking on bugs."
    },
    giantspider: {
      name: 'Giant Hairy Spider', emoji: '🕷️', hp: 750, speed: 0.24, bite: 80, scale: 1.3, points: 4, magic: 150,
      desc: 'A really, really big spider. Has eight legs and eats eight snacks.'
    },
    zombie: {
      name: 'Shuffle Zombie', emoji: '🧟', hp: 420, speed: 0.15, bite: 50, points: 2, magic: 75,
      desc: 'Slow and sleepy, but VERY tough. Mumbles "potaaatoes..." the whole time.'
    },
    hockey: {
      name: 'Zombie Hockey Player', emoji: '🧟', badge: '🏒', hp: 340, speed: 0.42, bite: 50, points: 3, magic: 100,
      puck: { rate: 3, damage: 30, range: 4 },
      desc: 'Ollie\'s idea! Skates in super fast and slaps hockey pucks at the chickens. SLAP SHOT!'
    },
    bigzombie: {
      name: 'Mega Zombie', emoji: '🧟', hp: 1300, speed: 0.12, bite: 150, scale: 1.4, points: 5, magic: 200,
      desc: 'The biggest zombie ever. Takes a whole flock to stop him.'
    },
    grandwitch: {
      name: 'The Grand Witch', emoji: '🧙‍♀️', badge: '👑', hp: 6000, speed: 0.07, bite: 300, scale: 1.75, points: 0, magic: 400,
      boss: true, summon: { type: 'spider', rate: 7 },
      desc: 'The boss of all the witches! Huge, slow, and keeps calling her spiders for help.'
    }
  };

  // Chickens you have from the very start of Adventure.
  const STARTING_FLOCK = ['hen', 'rooster'];

  // ---------------- ADVENTURE LEVELS ----------------
  // pool: which baddies can show up (bigger number = more often)
  // waves: how many waves; base/grow: how big the waves are
  // unlock: the new chicken you win
  const LEVELS = [
    { name: 'Sunny Coop', lanes: [1, 2, 3], pool: { witch: 1 }, waves: 4, base: 2, grow: 1, startPotatoes: 150, firstWave: 22, unlock: 'popchick',
      tip: 'Witches are coming for the magic potatoes! Put down Tater Hens 🐔 to dig up potatoes, then Egg Blasters 🐓 to blast eggs at the witches. Tap potatoes 🥔 to grab them!' },
    { name: 'Creepy Crawlies', lanes: [1, 2, 3], pool: { witch: 3, spider: 2 }, waves: 5, base: 2, grow: 1.2, startPotatoes: 100, unlock: 'turkey',
      tip: 'Spiders are fast! Try a Pop Chick 🐣 in their way. Wait for it to hatch!' },
    { name: 'Broomstick Breeze', lanes: [0, 1, 2, 3, 4], pool: { witch: 3, spider: 2, broomwitch: 2 }, waves: 5, base: 3, grow: 1.3, startPotatoes: 100, unlock: 'spud',
      tip: 'Now witches come down all 5 lanes. Gobble Walls 🦃 are great for blocking!' },
    { name: 'Pumpkin Patch', lanes: [0, 1, 2, 3, 4], pool: { witch: 3, spider: 2, broomwitch: 2, pumpkinwitch: 2 }, waves: 6, base: 3, grow: 1.4, startPotatoes: 100, unlock: 'duck',
      tip: 'Pumpkin-Hat Witches have a hard hat. The Spud Chucker 🐥 throws potatoes over walls!' },
    { name: 'Spooky Night', night: true, lanes: [0, 1, 2, 3, 4], pool: { witch: 3, spider: 2, zombie: 3, pumpkinwitch: 1 }, waves: 6, base: 3, grow: 1.1, startPotatoes: 200, unlock: 'raptor',
      tip: "It's night time. No potatoes pop out of the ground, so plant lots of Tater Hens! Zombies are slow but tough." },
    { name: 'Zombie Hockey Rink', night: true, lanes: [0, 1, 2, 3, 4], pool: { witch: 2, zombie: 3, hockey: 3, spider: 2 }, waves: 6, base: 3, grow: 1.2, startPotatoes: 200, unlock: 'flamingo',
      tip: 'Zombie Hockey Players skate in fast and slap pucks at your chickens! The Chomp-a-saurus 🦖 can swallow one whole.' },
    { name: 'Web Woods', lanes: [0, 1, 2, 3, 4], pool: { witch: 2, spider: 3, giantspider: 2, broomwitch: 2 }, waves: 7, base: 3, grow: 1.3, startPotatoes: 150, unlock: 'parrot',
      tip: 'Giant spiders! Kick Flamingos 🦩 send them flying backwards.' },
    { name: 'Graveyard Gallop', night: true, lanes: [0, 1, 2, 3, 4], pool: { zombie: 3, hockey: 2, bigzombie: 1, witch: 2 }, waves: 7, base: 4, grow: 1.3, startPotatoes: 250, unlock: 'longneck',
      tip: 'A Mega Zombie is coming. Double Parrots 🦜 shoot twice as much!' },
    { name: 'Witchy Wetlands', lanes: [0, 1, 2, 3, 4], pool: { witch: 2, pumpkinwitch: 2, broomwitch: 2, giantspider: 1, zombie: 2, hockey: 1 }, waves: 7, base: 4, grow: 1.4, startPotatoes: 200, unlock: 'owl',
      tip: 'Stomp-a-saurus 🦕 stomps everything around it. Save it for big groups!' },
    { name: 'The Haunted Barn', night: true, lanes: [0, 1, 2, 3, 4], pool: { witch: 2, pumpkinwitch: 2, zombie: 2, hockey: 2, giantspider: 1, bigzombie: 1 }, waves: 8, base: 4, grow: 1.5, startPotatoes: 250, unlock: 'peacock',
      tip: 'Triple Owls 🦉 cover three lanes at once. Wise choice!' },
    { name: 'The Grand Witch', lanes: [0, 1, 2, 3, 4], pool: { witch: 2, broomwitch: 2, pumpkinwitch: 2, spider: 2, zombie: 2, hockey: 2, giantspider: 1, bigzombie: 1 }, waves: 8, base: 5, grow: 1.5, startPotatoes: 300, boss: 'grandwitch', unlock: null,
      tip: 'The Grand Witch herself is coming! Use EVERYTHING. Rainbow Peacocks 🦚 hit every monster in a lane.' }
  ];

  // ---------------- BE THE WITCH (you play the baddies) ----------------
  // Each lane is a line of 9 squares. The first square is where monsters
  // come in, the last one is right next to the coop.
  //   H hen  R rooster  C pop chick  T turkey  S spud chucker  D duck
  //   X chomp-a-saurus  F flamingo  P parrot  O owl  K peacock  . empty
  const DEFENDER_CODES = { H: 'hen', R: 'rooster', C: 'popchick', T: 'turkey', S: 'spud', D: 'duck', X: 'raptor', F: 'flamingo', P: 'parrot', O: 'owl', K: 'peacock' };

  const WITCH_LEVELS = [
    { name: 'Sneak Attack', magic: 300, time: 150, cards: ['witch', 'spider', 'zombie'],
      layout: ['......R.H', '......R.H', '......R.H', '......R.H', '......R.H'],
      tip: 'YOU are the witch now! Tap a monster card, then tap a lane to send it in. Get one monster into the coop to win!' },
    { name: 'Turkey Trouble', magic: 350, time: 150, cards: ['witch', 'spider', 'zombie', 'broomwitch', 'pumpkinwitch'],
      layout: ['....T.R.H', '.....RR.H', '....T.R.H', '.....RR.H', '....T.R.H'],
      tip: 'Turkeys are big walls. Find the lane with the weakest chickens!' },
    { name: 'Duck Pond Dash', magic: 400, time: 160, cards: ['witch', 'spider', 'zombie', 'broomwitch', 'pumpkinwitch', 'hockey'],
      layout: ['...C..D.H', '....X.R.H', '...C..D.H', '....X.RTH', '...C..D.H'],
      tip: 'Watch out for Pop Chicks 🐣! Send a cheap spider first to set them off.' },
    { name: 'Dino Den', magic: 500, time: 170, cards: ['witch', 'spider', 'zombie', 'broomwitch', 'pumpkinwitch', 'hockey', 'giantspider'],
      layout: ['..F.X.PRH', '...TX.DRH', '..F..SPRH', '...TX.DRH', '..F.X.PRH'],
      tip: 'Chomp-a-sauruses can only eat one monster at a time. Send two!' },
    { name: 'The Big Coop', magic: 650, time: 200, cards: ['witch', 'spider', 'zombie', 'broomwitch', 'pumpkinwitch', 'hockey', 'giantspider', 'bigzombie', 'grandwitch'],
      layout: ['.C.T.KOPH', '..T.FXOPH', '.C.T.KDSH', '..T.FXOPH', '.C.T.KOPH'],
      tip: 'The biggest coop of all. You get the Grand Witch 👑 this time!' }
  ];

  return { DEFENDERS, ATTACKERS, STARTING_FLOCK, LEVELS, WITCH_LEVELS, DEFENDER_CODES };
})();
