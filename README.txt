POPCADE   /   50 games

QUICK START
Unzip first. On a computer, open index.html in a recent browser. For phones,
use the hosted link or serve this folder from a web server. Built-in ZIP
and HTML previewers may disable scripts. All game dependencies are local.

GITHUB PAGES
To keep your existing homepage, put the extracted contents into a games
folder in the directory published by GitHub Pages. Check that games/index.html
sits directly beside games/art, games/bunny and games/juice. Keep every
filename unchanged. Commit and push the folder. Once published, visit
your site's /games/ path. No build, API key or database is required.

CONTROLS
Click or tap a game card. Follow the instructions on the play screen.
Use a mouse or touch. Direction games also support the arrow keys.
In the shared player, P pauses, Escape returns to the library, and the
circular arrow starts over. The speaker toggles audio. Bunny Blitz and
Juice Pop have their own menus and sound controls. The 3D bunny needs WebGL.
Favorites and saved progress stay in the current browser when storage is
available. All games are single-player.

FILES
index.html and style.css provide the library. games.js contains the catalog,
app.js handles navigation and play.js contains 48 games. Juice Pop is inside
juice/index.html. Bunny Blitz uses bunny/index.html and bunny/game.js.
bunny/source.js is the editable source for that game. If editing it, install
three@0.160.0 and esbuild@0.28.2 in a development copy, then run
npx esbuild bunny/source.js --bundle --minify --outfile=bunny/game.js
Keep the font and artwork licenses. See credits.txt.

TEST NOTES
Desktop Chromium at 1366 x 850 and simulated pointer input in Chromium at
390 x 844 and 844 x 390. All 50 cards opened at each size, all icons loaded,
and library return checks passed. Tests exercised game inputs and checked
for runtime errors. The shared player also passed pause, resume, restart
and canvas sizing checks. The Web Audio context was running.
Separate automated logic simulations reached at least one win per game,
including 50 Juice Pop levels and 15 Bunny Blitz trails. Simulations use
scripted decisions and do not measure player difficulty. Physical devices,
Safari, Firefox, and individual speaker output were not tested.
