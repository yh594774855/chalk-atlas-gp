# Chalk Atlas GP

A chase-camera arcade racer on 12 circuits shaped like chalk drawings (Teapot Ring, Seahorse Bay, Fox Head…). Brake-board scoring, apex gates, drafting, tyre wear, photo finishes and a persistent rivalry ledger. Canvas 2D pseudo-3D, zero dependencies.

粉笔画地图赛道的追尾视角街机赛车：12 条赛道、7 位对手、冲线照片判定。

| | |
|---|---|
| ![Race](screenshots/1-race.jpg) | ![Select](screenshots/2-select.jpg) |
| ![Start](screenshots/3-start.jpg) | ![Finish](screenshots/4-finish.jpg) |

## Features
- 12 circuits, 8 cars in 4 classes, 7 named AI rivals with line choice, corner braking and traffic racing
- 36 brake-board corners + 111 apex gates scored per lap; hazards priced in seconds lost
- Championships (4 cups), licence trials with grades, ghost replays, head-to-head records

## Controls
**Arrow keys** to drive, **Enter** to confirm, **Esc** to pause, **R** restart, **V** change view, **M** mute. On the select screen: **Q/E** change car, **T** track, **G** garage, **R** records.

## Run locally
No build step and no dependencies: the game is plain ES modules in `game/`.

```sh
cd game
python3 -m http.server 8080      # or: npx serve .
# open http://localhost:8080
```

## License
MIT
