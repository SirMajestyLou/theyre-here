# They're Here

![They're Here cover art](art/cover.png)

An original top-down pixel-art zombie survival looter that runs in any browser, on desktop and on phones.

Leave the shelter, loot a very large open world, stay quiet because the dead follow sound, and carry what you find home to build the shelter up through 12 levels. Die and you lose everything you were carrying.

## Play

Open `index.html` in a browser. Nothing to install and no network needed: all art, fonts, sound and music are made in code inside that one file.

| | Desktop | Phone (landscape or portrait) |
|---|---|---|
| Move | WASD | Left stick |
| Aim | Mouse | Right stick |
| Fire | Left click | Tap the aim side, or the FIRE button (never automatic) |
| Run / sneak | Shift / C | RUN / SNEAK buttons |
| Use, search, open | E | Action button |
| Reload | R | RLD |
| Throw | G | THROW |
| Swap weapon | Mouse wheel, 1 to 6 | SWAP |
| Heal, eat, drink | Q, Z, X | Quick buttons |
| Flashlight, equip best | F, B | In the backpack |
| Backpack, map, pause | Tab, M, Esc | Buttons at the top |

## What is in it

- One seamless world, roughly three and a half times the size of the first map, with the shelter in the middle. Three rings of rising danger: the town of Ashford around the shelter, the Harlow Belt, and the Dead Ring at the edges. Each direction has its own character, and loot restocks after two days and after every death.
- Six kinds of dead that hear gunshots, alarms, footsteps and drills, break doors and windows, and follow noise back to the shelter.
- Melee weapons and guns in five rarities, silencers, grenades, fire bottles and noisemakers. No ammo and no durability, but guns must be reloaded.
- Green, purple and gold keycards for locked rooms, and drills for safes.
- Hunger, thirst, infection and stamina, kept simple.
- A shelter with traders, a stash, a job board with 18 kinds of odd jobs, five upgradable plots, walls that take damage, turrets and night sieges.
- Gold, silver and cash: 1 gold is 10 silver, 1 silver is 10 cash.
- Armed human crews who only defend their own bases.
- Settings for sound, graphics quality, zoom, resolution, lighting, touch control size and layout, and more.
- **Vehicles.** A bicycle and four cars are sold at the shelter garage. No fuel, no trunk: speed and safety only. The Bicycle is silent but one hit knocks you off; the Rustbucket is the cheap first car; the Whisper is fast and quiet but fragile; the Bull Bar rams hordes and crosses fields; the Bastion is slow, loud and armoured. Cars run the dead over and take damage doing it. A vehicle stays where you leave it, or where you die.
- **Your path.** A page on the title screen and the pause menu shows the loop of the game and seven stages of progression with your own progress ticked off.

## Build

The game is written as parts in `src/` and joined into `index.html`:

```
./build.sh
```

## Tests

Headless browser checks live in `test/` and run with Playwright. The page only exposes its test hook when opened with `?test` or `?dev`.

```
node test/run.mjs test/x1.js                              # exploit regressions
Q='?dev' node test/run.mjs test/e2e.js                    # every control with real keyboard and mouse
TOUCH=1 VW=390 VH=844 Q='?dev' node test/run.mjs test/e2e_touch.js   # every phone control with real taps
node test/run.mjs test/bot.js                             # an automated player doing full loot runs
```

## Icon and cover art

`node tools/art.mjs` draws the home screen icon and the cover in code and writes them to `art/`. `build.sh` embeds the icon in `index.html`, so adding the game to a phone's home screen shows it.
