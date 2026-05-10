const canvas =
document.getElementById("game");

const ctx =
canvas.getContext("2d");

canvas.width = innerWidth;
canvas.height = innerHeight;

const scoreEl =
document.getElementById("score");

const coinsEl =
document.getElementById("coins");

const highEl =
document.getElementById("high");

const levelEl =
document.getElementById("level");

const flyText =
document.getElementById("flyText");

const flyBar =
document.getElementById("flyBar");

let gameRunning = false;

let gravity = 0.8;

let gameSpeed = 8;

let score = 0;

let coins = 0;

let level = 1;

let flyTimer = 0;

let flyingMode = false;

let highScore =
localStorage.getItem("eliteHigh")
|| 0;

highEl.innerText =
Math.floor(highScore/10);

const player = {

x:150,
y:300,

width:50,
height:50,

velY:0,

jump:-15,

rotation:0,

grounded:false

};

const ground = {

y:canvas.height-120,

height:120

};

let obstacles = [];

let coinsArray = [];

let powers = [];

let particles = [];

let achievements = [];

const skins = [
"cyan",
"red",
"lime",
"yellow",
"orange",
"purple"
];

let skin = 0;

document
.getElementById("playBtn")
.onclick = ()=>{

document
.getElementById("menu")
.style.display = "none";

gameRunning = true;

animate();

};

function spawnObstacle(){

let gap =
250 + Math.random()*120;

obstacles.push({

x:canvas.width + gap,

y:ground.y - 80,

width:60,

height:80

});

}

setInterval(()=>{

if(gameRunning){

spawnObstacle();

}

},1500);

function spawnCoin(){

coinsArray.push({

x:canvas.width+100,

y:Math.random()*250+100,

size:20

});

}

setInterval(()=>{

if(gameRunning){

spawnCoin();

}

},1800);

function spawnPower(){

powers.push({

x:canvas.width+100,

y:ground.y-180,

size:35

});

}

setInterval(()=>{

if(gameRunning){

spawnPower();

}

},10000);

function drawPlayer(){

ctx.save();

ctx.translate(
player.x+25,
player.y+25
);

ctx.rotate(player.rotation);

ctx.fillStyle = skins[skin];

ctx.shadowColor = skins[skin];

ctx.shadowBlur =
flyingMode ? 50 : 25;

ctx.fillRect(
-25,
-25,
50,
50
);

ctx.restore();

}

function drawGround(){

ctx.fillStyle="#1e293b";

ctx.fillRect(
0,
ground.y,
canvas.width,
ground.height
);

}

function drawObstacles(){

obstacles.forEach(o=>{

ctx.fillStyle="#ff0055";

ctx.shadowColor="#ff0055";

ctx.shadowBlur=20;

ctx.beginPath();

ctx.moveTo(
o.x,
o.y+o.height
);

ctx.lineTo(
o.x+o.width/2,
o.y
);

ctx.lineTo(
o.x+o.width,
o.y+o.height
);

ctx.closePath();

ctx.fill();

});

}

function drawCoins(){

coinsArray.forEach(c=>{

ctx.fillStyle="gold";

ctx.shadowColor="yellow";

ctx.shadowBlur=20;

ctx.beginPath();

ctx.arc(
c.x,
c.y,
c.size/2,
0,
Math.PI*2
);

ctx.fill();

});

}

function drawPowers(){

powers.forEach(p=>{

ctx.fillStyle="white";

ctx.shadowColor="cyan";

ctx.shadowBlur=30;

ctx.fillRect(
p.x-p.size/2,
p.y-p.size/2,
p.size,
p.size
);

});

}

function updatePlayer(){

gravity =
flyingMode ? 0.35 : 0.8;

player.velY += gravity;

player.y += player.velY;

if(
player.y+player.height
>= ground.y
){

player.y =
ground.y-player.height;

player.velY = 0;

player.grounded = true;

player.rotation = 0;

}else{

player.grounded = false;

player.rotation += 0.1;

}

}

function updateObstacles(){

obstacles.forEach(o=>{

o.x -= gameSpeed;

if(

player.x < o.x+o.width &&

player.x+player.width > o.x &&

player.y < o.y+o.height &&

player.y+player.height > o.y

){

createParticles(
player.x,
player.y
);

resetGame();

}

});

obstacles =
obstacles.filter(
o=>o.x+o.width>0
);

}

function updateCoins(){

coinsArray.forEach(c=>{

c.x -= gameSpeed;

if(

player.x < c.x+c.size &&

player.x+player.width > c.x &&

player.y < c.y+c.size &&

player.y+player.height > c.y

){

coins++;

c.collected = true;

if(coins === 10){

showAchievement(
"10 Coins Collected!"
);

}

}

});

coinsArray =
coinsArray.filter(
c=>!c.collected && c.x>0
);

}

