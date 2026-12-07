/* =========================================================
   Read My Cup - script.js
   An interactive coffee cup reading ritual.

   Scenes (one shows at a time):
   0 grind  ->  1 brew  ->  2 wait  ->  3 flip  ->  4 read  ->  5 fortune
   ========================================================= */


/* =========================================================
   1. VARIABLES
   ========================================================= */

// scenes in order (we show one at a time by changing className)
let sceneIds = ["scene-grind", "scene-brew", "scene-wait", "scene-flip", "scene-read", "scene-fortune"];
let currentScene = 0;

// sounds (class 7 & 9)
let oudSound = document.getElementById("oud-sound");
let grindSound = document.getElementById("grind-sound");
let bubbleSound = document.getElementById("bubble-sound");
let pourSound = document.getElementById("pour-sound");
let clinkSound = document.getElementById("clink-sound");
let allSounds = [oudSound, grindSound, bubbleSound, pourSound, clinkSound];
let soundOn = true;

// canvases and their drawing contexts (class 10)
let grindCanvas = document.getElementById("grind-canvas");
let grindCtx = grindCanvas.getContext("2d");
let brewCanvas = document.getElementById("brew-canvas");
let brewCtx = brewCanvas.getContext("2d");
let waitCanvas = document.getElementById("wait-canvas");
let waitCtx = waitCanvas.getContext("2d");
let readCanvas = document.getElementById("read-canvas");
let readCtx = readCanvas.getContext("2d");

// colours used in the drawings
let coffee = "#3a2219";
let gold = "#b8893b";
let cream = "#fdf8ef";
let teal = "#2e6f6b";
let copper = "#a6533a";

// grind scene
let grindAmount = 0;          // goes up when the mouse moves
let grindTarget = 4000;       // how much grinding we need
let crankAngle = 0;           // rotation of the grinder handle
let lastMouseX = -1;          // -1 means "no previous position yet"
let lastMouseY = -1;
let framesSinceMove = 0;      // used to stop the sound when the mouse stops
let particles = [];           // falling coffee grounds
let grindDone = false;

// brew scene
let heat = 0;                 // 0 to 100
let holding = false;          // is the mouse pressed on the pot?
let rises = 0;                // the foam must rise 3 times
let brewDone = false;

// wait scene
let countdown = 10;
let waitDone = false;
let patienceMessages = [
  "Patience. Good coffee cannot be rushed.",
  "Grandma says: sit down, you are making her nervous.",
  "Still too hot. Talk about your day instead.",
  "Every time you rush, the coffee gets slower.",
  "Breathe. The cup is not going anywhere."
];

// flip scene
let flipped = false;

// read scene
let symbols = [
  { name: "A bird", meaning: "Good news is flying toward you, maybe from far away." },
  { name: "A heart", meaning: "Someone is thinking about you more than you know." },
  { name: "A road", meaning: "A journey is coming. Pack light and come back with stories." },
  { name: "A ring", meaning: "A promise will be kept, maybe one you made to yourself." },
  { name: "A fish", meaning: "Luck and abundance. Something you worked for will finally pay off." },
  { name: "A tree", meaning: "You are growing, even if you cannot see it yet." },
  { name: "A star", meaning: "The wish you made will come true. Do not tell anyone." }
];
// possible places where a symbol can hide inside the cup
let spots = [[200, 220], [400, 230], [300, 400], [190, 370], [410, 380], [300, 170]];
let hidden = [];              // the 3 symbols hidden in this cup
let foundCount = 0;


/* =========================================================
   2. HELPER FUNCTIONS
   ========================================================= */

// show one scene and hide the others
function goToScene(number) {
  currentScene = number;

  for (let i = 0; i < sceneIds.length; i++) {
    let scene = document.getElementById(sceneIds[i]);
    if (i === number) {
      scene.className = "scene active";
    } else {
      scene.className = "scene";
    }
  }

  // fill in the progress dots
  let dots = document.getElementsByClassName("dot");
  for (let i = 0; i < dots.length; i++) {
    if (i <= number) {
      dots[i].className = "dot done";
    } else {
      dots[i].className = "dot";
    }
  }
}

