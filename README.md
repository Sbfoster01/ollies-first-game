# 🐔 Chickens vs Witches 🧙‍♀️

Ollie and Olivia's first game! The witches want the magic potatoes, and the chickens say **NO WAY!**

It runs in any web browser and is made to play on a phone. Hold the phone sideways for the
classic left-to-right view (witches come in from the right), or keep it tall and the witches
come down from the top.

## What's in it

- **Adventure**: 11 levels. Win a level to get a new chicken friend. The last level is the Grand Witch! 👑
- **Be the Witch**: switch sides and send witches, spiders and zombies to sneak into the coop before sunrise.
- **Mini games**
  - 🦍 **Monkey Run**: the chickens and the big monkeys have a secret plan. Run, jump and slide away from the witch.
  - 🔨 **Whack-a-Witch**: bonk the baddies, not the chickens.
  - 🏒 **Zombie Hockey Night**: a whole zombie hockey team skates in.
  - 🚚 **Chicken Delivery**: free chickens arrive on a truck.
  - 🦖 **Dino Stampede**: only dinosaurs (chicken cousins!).
  - 🕸️ **Spider Storm**: SO many spiders.
  - ♾️ **Endless Coop**: how many waves can you last?
- **Creature Book**: every chicken and every baddie.
- **Music**: an Old MacDonald style tune on the farm, spooky Halloween music when you play the witches,
  and a chase tune for Monkey Run. It's all made by the browser (no sound files). Tap 🎵 to turn it off.
- **Art**: every character is drawn in code in `js/art.js`, so the game needs no image files.

### The flock 🐔
Tater Hen 🐔 (digs up potatoes 🥔, which buy more chickens) · Egg Blaster 🐓 (an egg cannon!) · Pop Chick 🐣 ·
Gobble Wall 🦃 · Spud Chucker 🐥 · Splash Duck 🦆 · Chomp-a-saurus 🦖 · Kick Flamingo 🦩 ·
Double Parrot 🦜 · Stomp-a-saurus 🦕 · Triple Owl 🦉 · Rainbow Peacock 🦚

### The witch gang 🧙‍♀️
Wobbly Witch · Zoomy Broom Witch 🧹 · Pumpkin-Hat Witch 🎃 · Skitter Spider 🕷️ · Giant Hairy Spider ·
Shuffle Zombie 🧟 · Zombie Hockey Player 🏒 · Mega Zombie · The Grand Witch 👑

## Add your own creature

Open `js/data.js`. Every chicken, baddie and level is listed there with a comment explaining it.
Copy one entry, give it a new name, emoji and numbers, and it appears in the game and the Creature Book.
It shows its emoji until someone draws it a picture in `js/art.js` with the same key.

## Play it

No build step: it's plain HTML, CSS and JavaScript.

- **On your computer**: open `index.html` in a browser.
- **On the web with GitHub Pages**: in the repo go to **Settings → Pages**, choose
  **Deploy from a branch**, pick `main` and `/ (root)`, and save. After a minute the game is at
  `https://<your-username>.github.io/ollies-first-game/`. On a phone, use "Add to Home Screen"
  to make it feel like an app.

Progress (levels won, best scores) is saved in the browser on each device.
