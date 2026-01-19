// ==============================
// GLOBALE SKALIERUNG
// ==============================
let RES_SCALE = 1;
const BASE_W = 270;
const BASE_H = 480;

// ==============================
// DATEN
// ==============================
let jahre = [1970, 1990, 2000, 2010, 2020];
let schäden = [220, 252, 286, 361, 385];

// ==============================
// VARIABLEN
// ==============================
let currentIndex = 0;
let yearDuration = 3000;
let lastUpdate = 0;

let dropCount = 0;
let targetCount = 0;
let scaleAnim = 1;
let scaleTarget = 1;
let scaleSpeed = 0.05;

let animationStart = 0;

// Offsets für Text
let leftOffsetX = 0;
let rightTextOffsetX = 0;

// Startzeiten und Dauer für Ease-Out Animation
let leftStartTime = 14500;
let leftDuration = 1000;
let rightStartTime = 14700;
let rightDuration = 1000;

let img1, img2;

// ==============================
// RECHTECK-ANIMATION
// ==============================
let rects = [];
let rectWidth = 7;        // Breite der Rechtecke
let maxHeight = BASE_H;   // maximale Höhe für die Rechtecke
let rectFadeEnd = 14000;  // Rechtecke verschwinden bevor QR kommt

// ==============================
// PRELOAD
// ==============================
function preload() {
  img1 = loadImage('Verlauf_CLP.png');
  img2 = loadImage('QR.png');
}

// ==============================
// SETUP
// ==============================
function setup() {
  pixelDensity(window.devicePixelRatio || 1);
  createCanvas(BASE_W * RES_SCALE, BASE_H * RES_SCALE);

  dropCount = schäden[0];
  targetCount = dropCount;
  lastUpdate = millis();
  animationStart = millis();
}

// ==============================
// EASE FUNCTIONS
// ==============================
function easeOutQuad(t) {
  return t * (2 - t);
}

