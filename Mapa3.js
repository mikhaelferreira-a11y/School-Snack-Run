let cenario5;
let cenario6;
let cenario7;

let larguraCenario5 = 0;

let quantidadeCenarios5 = 1;
let quantidadeCenarios6 = 8;
let quantidadeCenarios7 = 1;

const CHAO_MAPA3 = 0.90;

function carregarMapa3() {
    cenario5 = loadImage("assets/cenario5.png");
    cenario6 = loadImage("assets/cenario6.png");
    cenario7 = loadImage("assets/cenario7.png");
}

function prepararMapa3() {
    if (!cenario5 || cenario5.width === 0) return;
    if (!cenario6 || cenario6.width === 0) return;
    if (!cenario7 || cenario7.width === 0) return;

    let escala = height / cenario5.height;

    larguraCenario5 = cenario5.width * escala;

    larguraMapa = larguraCenario5 *
        (quantidadeCenarios5 + quantidadeCenarios6 + quantidadeCenarios7);
}

function iniciarMapa3() {
    prepararMapa3();

    jogador.x = 100;
    jogador.direcao = "direita";
    jogador.andando = false;
    jogador.quadro = 0;
}

function desenharMapa3(cameraX) {
    if (larguraMapa === 0) return;

    for (let i = 0; i < quantidadeCenarios5; i++) {
        image(
            cenario5,
            (larguraCenario5 * i) - cameraX,
            0,
            larguraCenario5,
            height
        );
    }

    for (let i = 0; i < quantidadeCenarios6; i++) {
        image(
            cenario6,
            (larguraCenario5 * (quantidadeCenarios5 + i)) - cameraX,
            0,
            larguraCenario5,
            height
        );
    }

    for (let i = 0; i < quantidadeCenarios7; i++) {
        image(
            cenario7,
            (larguraCenario5 * (quantidadeCenarios5 + quantidadeCenarios6 + i)) - cameraX,
            0,
            larguraCenario5,
            height
        );
    }
}