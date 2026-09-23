"use strict";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");
const screenTitle = document.getElementById("screenTitle");
const screenText = document.getElementById("screenText");

const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");
const waveElement = document.getElementById("wave");

let width = 0;
let height = 0;
let deviceScale = 1;

let gameRunning = false;
let animationId = 0;
let lastTime = 0;

let score = 0;
let lives = 3;
let wave = 1;
let spawnTimer = 0;

let player;
let meteors = [];
let bullets = [];
let particles = [];
let stars = [];

const keys = {};

function resizeCanvas() {
  deviceScale = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * deviceScale;
  canvas.height = height * deviceScale;

  ctx.setTransform(
    deviceScale,
    0,
    0,
    deviceScale,
    0,
    0
  );

  createStars();
}

function createStars() {
  const starAmount = Math.max(
    60,
    Math.floor((width * height) / 8500)
  );

  stars = [];

  for (let i = 0; i < starAmount; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.3,
      speed: Math.random() * 25 + 10
    });
  }
}

function resetGame() {
  score = 0;
  lives = 3;
  wave = 1;
  spawnTimer = 0.8;

  meteors = [];
  bullets = [];
  particles = [];

  player = {
    x: width / 2,
    y: height * 0.78,
    radius: 19,
    speed: 420,
    cooldown: 0,
    invincibleTime: 0
  };

  updateHUD();
}

function updateHUD() {
  scoreElement.textContent = score;
  livesElement.textContent = lives;
  waveElement.textContent = wave;
}

function startGame() {
  cancelAnimationFrame(animationId);

  resetGame();

  gameRunning = true;
  startScreen.classList.add("hidden");

  lastTime = performance.now();

  animationId = requestAnimationFrame(gameLoop);
}

function finishGame() {
  gameRunning = false;

  screenTitle.textContent = "MISSÃO ENCERRADA";

  screenText.textContent =
    "Pontuação final: " +
    score +
    ". Você chegou à onda " +
    wave +
    ". Clique abaixo para tentar novamente.";

  startButton.textContent = "JOGAR NOVAMENTE";

  startScreen.classList.remove("hidden");
}

function shoot() {
  if (!gameRunning) {
    return;
  }

  if (player.cooldown > 0) {
    return;
  }

  bullets.push({
    x: player.x,
    y: player.y - 28,
    speed: 750,
    radius: 4
  });

  player.cooldown = 0.16;
}

function createMeteor() {
  const radius = 15 + Math.random() * 18 + Math.min(wave, 8);

  meteors.push({
    x: radius + Math.random() * (width - radius * 2),
    y: -radius - 30,
    radius: radius,
    speedY: 110 + Math.random() * 65 + wave * 16,
    speedX: (Math.random() - 0.5) * 50,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 2
  });
}

function createExplosion(x, y, color, amount) {
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 45 + Math.random() * 220;

    particles.push({
      x: x,
      y: y,
      speedX: Math.cos(angle) * speed,
      speedY: Math.sin(angle) * speed,
      life: 0.35 + Math.random() * 0.45,
      maxLife: 0.8,
      color: color
    });
  }
}

function circlesCollide(objectA, objectB) {
  const distance = Math.hypot(
    objectA.x - objectB.x,
    objectA.y - objectB.y
  );

  return distance < objectA.radius + objectB.radius;
}

function updateStars(deltaTime) {
  for (const star of stars) {
    star.y += star.speed * deltaTime;

    if (star.y > height) {
      star.y = -2;
      star.x = Math.random() * width;
    }
  }
}