// ==============================
// DRAW
// ==============================
function draw() {
  background(5, 10, 30);

  push();
  scale(RES_SCALE);

  let elapsed = millis() - animationStart;

  // ------------------------------
  // Rechtecke proportional zu "schäden"
  // ------------------------------
  if (elapsed < rectFadeEnd) {
    // Anzahl und maximale Höhe der Rechtecke
    let minRects = 1;
    let maxRects = 20; 
    let rectCount = floor(map(schäden[currentIndex], 0, Math.max(...schäden), minRects, maxRects));

    let minHeight = 20;
    let maxRectHeight = map(schäden[currentIndex], 0, Math.max(...schäden), minHeight, maxHeight);

    // Neue Rechtecke pro Frame
    for (let i = 0; i < rectCount; i++) {
      let x = random(0, width);
      let y = height;
      rects.push(new RisingRect(x, y, maxRectHeight));
    }
  }

  // Rechtecke bewegen & rendern
  for (let i = rects.length - 1; i >= 0; i--) {
    rects[i].move();
    rects[i].show();
    if (rects[i].dead) rects.splice(i, 1);
  }

  // ------------------------------
  // Zahlen skalieren
  // ------------------------------
  dropCount += (targetCount - dropCount) * 0.05;
  scaleAnim += (scaleTarget - scaleAnim) * scaleSpeed;

  // ------------------------------
  // Verlauf-Bild
  // ------------------------------
  imageMode(CORNER);
  blendMode(MULTIPLY);
  image(img1, 0, 0, BASE_W, BASE_H);
  blendMode(BLEND);

  // ------------------------------
  // Jahreswechsel
  // ------------------------------
  if (millis() - lastUpdate > yearDuration) {
    lastUpdate = millis();
    currentIndex = (currentIndex + 1) % jahre.length;
    targetCount = schäden[currentIndex];
    scaleAnim = 1;
    scaleTarget = 1;
  }

  // ------------------------------
  // Text Offsets mit Ease-Out
  // ------------------------------
  if (elapsed >= leftStartTime) {
    let t = constrain((elapsed - leftStartTime) / leftDuration, 0, 1);
    leftOffsetX = -250 * easeOutQuad(t);
  }
  if (elapsed >= rightStartTime) {
    let t = constrain((elapsed - rightStartTime) / rightDuration, 0, 1);
    rightTextOffsetX = 300 * easeOutQuad(t);
  }

  // ------------------------------
  // Text rendern
  // ------------------------------
  if (elapsed < leftStartTime || leftOffsetX > -250 || rightTextOffsetX < 300) {
    noStroke();
    textFont('sans-serif');
    fill(255, 0);
    rect(5 + leftOffsetX, 5, 200, 60, 5);

    fill(240, 255, 76);
    textSize(70);
    textAlign(LEFT, TOP);
    textStyle(BOLD);
    text(jahre[currentIndex], 15 + leftOffsetX, 30);

    fill(5, 10, 30);
    rect(13 + leftOffsetX, 96, 132, 22);
    rect(13 + leftOffsetX, 114, 68, 22);

    fill(240, 255, 76);
    textSize(14);
    textLeading(18);
    textStyle(NORMAL);
    text("haben Waldbrände\nin Afrika", 20 + leftOffsetX, 100);

    push();
    scale(scaleAnim);
    fill(240, 255, 76);
    textSize(70);
    textAlign(RIGHT, TOP);
    textStyle(BOLD);
    text(targetCount, 255 + rightTextOffsetX, 205);
    pop();

    fill(5, 10, 30);
    rect(118 + rightTextOffsetX, 271, 142, 22);

    fill(240, 255, 76);
    textSize(14);
    textLeading(18);
    textAlign(RIGHT, TOP);
    textStyle(NORMAL);
    text("Hektar Land zerstört.", 255 + rightTextOffsetX, 275);
  }

  // ------------------------------
  // QR-Code
  // ------------------------------
  let qrStartTime = 15000;
  let qrDuration = 5000;

  if (elapsed >= qrStartTime && elapsed <= qrStartTime + qrDuration) {
    let t = (elapsed - qrStartTime) / qrDuration;
    t = constrain(t, 0, 1);
    let easedT = 1 - pow(1 - t, 3);
   let startY = BASE_H + 120;  // QR beginnt unterhalb des Canvas
   let targetY = BASE_H / 2 - 60; // Zielposition in der Mitte
   let y = startY + (targetY - startY) * easedT;


    tint(240, 255, 76, 255);
    image(img2, BASE_W / 2 - 60, y, 120, 120);
    tint(255);

  } else if (elapsed > qrStartTime + qrDuration && elapsed <= 25000) {
    tint(240, 255, 76, 255);
    image(img2, BASE_W / 2 - 60, BASE_H / 2 - 60, 120, 120);
    tint(255);
  }

  // ------------------------------
  // LOOP RESET
  // ------------------------------
  if (elapsed > 25000) {
    animationStart = millis();
    leftOffsetX = 0;
    rightTextOffsetX = 0;
    dropCount = schäden[0];
    targetCount = dropCount;
    currentIndex = 0;
    lastUpdate = millis();
    rects = []; // Rechtecke zurücksetzen
  }

  pop();
}

// ==============================
// RECHTECK-KLASSE
// ==============================
class RisingRect {
  constructor(x, y, maxH) {
    this.x = x;
    this.y = y;
    this.w = rectWidth;
    this.maxH = maxH;
    this.h = random(25, maxH); // Starthöhe zufällig unter maxH
    this.alpha = 200;
    this.dead = false;
  }

  move() {
    // Geschwindigkeit proportional zur maximalen Höhe
    let speed = map(this.maxH, 50, maxHeight, 1.5, 5);
    this.y -= speed;

    // Deckkraft verringern, Höhe leicht reduzieren
    this.alpha *= 0.96;
    this.h *= 0.995;

    if (this.h < 2 || this.y + this.h < 0 || this.alpha < 5) {
      this.dead = true;
    }
  }

  show() {
    fill(135, 40, 200, this.alpha);
    noStroke();
    rect(this.x, this.y, this.w, this.h);
  }
}


