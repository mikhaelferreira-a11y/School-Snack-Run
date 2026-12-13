let cenario1;
let cenario2;

let larguraCenario1 = 0;
let larguraMapa = 0;

let quantidadeCenarios1 = 10;
let quantidadeCenarios2 = 1;

const QUANTIDADE_INIMIGOS_MAPA1 = 6;

function carregarMapa1() {
    cenario1 = loadImage("assets/cenario1.png");
    cenario2 = loadImage("assets/cenario2.png");
}

function prepararMapa1() {
    if (!cenario1 || cenario1.width === 0) return;
    if (!cenario2 || cenario2.width === 0) return;

    let escala = height / cenario1.height;

    larguraCenario1 = cenario1.width * escala;

    larguraMapa = larguraCenario1 * (quantidadeCenarios1 + quantidadeCenarios2);
}

function iniciarMapa1() {
    prepararMapa1();

    jogador.x = 100;
    jogador.direcao = "direita";
    jogador.andando = false;
    jogador.quadro = 0;
}

function limitesInimigosMapa1() {
    return {
        inicio: 900,
        fim: larguraCenario1 * quantidadeCenarios1
    };
}

function desenharMapa1(cameraX) {
    if (larguraMapa === 0) return;

    for (let i = 0; i < quantidadeCenarios1; i++) {
        image(
            cenario1,
            (larguraCenario1 * i) - cameraX,
            0,
            larguraCenario1,
            height
        );
    }

    for (let i = 0; i < quantidadeCenarios2; i++) {
        image(
            cenario2,
            (larguraCenario1 * (quantidadeCenarios1 + i)) - cameraX,
            0,
            larguraCenario1,
            height
        );
    }
}
