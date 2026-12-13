# Surviwal

*Could I survive in this country?* A tiny 90s pixel-art game for learning a language: walk around a Lebanese village and talk to the shopkeepers.

## Run it locally

No install or build needed. From this folder, run one of:

```bash
python3 -m http.server 8000      # then open http://localhost:8000
# or
npx serve .                      # then open the URL it prints
```

Use **Chrome or Edge** if you want voice: speech recognition needs one of them, and the mic only works on `localhost` or `https`.

## Files

| File | What's inside |
|---|---|
| `index.html` | Page layout: title, menu, TV, game screen, dialogue box |
| `css/style.css` | All styles |
| `js/lang.js` | **All the text**: interface, villagers, keywords, replies, missions (French + Arabic) |
| `js/game.js` | Engine: map, pixel art, movement, dialogue, voice |

## Edit the dialogue

Everything is in `js/lang.js`. Each villager looks like this:

```js
cafe:{ name:'Le café', npc:'Rita', mission:'Commander un <b>café</b>',
  hello:['Salut ! Café ou thé ?'],
  intents:[
    {k:['cafe','espresso'], r:['Un café libanais ?'], m:1},  // k = keywords, r = replies, m = mission done
  ],
  hints:[["Un café, s'il vous plaît"]] }
```

- Keywords ignore accents and case. French words must match whole words (plurals OK).
- Arabic words can match inside longer words (و / ب / ال prefixes are handled).
- `common` holds the phrases every villager understands (hello, thanks, price…).

## How a conversation works

- **Voice mode (default):** walk up to someone and they greet you out loud. Hold **Space** (or the Parler button) and answer. Nothing is written on screen.
- **Text mode (help):** turn on *Afficher le texte* in the menu to get the old dialogue box with example phrases and typing.
- When a villager understands an order, they **hand you the item** (flies to you, you hold it up, it goes in your bag). Edit `GIVE` in `js/game.js` to change which item each phrase gives.

## Voice

- **Mic**: on localhost the game uses the browser's speech recognition, with the language set from `rec` in `lang.js` (`fr-FR` or `ar-LB`).
- **Villagers' voice**: uses the browser's speech synthesis. Arabic only works if your system has an Arabic voice installed.
- Inside claude.ai, Claude's own dictation and voice are used instead. The code picks automatically.

## Change the map

In `js/game.js`:
- `P` (top): the 6 places, their position (`bx`, `by`) and colours.
- `/* world */` section: roads, beach, trees.
