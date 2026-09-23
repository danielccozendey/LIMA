const tela = document.getElementById("tela");
const ctx = tela.getContext("2d");

const pontuacaoTexto = document.getElementById("pontuacao");
const recordeTexto = document.getElementById("recorde");
const mensagem = document.getElementById("mensagem");

const botaoIniciar = document.getElementById("botao-iniciar");
const botaoPausar = document.getElementById("botao-pausar");
const botaoReiniciar = document.getElementById("botao-reiniciar");

const tamanho = 20;
const quantidade = tela.width / tamanho;
const velocidade = 130;

let cobra;
let comida;
let direcao;
let proximaDirecao;
let pontos;
let recorde = Number(localStorage.getItem("recordeSnake")) || 0;
let jogoRodando = false;
let jogoPausado = false;
let intervalo;

recordeTexto.textContent = recorde;

function iniciarJogo() {
    cobra = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direcao = {
        x: 1,
        y: 0
    };

    proximaDirecao = {
        x: 1,
        y: 0
    };

    pontos = 0;
    jogoRodando = true;
    jogoPausado = false;

    pontuacaoTexto.textContent = pontos;
    botaoPausar.textContent = "Pausar";
    mensagem.style.display = "none";

    criarComida();
    desenhar();

    clearInterval(intervalo);
    intervalo = setInterval(atualizar, velocidade);
}

function criarComida() {
    comida = {
        x: Math.floor(Math.random() * quantidade),
        y: Math.floor(Math.random() * quantidade)
    };

    const comidaNaCobra = cobra.some(function(parte) {
        return parte.x === comida.x && parte.y === comida.y;
    });

    if (comidaNaCobra) {
        criarComida();
    }
}

function atualizar() {
    if (!jogoRodando || jogoPausado) {
        return;
    }

    direcao = proximaDirecao;

    const novaCabeca = {
        x: cobra[0].x + direcao.x,
        y: cobra[0].y + direcao.y
    };

    const bateuNaParede =
        novaCabeca.x < 0 ||
        novaCabeca.x >= quantidade ||
        novaCabeca.y < 0 ||
        novaCabeca.y >= quantidade;

    const comeuComida =
        novaCabeca.x === comida.x &&
        novaCabeca.y === comida.y;

    const corpoParaVerificar = comeuComida
        ? cobra
        : cobra.slice(0, -1);

    const bateuNoCorpo = corpoParaVerificar.some(function(parte) {
        return parte.x === novaCabeca.x &&
               parte.y === novaCabeca.y;
    });

    if (bateuNaParede || bateuNoCorpo) {
        terminarJogo();
        return;
    }

    cobra.unshift(novaCabeca);

    if (comeuComida) {
        pontos += 10;
        pontuacaoTexto.textContent = pontos;

        if (pontos > recorde) {
            recorde = pontos;
            recordeTexto.textContent = recorde;
            localStorage.setItem("recordeSnake", recorde);
        }

        criarComida();
    } else {
        cobra.pop();
    }

    desenhar();
}

function desenhar() {
    desenharFundo();
    desenharComida();
    desenharCobra();
}

function desenharFundo() {
    ctx.fillStyle = "#172a46";
    ctx.fillRect(0, 0, tela.width, tela.height);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 1;

    for (let i = 0; i <= tela.width; i += tamanho) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, tela.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(tela.width, i);
        ctx.stroke();
    }
}

function desenharCobra() {
    cobra.forEach(function(parte, indice) {
        ctx.fillStyle = indice === 0
            ? "#76ff03"
            : "#00c853";

        ctx.fillRect(
            parte.x * tamanho + 2,
            parte.y * tamanho + 2,
            tamanho - 4,
            tamanho - 4
        );
    });
}

function desenharComida() {
    const centroX = comida.x * tamanho + tamanho / 2;
    const centroY = comida.y * tamanho + tamanho / 2;

    ctx.fillStyle = "#ff1744";
    ctx.beginPath();
    ctx.arc(centroX, centroY, 7, 0, Math.PI * 2);
    ctx.fill();
}

function terminarJogo() {
    jogoRodando = false;
    clearInterval(intervalo);

    mensagem.innerHTML = `
        <h2>Fim de jogo!</h2>
        <p>Sua pontuação foi ${pontos} pontos.</p>
        <button id="botao-jogar-novamente">
            Jogar novamente
        </button>
    `;

    mensagem.style.display = "flex";

    document
        .getElementById("botao-jogar-novamente")
        .addEventListener("click", iniciarJogo);
}

function pausarJogo() {
    if (!jogoRodando) {
        return;
    }

    jogoPausado = !jogoPausado;
    botaoPausar.textContent = jogoPausado
        ? "Continuar"
        : "Pausar";
}

function mudarDirecao(x, y) {
    const direcaoValida =
        direcao.x + x !== 0 ||
        direcao.y + y !== 0;

    if (direcaoValida) {
        proximaDirecao = { x, y };
    }
}

document.addEventListener("keydown", function(evento) {
    const tecla = evento.key.toLowerCase();

    const direcoes = {
        arrowup: [0, -1],
        w: [0, -1],
        arrowdown: [0, 1],
        s: [0, 1],
        arrowleft: [-1, 0],
        a: [-1, 0],
        arrowright: [1, 0],
        d: [1, 0]
    };

    if (direcoes[tecla]) {
        evento.preventDefault();

        const [x, y] = direcoes[tecla];
        mudarDirecao(x, y);
    }

    if (tecla === "p") {
        pausarJogo();
    }
});

document.querySelectorAll("[data-direcao]").forEach(function(botao) {
    botao.addEventListener("click", function() {
        const direcaoClicada = botao.dataset.direcao;

        const direcoes = {
            cima: [0, -1],
            baixo: [0, 1],
            esquerda: [-1, 0],
            direita: [1, 0]
        };

        const [x, y] = direcoes[direcaoClicada];
        mudarDirecao(x, y);
    });
});

botaoIniciar.addEventListener("click", iniciarJogo);
botaoPausar.addEventListener("click", pausarJogo);
botaoReiniciar.addEventListener("click", iniciarJogo);

desenharFundo();