const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let state = "choose";
let team = "";
let chosenPlayer = "";

// Placares
let flamengoScore = 0;
let vascoScore = 0;

// Jogadores
const flamengoPlayers = ["Rossi","Léo Ortiz","Léo Pereira","Vitão","Varela","Emerson Royal","Ayrton Lucas",
"Alex Sandro","Erick Pulgar","Evertton Araújo","De la Cruz","Arrascaeta","Gonzalo Plata","Pedro",
"Bruno Henrique","Everton Cebolinha"];
const vascoPlayers = ["Léo Jardim","Paulo Henrique","Alan Saldivia","Robert Renan","Cuiabano",
"Hugo Moura","Thiago Mendes","Tchê Tchê","Nuno Moreira","Andrés Gómez","David"];

// Bola e goleiro
let ball = { x: 400, y: 420, vx: 0, vy: 0 };
let keeper = { x: 350, y: 70, w: 100, h: 20, dir: 3 };
let mouse = { x: 400, y: 100 };

// ================= IMAGENS =================
const flamengoIcon = new Image();
flamengoIcon.src = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/CRF_logo.svg/128px-CRF_logo.svg.png';
const vascoIcon = new Image();
vascoIcon.src = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/CR_Vasco_da_Gama.svg/128px-CR_Vasco_da_Gama.svg.png';

// =================== DESENHO ===================
function draw() {
    ctx.clearRect(0, 0, 800, 500);
    drawField();

    // Goleiro
    ctx.fillStyle = "blue";
    ctx.fillRect(keeper.x, keeper.y, keeper.w, keeper.h);

    // Jogador
    drawPlayer(ball.x, ball.y);

    // Bola
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 8, 0, Math.PI*2);
    ctx.fillStyle = "white";
    ctx.fill();

    // Mira
    if(state==="aim"){
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 5, 0, Math.PI*2);
        ctx.fillStyle = "yellow";
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = "yellow";
        ctx.stroke();
    }

    // =================== PLACAR COM ICONES ===================
    ctx.drawImage(flamengoIcon, 300, 10, 30, 30);
    ctx.drawImage(vascoIcon, 470, 10, 30, 30);

    ctx.font = "20px Arial";
    ctx.fillStyle = "red";
    ctx.fillText(flamengoScore, 335, 32);

    ctx.fillStyle = "black";
    ctx.fillText(vascoScore, 505, 32);
}

// =================== CAMPO ===================
function drawField(){
    ctx.fillStyle = "#1e7f3f";
    ctx.fillRect(0,0,800,500);

    // Gol
    ctx.fillStyle = "white";
    ctx.fillRect(300,50,200,10);

    // Linha central
    ctx.beginPath();
    ctx.moveTo(400,50); ctx.lineTo(400,500);
    ctx.strokeStyle="white"; ctx.stroke();

    // Área grande
    ctx.strokeRect(150,50,500,400);

    // Meia-lua
    ctx.beginPath();
    ctx.arc(400,450,50,0,Math.PI,true);
    ctx.strokeStyle="white"; ctx.stroke();

    // Centro
    ctx.beginPath();
    ctx.arc(400,250,10,0,Math.PI*2);
    ctx.fillStyle="white"; ctx.fill();
}

// =================== JOGADOR ===================
function drawPlayer(x,y){
    // Cabeça
    ctx.fillStyle="#f1c27d";
    ctx.beginPath();
    ctx.arc(x,y-40,10,0,Math.PI*2);
    ctx.fill();

    // Camisa
    if(team==="flamengo"){
        ctx.fillStyle="red";
        ctx.fillRect(x-10,y-30,20,20);
        ctx.fillStyle="black";
        ctx.fillRect(x-10,y-20,20,10);
    } else {
        ctx.fillStyle="white";
        ctx.fillRect(x-10,y-30,20,20);
        ctx.fillStyle="black";
        ctx.fillRect(x-10,y-30,5,20);
        ctx.fillRect(x+5,y-30,5,20);
    }

    // Pernas
    ctx.strokeStyle="black";
    ctx.beginPath();
    ctx.moveTo(x,y-10); ctx.lineTo(x-10,y+10);
    ctx.moveTo(x,y-10); ctx.lineTo(x+10,y+10);
    ctx.stroke();
}

// =================== UPDATE ===================
function update(){
    if(state==="shoot"||state==="ai"){
        ball.x+=ball.vx; ball.y+=ball.vy;

        if(ball.y<=60){
            // Gol ou defesa
            if(ball.x>keeper.x && ball.x<keeper.x+keeper.w){
                displayMessage("Você perdeu o gol, não eu.", "orange");
            } else {
                if(team==="flamengo"){
                    flamengoScore++;
                    if(flamengoScore===1) displayMessage("Você é minha pessoa preferida!", "red");
                } else {
                    vascoScore++;
                    if(vascoScore===1) displayMessage("Você é minha pessoa preferida!", "black");
                }
            }
            updateScore();
            reset();
        }
    }

    // Goleiro automático
    keeper.x += keeper.dir;
    if(keeper.x<=300||keeper.x+keeper.w>=500) keeper.dir*=-1;
}

// =================== LOOP ===================
function loop(){ update(); draw(); requestAnimationFrame(loop); }
loop();

// =================== CONTROLES ===================
function selectTeam(t){
    team = t;
    displayPlayerSelection();
    state = "aim";
}

function displayPlayerSelection(){
    const playerSelection = document.getElementById("player-selection");
    playerSelection.innerHTML = "";
    const players = team==="flamengo"? flamengoPlayers : vascoPlayers;

    players.forEach(p=>{
        const button = document.createElement("button");
        button.classList.add("player-button");
        button.innerText = p;
        button.onclick = ()=>{
            chosenPlayer=p;
            displayMessage(`Jogador escolhido: ${chosenPlayer}. Agora mire e chute!`, team==="flamengo"?"red":"black");
            playerSelection.innerHTML = "";
        };
        playerSelection.appendChild(button);
    });
}

function updateScore(){
    document.getElementById("score").innerHTML = `<span style="color:red">Flamengo: ${flamengoScore}</span> | <span style="color:black">Vasco: ${vascoScore}</span>`;
}

function displayMessage(msg,color){
    const info = document.getElementById("info");
    info.innerText = msg;
    info.style.color = color;
}

// Mira
canvas.addEventListener("mousemove",(e)=>{
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

// Chute
canvas.addEventListener("click",()=>{
    if(state==="aim"){
        ball.vx = (mouse.x-ball.x)*0.05;
        ball.vy = (mouse.y-ball.y)*0.05;
        state="shoot";
    }
});

// Reset
function reset(){
    ball.x=400; ball.y=420; ball.vx=0; ball.vy=0;
    state="aim";
}