function updatePlayer(deltaTime) {
  let directionX = 0;
  let directionY = 0;

  if (keys["a"] || keys["arrowleft"]) {
    directionX -= 1;
  }

  if (keys["d"] || keys["arrowright"]) {
    directionX += 1;
  }

  if (keys["w"] || keys["arrowup"]) {
    directionY -= 1;
  }

  if (keys["s"] || keys["arrowdown"]) {
    directionY += 1;
  }

  const movementLength = Math.hypot(directionX, directionY) || 1;

  player.x +=
    (directionX / movementLength) *
    player.speed *
    deltaTime;

  player.y +=
    (directionY / movementLength) *
    player.speed *
    deltaTime;

  player.x = Math.max(
    25,
    Math.min(width - 25, player.x)
  );

  player.y = Math.max(
    75,
    Math.min(height - 30, player.y)
  );

  player.cooldown -= deltaTime;
  player.invincibleTime -= deltaTime;
}

function updateBullets(deltaTime) {
  for (const bullet of bullets) {
    bullet.y -= bullet.speed * deltaTime;
  }

  bullets = bullets.filter(function (bullet) {
    return bullet.y > -30;
  });
}

function updateMeteors(deltaTime) {
  for (const meteor of meteors) {
    meteor.x += meteor.speedX * deltaTime;
    meteor.y += meteor.speedY * deltaTime;
    meteor.rotation += meteor.rotationSpeed * deltaTime;
  }
}

function checkBulletCollisions() {
  for (let meteorIndex = meteors.length - 1; meteorIndex >= 0; meteorIndex--) {
    const meteor = meteors[meteorIndex];
    let meteorDestroyed = false;

    for (let bulletIndex = bullets.length - 1; bulletIndex >= 0; bulletIndex--) {
      const bullet = bullets[bulletIndex];

      const distance = Math.hypot(
        meteor.x - bullet.x,
        meteor.y - bullet.y
      );

      if (distance < meteor.radius + bullet.radius) {
        meteors.splice(meteorIndex, 1);
        bullets.splice(bulletIndex, 1);

        createExplosion(
          meteor.x,
          meteor.y,
          "#ff9a5a",
          18
        );

        score += Math.round(15 + meteor.radius);

        meteorDestroyed = true;

        break;
      }
    }

    if (meteorDestroyed) {
      continue;
    }
  }
}

function checkPlayerCollisions() {
  for (let meteorIndex = meteors.length - 1; meteorIndex >= 0; meteorIndex--) {
    const meteor = meteors[meteorIndex];

    if (
      player.invincibleTime <= 0 &&
      circlesCollide(player, meteor)
    ) {
      meteors.splice(meteorIndex, 1);

      createExplosion(
        player.x,
        player.y,
        "#ff4d6d",
        30
      );

      lives -= 1;

      player.invincibleTime = 1;

      if (lives <= 0) {
        updateHUD();
        finishGame();
        return;
      }
    }

    if (meteor.y - meteor.radius > height) {
      meteors.splice(meteorIndex, 1);

      lives -= 1;

      if (lives <= 0) {
        updateHUD();
        finishGame();
        return;
      }
    }
  }
}

function updateParticles(deltaTime) {
  for (const particle of particles) {
    particle.x += particle.speedX * deltaTime;
    particle.y += particle.speedY * deltaTime;

    particle.speedX *= 0.94;
    particle.speedY *= 0.94;

    particle.life -= deltaTime;
  }

  particles = particles.filter(function (particle) {
    return particle.life > 0;
  });
}

function updateGame(deltaTime) {
  updateStars(deltaTime);

  if (!gameRunning) {
    return;
  }

  updatePlayer(deltaTime);

  spawnTimer -= deltaTime;

  wave = 1 + Math.floor(score / 400);

  if (spawnTimer <= 0) {
    createMeteor();

    spawnTimer =
      Math.max(0.25, 0.9 - wave * 0.055) *
      (0.7 + Math.random() * 0.55);
  }

  updateBullets(deltaTime);
  updateMeteors(deltaTime);
  checkBulletCollisions();
  checkPlayerCollisions();
  updateParticles(deltaTime);
  updateHUD();
}

