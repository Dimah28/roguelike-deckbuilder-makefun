# Ember Deck — Ashen Spire

![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Dimah28/roguelike-deckbuilder-makefun/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Dimah28/roguelike-deckbuilder-makefun/reward.svg)

A roguelike deckbuilder game built for [make.fun bounty best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are the Ember-Keeper climbing the Ashen Spire: pick a path through combat, elite, rest and treasure rooms, build your deck one card reward at a time, and defeat the Ashen Warden.

## Play

Serve this repo (for example `python3 -m http.server` from the repo root) and open `game/index.html`. Click cards to play them, click End Turn — or press Space / E — to pass the turn. Enemies telegraph their next move, so every turn is a planning puzzle.

Deterministic screenshots: `game/index.html?shot=map|combat|reward|boss&seed=1`.

## Structure

- `game/src/cards.js` — card definitions and deck helpers
- `game/src/enemies.js` — enemies and their telegraphed intents
- `game/src/map.js` — the branching node map
- `game/src/state.js` — run state and rules (combat, rewards, rest, treasure)
- `game/src/render.js` — all canvas drawing
- `game/src/input.js` — mouse input
- `game/src/main.js` — boot (live game or deterministic shot mode)
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/config.js`, `game/src/random.js` — constants and seeded RNG

## License

MIT