// play a sound from the beginning
function playSound(sound) {
  sound.currentTime = 0;
  sound.play();
}

// mouse position inside a canvas (class 11, slides 13-15)
// the canvas can be stretched by CSS, so we scale the numbers back
function getMousePos(canvas, event) {
  let rect = canvas.getBoundingClientRect();
  let scaleX = canvas.width / rect.width;
  let scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY
  };
}

// draw a filled circle
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}


/* =========================================================
   3. BACKGROUND PATTERN (loops + translate + rotate, class 10-11)
   An 8-point star made of two squares, repeated in a grid.
   ========================================================= */

let patternCanvas = document.getElementById("pattern");
let patternCtx = patternCanvas.getContext("2d");

function drawStar(x, y, size) {
  patternCtx.save();
  patternCtx.translate(x, y);
  patternCtx.strokeRect(-size / 2, -size / 2, size, size);
  patternCtx.rotate(Math.PI / 4);
  patternCtx.strokeRect(-size / 2, -size / 2, size, size);
  patternCtx.restore();
}

function drawPattern() {
  patternCanvas.width = window.innerWidth;
  patternCanvas.height = window.innerHeight;
  patternCtx.strokeStyle = gold;
  patternCtx.lineWidth = 1.5;

  for (let x = 0; x < patternCanvas.width + 80; x = x + 80) {
    for (let y = 0; y < patternCanvas.height + 80; y = y + 80) {
      drawStar(x, y, 36);
    }
  }
}

drawPattern();
// redraw when the window changes size (class 9, window.onresize)
window.onresize = drawPattern;


/* =========================================================
   4. INTRO: text appears as you scroll (class 5, scroll)
   ========================================================= */

let revealBlocks = document.getElementsByClassName("reveal");

function revealOnScroll() {
  for (let i = 0; i < revealBlocks.length; i++) {
    let top = revealBlocks[i].getBoundingClientRect().top;
    if (top < window.innerHeight * 0.8) {
      revealBlocks[i].className = "intro-block reveal show";
    }
  }
}

window.addEventListener("scroll", revealOnScroll);

// also check once when the page loads, so blocks already on screen
// show up even if the page is refreshed halfway down (class 9, window.onload)
window.onload = revealOnScroll;

// hovering the cup changes the text, clicking starts the ritual
let startCup = document.getElementById("start-cup");
let startText = document.querySelector("#start-block p");

startCup.addEventListener("mousemove", function () {
  startText.innerHTML = "It is warm. Click the cup to begin.";
});

startCup.addEventListener("click", function () {
  document.getElementById("intro").className = "hidden";
  document.getElementById("pattern").style.opacity = "0.06";
  document.getElementById("ritual").className = "";
  oudSound.volume = 0.12;   // keep the music soft in the background
  oudSound.play();
  goToScene(0);
});

// sound on / off button (uses the "muted" property from class 7)
let soundBtn = document.getElementById("sound-btn");

soundBtn.addEventListener("click", function () {
  soundOn = !soundOn;
  for (let i = 0; i < allSounds.length; i++) {
    allSounds[i].muted = !soundOn;
  }
  if (soundOn) {
    soundBtn.innerHTML = "sound: on";
  } else {
    soundBtn.innerHTML = "sound: off";
  }
});


/* =========================================================
   5. SCENE 1 - GRIND (mouse movement)
   ========================================================= */