function updatePowers(){

powers.forEach(p=>{

p.x -= gameSpeed;

if(

player.x < p.x+p.size &&

player.x+player.width > p.x &&

player.y < p.y+p.size &&

player.y+player.height > p.y

){

flyTimer = 15;

flyingMode = true;

p.collected = true;

showAchievement(
"Flying Power Activated!"
);

}

});

powers =
powers.filter(
p=>!p.collected && p.x>0
);

}

setInterval(()=>{

if(
gameRunning &&
flyTimer > 0
){

flyTimer--;

flyText.innerText =
flyTimer;

flyBar.style.width =
(flyTimer/15)*100 + "%";

if(flyTimer <= 0){

flyingMode = false;

}

}

},1000);

function createParticles(x,y){

for(let i=0;i<30;i++){

particles.push({

x:x,
y:y,

dx:(Math.random()-0.5)*10,

dy:(Math.random()-0.5)*10,

size:5

});

}

}

function drawParticles(){

particles.forEach(p=>{

p.x += p.dx;

p.y += p.dy;

p.size *= 0.96;

ctx.fillStyle="white";

ctx.fillRect(
p.x,
p.y,
p.size,
p.size
);

});

particles =
particles.filter(
p=>p.size>0.5
);

}

function updateScore(){

score++;

scoreEl.innerText =
Math.floor(score/10);

coinsEl.innerText =
coins;

if(score > highScore){

highScore = score;

localStorage.setItem(
"eliteHigh",
highScore
);

highEl.innerText =
Math.floor(highScore/10);

}

if(score % 1500 === 0){

level++;

levelEl.innerText =
level;

gameSpeed += 1;

showAchievement(
"Level " + level
);

}

if(score > 1000){

skin = 1;
}

if(score > 3000){

skin = 2;
}

if(score > 5000){

skin = 3;
}

}

function background(){

for(let i=0;i<100;i++){

ctx.fillStyle=
"rgba(255,255,255,0.05)";

ctx.fillRect(

(i*150 +
performance.now()*0.05)
% canvas.width,

Math.sin(i)*200+300,

4,

4

);

}

}

function animate(){

if(!gameRunning)
return;

requestAnimationFrame(
animate
);

ctx.clearRect(
0,
0,
canvas.width,
canvas.height
);

background();

drawGround();

updatePlayer();

updateObstacles();

updateCoins();

updatePowers();

updateScore();

drawPlayer();

drawObstacles();

drawCoins();

drawPowers();

drawParticles();

}

function jump(){

if(flyingMode){

player.velY = -8;

}else if(player.grounded){

player.velY =
player.jump;

}

}

addEventListener(
"keydown",
e=>{

if(
e.code==="Space" ||
e.code==="ArrowUp"
){

jump();

}

});

addEventListener(
"mousedown",
jump
);

document
.getElementById("mobileBtn")
.addEventListener(
"touchstart",
jump
);

function resetGame(){

gameRunning = false;

setTimeout(()=>{

obstacles=[];

coinsArray=[];

powers=[];

score=0;

coins=0;

level=1;

gameSpeed=8;

flyTimer=0;

flyingMode=false;

player.y=300;

player.velY=0;

gameRunning=true;

animate();

},1200);

}

function showAchievement(text){

const div =
document.createElement("div");

div.className =
"achievement";

div.innerText = text;

document.body.appendChild(div);

setTimeout(()=>{

div.remove();

},2500);
const unlockedSkins = [0];

let currentSkin = 0;

const skinBtn =
document.getElementById("skinBtn");

skinBtn.onclick = ()=>{

currentSkin++;

if(currentSkin >= unlockedSkins.length){
currentSkin = 0;
}

skin = unlockedSkins[currentSkin];

showAchievement(
"Skin Changed"
);

};
let unlockLevel =
Math.floor(score / 100);

if(
unlockLevel < skins.length &&
!unlockedSkins.includes(unlockLevel)
){

unlockedSkins.push(unlockLevel);

showAchievement(
"New Skin Unlocked!"
);

}
function spawnCoin(){

let yPos =
ground.y -
(Math.random()*150 + 80);

coinsArray.push({

x:canvas.width+100,

y:yPos,

size:20

});

}
const gameOverScreen =
document.getElementById("gameOver");

const finalHigh =
document.getElementById("finalHigh");

function resetGame(){

gameRunning = false;

finalHigh.innerText =
Math.floor(highScore/10);

gameOverScreen.style.display =
"flex";

}
document
.getElementById("homeBtn")
.onclick = ()=>{

location.reload();

};
document
.getElementById("nextBtn")
.onclick = ()=>{

obstacles=[];

coinsArray=[];

powers=[];

score=0;

coins=0;

player.y=300;

player.velY=0;

level++;

gameSpeed += 1;

levelEl.innerText = level;

flyTimer = 0;

flyingMode = false;

gameOverScreen.style.display =
"none";

gameRunning = true;

animate();

};

}