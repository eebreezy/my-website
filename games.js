const genres=['Arcade','Puzzles','Memory','Shooters','Sports']
const games=`🐰Bunny Blitz|Swipe to change lanes and tap to jump. Collect stars and unlock bunny colors!
🍉Juice Pop|Launch straws into fruit and fill three glasses before time runs out.
🐥Flap Happy|Tap to flap through the gaps. Pass 8 gates!
🏗️Sky Stacker|Tap to drop each block on the tower. Stack 10 before you run out of room.
🐹Hamster Hustle|Tap 15 hamsters as they pop up. Skip the bombs!
🧺Picnic Panic|Move the basket to catch 12 fruits. Watch out for rocks!
🧱Brick Splash|Move your paddle to bounce the ball and break every brick.
🐍Snake Garden|Swipe or use arrows to eat 8 apples. Avoid walls and your tail.
🍬Candy Dash|Tap the matching candy before it changes. Find 12 in 30 seconds.
💎Gem Vault|Tap when the needle crosses the gold zone. Crack 8 locks!
🧩Tile Shuffle|Tap a tile next to the gap. Put 1 to 8 in order with the gap last.
💡Lights Out|Tap a lamp to switch it and its neighbors. Turn every light off.
🔤Word Safari|Spell the pictured word. Tap letters in order or undo a pick.
🚰Pipe Works|Rotate the tiles to connect the blue inlet on the left to the outlet on the right.
🦊Animal Sudoku|Fill each row, column and 2×2 square with four different animals.
🔎Odd One Out|Find the different picture in each group. Solve 10 before time runs out.
🔴Dot Links|Tap or trace all 16 dots once, moving sideways or vertically from green to gold.
🎨Color Tide|Flood the top-left island with a color. Cover the board in 18 moves.
📦Box Buddy|Push the box onto the star. Swipe, tap a direction or use arrows.
🍓Berry Swap|Select neighboring fruits to swap. Match 3 or more in a row and clear 30.
🦄Magic Pairs|Flip two cards at a time to find all eight matching pairs.
🎹Echo Keys|Watch and listen. Repeat the tune from the beginning each round.
🔢Number Ninja|Remember where the numbers are. Tap them from lowest to highest.
🌟Star Spots|Memorize the stars and uncover them after they disappear.
🎩Hat Trick|Follow the hat hiding the bunny. Pick it after the shuffle.
🚂Toy Train|Remember the toys from left to right. Rebuild the train in order.
🍪Cookie Thief|Remember the snacks. Pick the one that goes missing.
🐾Paw Trail|Watch the glowing trail. Retrace the steps in order.
🤖Robot Recall|Study the robot code. Choose the exact copy after it disappears.
🧠Déjà Zoo|Have you seen this animal earlier in this round? Get 10 right.
🚀Star Patrol|Move to steer and fire automatically. Blast 18 aliens before they land!
🎈Balloon Burst|Tap 20 floating balloons. Avoid the spiky bombs.
🏹Bullseye|Tap to fire an arrow straight up. Lead the moving target. Score 6 hits.
🏴‍☠️Pirate Cove|Tap pirate ships to fire cannonballs. Sink 10 and spare the sailboats.
🫧Bubble Bay|Aim and fire. Join 3 bubbles of one color to pop them all.
☄️Meteor Defense|Tap incoming rocks to launch interceptors. Protect Earth from 15 meteors.
🛸Orbit Blaster|Tap to shoot along the rotating beam. Tag all 8 aliens.
🦆Duck Gallery|Hit the moving toy ducks. Tap reload when empty. Tag 15!
⛄Snowball Fort|Tap to lob snowballs at the snowmen. Knock down 10 before time runs out.
🎯Target Rush|Hit 12 shrinking targets before three disappear.
🏎️Turbo Trail|Steer past barriers and race to the finish. Use the arrows or move your finger.
⚽Penalty Party|Choose a corner of the goal to shoot past the keeper. Score 5 in 10 tries.
🏀Hoop Hop|Tap to shoot when the ball lines up with the moving hoop. Make 5 baskets.
⛳Mini Green|Tap toward the hole. Farther taps hit harder. Finish three holes in 12 strokes.
🎳Pin Party|Tap a lane to aim and roll. Clear 10 pins in 3 rolls.
🏓Paddle Rally|Move the paddle to return 10 shots against the robot.
⛷️Snow Slalom|Steer through 10 blue gates. You can miss twice.
🏃Track Stars|Alternate left and right as fast as you can. Beat the rival to the flag!
🛹Skate Sprint|Tap to ollie over 10 barriers. Time your jumps!
🥅Super Keeper|Move the gloves to block 8 shots. Let fewer than 3 through.`.split('\n').map((s,id)=>{let [a,tip]=s.split('|'),icon=Array.from(a)[0];return {icon,name:a.slice(icon.length).replace(/^[\uFE0F\u200D☠]+/u,''),tip,id,genre:genres[Math.floor(id/10)]}})
const art=k=>'art/'+k.codePointAt(0).toString(16)+'.webp'