grindCanvas.addEventListener("mousemove", function (event) {
  if (grindDone) {
    return;
  }

  let pos = getMousePos(grindCanvas, event);

  if (lastMouseX !== -1) {
    // how far did the mouse move since last time?
    let moved = Math.abs(pos.x - lastMouseX) + Math.abs(pos.y - lastMouseY);
    if (moved > 50) {
      moved = 50;   // so one big jump does not finish the grinding
    }
    grindAmount = grindAmount + moved;
    crankAngle = crankAngle + moved * 0.03;

    // a few grounds fall out of the grinder
    particles.push({ x: 300 + Math.random() * 20 - 10, y: 315, speed: 1 + Math.random() * 2 });
  }

  lastMouseX = pos.x;
  lastMouseY = pos.y;
  framesSinceMove = 0;

  if (grindSound.paused) {
    grindSound.play();
  }

  checkGrind();
});

// tapping the grinder also grinds (so it works on phones too)
grindCanvas.addEventListener("click", function () {
  if (grindDone) {
    return;
  }
  grindAmount = grindAmount + 250;
  crankAngle = crankAngle + 1;
  framesSinceMove = 0;
  for (let i = 0; i < 5; i++) {
    particles.push({ x: 300 + Math.random() * 20 - 10, y: 315, speed: 1 + Math.random() * 2 });
  }
  if (grindSound.paused) {
    grindSound.play();
  }
  checkGrind();
});

// update the progress bar and move on when the grinding is done
function checkGrind() {
  let percent = Math.min(grindAmount / grindTarget * 100, 100);
  document.getElementById("grind-bar").style.width = percent + "%";

  if (grindAmount >= grindTarget) {
    grindDone = true;
    grindSound.pause();
    document.querySelector("#scene-grind .instruction").innerHTML = "Fine like powder. Perfect.";
    setTimeout(function () {
      goToScene(1);
    }, 1800);
  }
}

function drawGrind() {
  grindCtx.clearRect(0, 0, grindCanvas.width, grindCanvas.height);

  // stop the grinding sound if the mouse has not moved for a few frames
  framesSinceMove++;
  if (framesSinceMove > 8 && !grindSound.paused) {
    grindSound.pause();
  }

  // bowl
  grindCtx.fillStyle = teal;
  grindCtx.beginPath();
  grindCtx.arc(300, 360, 90, 0, Math.PI);
  grindCtx.fill();

  // pile of ground coffee grows with progress
  let pileSize = Math.min(grindAmount / grindTarget, 1) * 70;
  grindCtx.fillStyle = "#6b3f2a";
  grindCtx.beginPath();
  grindCtx.arc(300, 360, pileSize, Math.PI, Math.PI * 2);
  grindCtx.fill();

  // falling grounds (animation: update y, then draw)
  for (let i = 0; i < particles.length; i++) {
    particles[i].y = particles[i].y + particles[i].speed;
    circle(grindCtx, particles[i].x, particles[i].y, 2.5, "#6b3f2a");
  }
  // remove grounds that reached the pile
  for (let i = particles.length - 1; i >= 0; i--) {
    if (particles[i].y > 355) {
      particles.splice(i, 1);
    }
  }

  // brass grinder body
  grindCtx.fillStyle = gold;
  grindCtx.fillRect(255, 110, 90, 200);
  grindCtx.fillStyle = "#9a6f2c";
  for (let y = 135; y < 310; y = y + 40) {
    grindCtx.fillRect(255, y, 90, 6);   // decorative bands
  }
  grindCtx.beginPath();
  grindCtx.arc(300, 110, 45, Math.PI, Math.PI * 2);
  grindCtx.fill();

  // spout
  grindCtx.fillStyle = "#9a6f2c";
  grindCtx.fillRect(290, 305, 20, 12);

  // crank handle that turns (translate + rotate, class 11)
  grindCtx.save();
  grindCtx.translate(300, 62);
  grindCtx.rotate(crankAngle);
  grindCtx.strokeStyle = coffee;
  grindCtx.lineWidth = 8;
  grindCtx.beginPath();
  grindCtx.moveTo(0, 0);
  grindCtx.lineTo(80, 0);
  grindCtx.stroke();
  circle(grindCtx, 80, 0, 12, copper);
  grindCtx.restore();
  circle(grindCtx, 300, 62, 9, coffee);
}