function drawBackground() {
  ctx.clearRect(0, 0, width, height);

  for (const star of stars) {
    ctx.fillStyle = "rgba(210, 235, 255, 0.72)";
    ctx.fillRect(
      star.x,
      star.y,
      star.radius,
      star.radius
    );
  }
}

function drawBullet(bullet) {
  ctx.save();

  ctx.shadowBlur = 15;
  ctx.shadowColor = "#58efff";

  ctx.fillStyle = "#e4ffff";

  ctx.fillRect(
    bullet.x - 2,
    bullet.y,
    4,
    16
  );

  ctx.restore();
}

function drawMeteor(meteor) {
  ctx.save();

  ctx.translate(meteor.x, meteor.y);
  ctx.rotate(meteor.rotation);

  const gradient = ctx.createRadialGradient(
    -meteor.radius * 0.35,
    -meteor.radius * 0.4,
    1,
    0,
    0,
    meteor.radius
  );

  gradient.addColorStop(0, "#ffd072");
  gradient.addColorStop(0.48, "#c75a3b");
  gradient.addColorStop(1, "#512333");

  ctx.fillStyle = gradient;
  ctx.shadowBlur = 10;
  ctx.shadowColor = "#ef7049";

  ctx.beginPath();

  for (let point = 0; point < 10; point++) {
    const angle = (point * Math.PI * 2) / 10;

    const size =
      meteor.radius *
      (0.82 + (point % 3) * 0.08);

    const x = Math.cos(angle) * size;
    const y = Math.sin(angle) * size;

    if (point === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPlayer() {
  if (
    player.invincibleTime > 0 &&
    Math.floor(player.invincibleTime * 15) % 2 === 0
  ) {
    return;
  }

  ctx.save();

  ctx.translate(player.x, player.y);

  ctx.shadowBlur = 20;
  ctx.shadowColor = "#45edff";

  ctx.fillStyle = "#7af5ff";

  ctx.beginPath();
  ctx.moveTo(0, -27);
  ctx.lineTo(19, 20);
  ctx.lineTo(0, 13);
  ctx.lineTo(-19, 20);
  ctx.closePath();

  ctx.fill();

  ctx.shadowBlur = 0;

  ctx.fillStyle = "#14285f";

  ctx.beginPath();
  ctx.ellipse(0, -3, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e0ffff";
  ctx.fillRect(-2, 14, 4, 17);

  ctx.restore();
}

function drawParticles() {
  for (const particle of particles) {
    ctx.save();

    ctx.globalAlpha = Math.max(
      0,
      particle.life / particle.maxLife
    );

    ctx.fillStyle = particle.color;

    ctx.fillRect(
      particle.x,
      particle.y,
      3,
      3
    );

    ctx.restore();
  }
}

function drawGame() {
  drawBackground();

  for (const bullet of bullets) {
    drawBullet(bullet);
  }

  for (const meteor of meteors) {
    drawMeteor(meteor);
  }

  drawParticles();

  if (player) {
    drawPlayer();
  }
}

function gameLoop(currentTime) {
  const deltaTime = Math.min(
    0.033,
    (currentTime - lastTime) / 1000
  );

  lastTime = currentTime;

  updateGame(deltaTime);
  drawGame();

  if (gameRunning) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

window.addEventListener("resize", function () {
  resizeCanvas();
});

window.addEventListener("keydown", function (event) {
  const key = event.key.toLowerCase();

  keys[key] = true;

  const blockedKeys = [
    " ",
    "arrowup",
    "arrowdown",
    "arrowleft",
    "arrowright"
  ];

  if (blockedKeys.includes(key)) {
    event.preventDefault();
  }

  if (key === " ") {
    shoot();
  }
});

window.addEventListener("keyup", function (event) {
  const key = event.key.toLowerCase();

  keys[key] = false;
});

canvas.addEventListener("pointerdown", function () {
  shoot();
});

startButton.addEventListener("click", function () {
  startGame();
});

resizeCanvas();
resetGame();
drawGame();