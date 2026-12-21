# Wedding Lucky Draw

Number lottery 1–50 for the wedding. Same draw mechanism and fonts as the OffLife lottery page,
with the yellow scan replaced by alternating chibi bride / groom heads.

## Run

```bash
cd /Users/dan/personal/wedding-game && python3 -m http.server 8765
```

Open http://localhost:8765 and press F11 / full screen on the projector.

- Click cells to mark guests' numbers (rose). Click again to unmark.
- Press the play button or **Space** to draw.
- Lucky number turns gold, then the congratulations scene plays: chibi bride and groom jump in,
  the number card drops between them, hearts, petals, confetti and a fanfare. Click / Space / Esc closes it.

## Tweak

Settings at the top of `game.js`: `COUNT`, `COLS`, `LAPS`, `EXTRA_MS` (suspense at the end, 8 s like the reference).
Chibi characters are drawn as SVG in `chibi.js` (features taken from `pre-wedding-photos/`).