/* =========================================================
   6. SCENE 2 - BREW (press and hold)
   ========================================================= */

brewCanvas.addEventListener("mousedown", function () {
  holding = true;
});

// tapping the pot also adds heat (so it works on phones, where you cannot hold)
brewCanvas.addEventListener("click", function () {
  if (!brewDone) {
    heat = heat + 12;
  }
});

// listen on the whole window, so letting go anywhere stops the heat
window.addEventListener("mouseup", function () {
  holding = false;
});

function updateBrew() {
  if (brewDone) {
    return;
  }

  // heat goes up while holding, and down when you let go
  if (holding) {
    heat = heat + 0.5;
  } else {
    heat = heat - 0.3;
  }
  if (heat < 0) {
    heat = 0;
  }

  // bubbling sound only while it is hot
  if (heat > 15) {
    if (bubbleSound.paused) {
      bubbleSound.play();
    }
    bubbleSound.volume = Math.min(heat / 100, 1);
  } else {
    bubbleSound.pause();
  }

  // the foam reached the top: one "rise" done
  if (heat >= 100) {
    rises++;
    heat = 40;
    let text = document.querySelector("#scene-brew .instruction");

    if (rises < 3) {
      text.innerHTML = "The foam rose " + rises + " of 3 times. Let it settle, then heat it again.";
    } else {
      brewDone = true;
      holding = false;
      bubbleSound.pause();
      text.innerHTML = "Three times, like grandma does it. Pouring your cup...";
      playSound(pourSound);
      setTimeout(function () {
        goToScene(2);
        startCountdown();
      }, 3500);
    }
  }

  let percent = (rises * 100 + heat) / 300 * 100;
  if (brewDone) {
    percent = 100;
  }
  document.getElementById("brew-bar").style.width = percent + "%";
}

function drawBrew() {
  updateBrew();
  brewCtx.clearRect(0, 0, brewCanvas.width, brewCanvas.height);

  // stove
  brewCtx.fillStyle = coffee;
  brewCtx.fillRect(170, 400, 260, 14);

  // flames grow with the heat (plus a little random flicker)
  if (heat > 0) {
    for (let x = 220; x <= 380; x = x + 40) {
      let flameHeight = 8 + heat * 0.45 + Math.random() * 8;
      brewCtx.fillStyle = "#e0893a";
      brewCtx.beginPath();
      brewCtx.moveTo(x - 12, 398);
      brewCtx.lineTo(x, 398 - flameHeight);
      brewCtx.lineTo(x + 12, 398);
      brewCtx.fill();
    }
  }

  // foam rises above the pot when hot
  let foamHeight = 0;
  if (heat > 40) {
    foamHeight = (heat - 40) / 60 * 55;
  }
  if (foamHeight > 0) {
    for (let x = 222; x <= 378; x = x + 13) {
      let jiggle = Math.random() * 4;
      circle(brewCtx, x, 178 - foamHeight + jiggle, 10, "#c8a27a");
    }
  }

  // coffee surface
  brewCtx.fillStyle = "#5a3424";
  brewCtx.fillRect(214, 168, 172, 14);

  // copper pot (a shape made with lines)
  brewCtx.fillStyle = copper;
  brewCtx.beginPath();
  brewCtx.moveTo(205, 170);
  brewCtx.lineTo(395, 170);
  brewCtx.lineTo(365, 205);
  brewCtx.lineTo(405, 360);
  brewCtx.lineTo(195, 360);
  brewCtx.lineTo(235, 205);
  brewCtx.fill();   // fill() closes the shape automatically

  // gold band on the pot
  brewCtx.fillStyle = gold;
  brewCtx.fillRect(228, 280, 144, 10);

  // long handle
  brewCtx.strokeStyle = coffee;
  brewCtx.lineWidth = 12;
  brewCtx.beginPath();
  brewCtx.moveTo(385, 240);
  brewCtx.lineTo(560, 190);
  brewCtx.stroke();
}


/* =========================================================
   7. SCENE 3 - WAIT (timer, clicking makes it slower)
   ========================================================= */

let waitText = document.getElementById("wait-text");
let waitCount = document.getElementById("wait-count");

function startCountdown() {
  countdown = 10;
  waitDone = false;
  waitText.innerHTML = "The coffee is too hot. Do not touch anything.";
  waitCount.innerHTML = countdown;
  setTimeout(tick, 1000);
}

// tick runs once every second until the countdown reaches 0
function tick() {
  countdown--;
  waitCount.innerHTML = countdown;

  if (countdown > 0) {
    setTimeout(tick, 1000);
  } else {
    waitDone = true;
    waitText.innerHTML = "Now it is cool enough. Sip by sip, until only the grounds are left.";
    waitCount.innerHTML = "";
    setTimeout(function () {
      goToScene(3);
    }, 2500);
  }
}

// clicking too early adds time and shows a random message
document.getElementById("scene-wait").addEventListener("click", function () {
  if (waitDone) {
    return;
  }
  let random = Math.floor(Math.random() * patienceMessages.length);
  waitText.innerHTML = patienceMessages[random];
  countdown = countdown + 2;
  if (countdown > 15) {
    countdown = 15;
  }
  waitCount.innerHTML = countdown;
});

function drawWait(timestamp) {
  waitCtx.clearRect(0, 0, waitCanvas.width, waitCanvas.height);

  // saucer
  waitCtx.fillStyle = teal;
  waitCtx.fillRect(170, 340, 260, 16);

  // cup
  waitCtx.fillStyle = cream;
  waitCtx.beginPath();
  waitCtx.moveTo(220, 210);
  waitCtx.lineTo(380, 210);
  waitCtx.lineTo(360, 340);
  waitCtx.lineTo(240, 340);
  waitCtx.fill();
  waitCtx.fillStyle = gold;
  waitCtx.fillRect(214, 202, 172, 10);

  // handle
  waitCtx.strokeStyle = cream;
  waitCtx.lineWidth = 10;
  waitCtx.beginPath();
  waitCtx.arc(385, 265, 26, -Math.PI / 2, Math.PI / 2);
  waitCtx.stroke();

  // steam: wavy columns of circles (Math.sin, class 11 pulsing circle)
  // the steam fades as the countdown goes down
  let strength = countdown / 10;
  if (strength > 1) {
    strength = 1;
  }
  for (let col = 0; col < 3; col++) {
    let baseX = 260 + col * 40;
    for (let i = 0; i < 16; i++) {
      let y = 190 - i * 9;
      let x = baseX + Math.sin(timestamp * 0.003 + i * 0.5 + col) * 10;
      let alpha = strength * (1 - i / 16) * 0.5;
      circle(waitCtx, x, y, 7 - i * 0.3, "rgb(150 120 100 / " + alpha + ")");
    }
  }
}


/* =========================================================
   8. SCENE 4 - FLIP (click, CSS transition)
   ========================================================= */

let flipCup = document.getElementById("flip-cup");

flipCup.addEventListener("click", function () {
  if (flipped) {
    return;
  }
  flipped = true;
  flipCup.className = "css-cup big flipped";

  setTimeout(function () {
    playSound(clinkSound);
    document.getElementById("flip-text").innerHTML = "Now we let it dry. Keep thinking about your wish...";
  }, 1100);

  setTimeout(function () {
    setupReading();
    goToScene(4);
  }, 4000);
});


/* =========================================================
   9. SCENE 5 - READ (move the mouse to reveal shapes)
   ========================================================= */

// draws the inside of the cup, seen from above
function drawCupFromAbove() {
  readCtx.clearRect(0, 0, readCanvas.width, readCanvas.height);
  circle(readCtx, 300, 300, 290, teal);      // saucer
  circle(readCtx, 300, 300, 250, gold);      // gold rim
  circle(readCtx, 300, 300, 238, cream);     // inside of the cup
  circle(readCtx, 300, 300, 90, "#f1e6d2");  // bottom of the cup
}

// pick 3 different symbols and 3 different spots
// we make lists of the numbers we can still use, and splice() out
// each one we pick, so the same symbol or spot is never picked twice (class 6)
function setupReading() {
  hidden = [];
  foundCount = 0;

  let symbolNumbers = [];
  for (let i = 0; i < symbols.length; i++) {
    symbolNumbers.push(i);
  }
  let spotNumbers = [];
  for (let i = 0; i < spots.length; i++) {
    spotNumbers.push(i);
  }

  for (let i = 0; i < 3; i++) {
    let a = Math.floor(Math.random() * symbolNumbers.length);
    let s = symbolNumbers[a];
    symbolNumbers.splice(a, 1);

    let b = Math.floor(Math.random() * spotNumbers.length);
    let p = spotNumbers[b];
    spotNumbers.splice(b, 1);

    hidden.push({ index: s, x: spots[p][0], y: spots[p][1], found: false });
  }

  drawCupFromAbove();
  document.getElementById("read-text").innerHTML = "Move your mouse slowly around the cup to find the shapes. 0 of 3 found.";
}

readCanvas.addEventListener("mousemove", searchCup);
readCanvas.addEventListener("click", searchCup);   // tapping works on phones

function searchCup(event) {
  if (foundCount === 3) {
    return;
  }
  let pos = getMousePos(readCanvas, event);

  // only draw inside the cup
  let distFromCenter = Math.abs(pos.x - 300) + Math.abs(pos.y - 300);
  if (distFromCenter > 280) {
    return;
  }

  // leave random coffee grounds where the mouse goes (class 11, example 5c)
  for (let i = 0; i < 3; i++) {
    let x = pos.x + Math.random() * 40 - 20;
    let y = pos.y + Math.random() * 40 - 20;
    let size = 1 + Math.random() * 5;
    let brown = 60 + Math.floor(Math.random() * 50);
    circle(readCtx, x, y, size, "rgb(" + brown + " " + (brown - 25) + " 25 / 0.45)");
  }

  // is the mouse close to a hidden symbol?
  let close = false;
  let justFound = false;
  for (let i = 0; i < hidden.length; i++) {
    let h = hidden[i];
    let dist = Math.abs(pos.x - h.x) + Math.abs(pos.y - h.y);

    if (!h.found && dist < 50) {
      h.found = true;
      foundCount++;
      justFound = true;
      drawSymbol(symbols[h.index].name, h.x, h.y);
      document.getElementById("read-text").innerHTML = "You found " + symbols[h.index].name.toLowerCase() + ". " + foundCount + " of 3 found.";
    } else if (!h.found && dist < 130) {
      close = true;
    }
  }

  if (close && !justFound && foundCount < 3) {
    document.getElementById("read-text").innerHTML = "Something is hiding near here... " + foundCount + " of 3 found.";
  }

  if (foundCount === 3) {
    document.getElementById("read-text").innerHTML = "Grandma is reading your cup...";
    setTimeout(showFortune, 2200);
  }
}

// each symbol is drawn with simple shapes from class 10
function drawSymbol(name, x, y) {
  readCtx.fillStyle = coffee;
  readCtx.strokeStyle = coffee;
  readCtx.lineWidth = 6;

  if (name === "A bird") {
    readCtx.beginPath();
    readCtx.arc(x - 18, y, 18, Math.PI, Math.PI * 2);
    readCtx.stroke();
    readCtx.beginPath();
    readCtx.arc(x + 18, y, 18, Math.PI, Math.PI * 2);
    readCtx.stroke();
  } else if (name === "A heart") {
    circle(readCtx, x - 13, y - 8, 15, coffee);
    circle(readCtx, x + 13, y - 8, 15, coffee);
    readCtx.beginPath();
    readCtx.moveTo(x - 27, y - 2);
    readCtx.lineTo(x + 27, y - 2);
    readCtx.lineTo(x, y + 30);
    readCtx.fill();
  } else if (name === "A road") {
    readCtx.beginPath();
    readCtx.moveTo(x - 50, y);
    for (let i = -50; i <= 50; i = i + 5) {
      readCtx.lineTo(x + i, y + Math.sin(i * 0.1) * 12);
    }
    readCtx.stroke();
  } else if (name === "A ring") {
    readCtx.beginPath();
    readCtx.arc(x, y, 22, 0, Math.PI * 2);
    readCtx.stroke();
    circle(readCtx, x, y - 24, 7, coffee);
  } else if (name === "A fish") {
    circle(readCtx, x, y, 18, coffee);
    readCtx.beginPath();
    readCtx.moveTo(x + 14, y);
    readCtx.lineTo(x + 40, y - 16);
    readCtx.lineTo(x + 40, y + 16);
    readCtx.fill();
  } else if (name === "A tree") {
    readCtx.fillRect(x - 4, y, 8, 35);
    circle(readCtx, x, y - 8, 20, coffee);
    circle(readCtx, x - 16, y + 4, 13, coffee);
    circle(readCtx, x + 16, y + 4, 13, coffee);
  } else if (name === "A star") {
    // lines rotated in a loop (class 11, example 4c)
    readCtx.save();
    readCtx.translate(x, y);
    for (let i = 0; i < 5; i++) {
      readCtx.rotate(Math.PI * 2 / 5);
      readCtx.beginPath();
      readCtx.moveTo(0, 0);
      readCtx.lineTo(0, -28);
      readCtx.stroke();
    }
    readCtx.restore();
  }
}


/* =========================================================
   10. SCENE 6 - FORTUNE
   ========================================================= */

let fortuneList = document.getElementById("fortune-list");

function showFortune() {
  goToScene(5);
  fortuneList.innerHTML = "";

  for (let i = 0; i < hidden.length; i++) {
    let symbol = symbols[hidden[i].index];
    let item = document.createElement("li");
    item.innerHTML = "<strong>" + symbol.name + "</strong><br>" + symbol.meaning;
    fortuneList.appendChild(item);

    // each line appears one after the other
    setTimeout(function () {
      item.className = "show";
    }, 600 + i * 1200);
  }
}

// start again from the grinder
document.getElementById("again-btn").addEventListener("click", function () {
  grindAmount = 0;
  crankAngle = 0;
  particles = [];
  grindDone = false;
  heat = 0;
  rises = 0;
  brewDone = false;
  flipped = false;
  flipCup.className = "css-cup big";
  document.getElementById("grind-bar").style.width = "0%";
  document.getElementById("brew-bar").style.width = "0%";
  document.querySelector("#scene-grind .instruction").innerHTML = "Move your mouse back and forth over the grinder (or tap it).";
  document.querySelector("#scene-brew .instruction").innerHTML = "Press and hold on the pot (or tap it quickly) to heat it. Let go and it cools down.";
  document.getElementById("flip-text").innerHTML = "Click the cup to turn it upside down.";
  document.getElementById("credits").className = "hidden";
  goToScene(0);
});

document.getElementById("credits-btn").addEventListener("click", function () {
  let credits = document.getElementById("credits");
  if (credits.className === "hidden") {
    credits.className = "";
  } else {
    credits.className = "hidden";
  }
});


/* =========================================================
   11. ANIMATION LOOP (requestAnimationFrame, class 11)
   Only the canvas of the active scene is redrawn.
   ========================================================= */

function animate(timestamp) {
  if (currentScene === 0) {
    drawGrind();
  } else if (currentScene === 1) {
    drawBrew();
  } else if (currentScene === 2) {
    drawWait(timestamp);
  }
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
