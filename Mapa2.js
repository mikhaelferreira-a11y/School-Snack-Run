let cenario3;
let cenario4;

let larguraCenario3 = 0;

let quantidadeCenarios3 = 10;
let quantidadeCenarios4 = 1;

const CHAO_MAPA2 = 0.90;

const OBSTACULOS_MAPA2 = [];

const QUANTIDADE_INIMIGOS_MAPA2 = 6;

function carregarMapa2() {
    cenario3 = loadImage("assets/cenario3.png");
    cenario4 = loadImage("assets/cenario4.png");
}

function prepararMapa2() {
    if (!cenario3 || cenario3.width === 0) return;
    if (!cenario4 || cenario4.width === 0) return;

    let escala = height / cenario3.height;

    larguraCenario3 = cenario3.width * escala;

    larguraMapa = larguraCenario3 * (quantidadeCenarios3 + quantidadeCenarios4);
}

function iniciarMapa2() {
    prepararMapa2();

    jogador.x = 100;
    jogador.direcao = "direita";
    jogador.andando = false;
    jogador.quadro = 0;
}

function xMapa2(px) {
    return px * larguraCenario3 / cenario3.width;
}

function limitesInimigosMapa2() {
    return {
        inicio: 900,
        fim: larguraCenario3 * quantidadeCenarios3
    };
}

function areaLivreMapa2(x1, x2) {
    if (larguraCenario3 === 0) return true;

    for (let obstaculo of OBSTACULOS_MAPA2) {
        let o1 = xMapa2(obstaculo.x1);
        let o2 = xMapa2(obstaculo.x2);

        if (x2 > o1 && x1 < o2) return false;
    }

    return true;
}

function desenharMapa2(cameraX) {
    if (larguraMapa === 0) return;

    for (let i = 0; i < quantidadeCenarios3; i++) {
        image(
            cenario3,
            (larguraCenario3 * i) - cameraX,
            0,
            larguraCenario3,
            height
        );
    }

    for (let i = 0; i < quantidadeCenarios4; i++) {
        image(
            cenario4,
            (larguraCenario3 * (quantidadeCenarios3 + i)) - cameraX,
            0,
            larguraCenario3,
            height
        );
    }
}

function resolverColisoesMapa2(j, xAnterior) {
    if (larguraMapa === 0) return j.x;

    let x = j.x;
    let alturaDoChao = -j.pulo.deslocamentoY;
    let offset = j.hitbox.offsetX;
    let larguraHitbox = j.hitbox.largura;

    for (let obstaculo of OBSTACULOS_MAPA2) {
        if (alturaDoChao >= obstaculo.altura * height) continue;

        let o1 = xMapa2(obstaculo.x1);
        let o2 = xMapa2(obstaculo.x2);

        let esquerda = x + offset;
        let direita = esquerda + larguraHitbox;

        if (direita > o1 && esquerda < o2) {
            let vinhaDaEsquerda = xAnterior + offset + larguraHitbox / 2 < (o1 + o2) / 2;

            if (vinhaDaEsquerda) {
                x = o1 - offset - larguraHitbox;
            } else {
                x = o2 - offset;
            }
        }
    }

    return x;
}

function resolverColisoesInimigoMapa2(e, xAnterior) {
    if (larguraMapa === 0) return e.x;

    let x = e.x;
    let offset = e.hitbox.offsetX;
    let larguraHitbox = e.hitbox.largura;

    for (let obstaculo of OBSTACULOS_MAPA2) {
        let o1 = xMapa2(obstaculo.x1);
        let o2 = xMapa2(obstaculo.x2);

        let esquerda = x + offset;
        let direita = esquerda + larguraHitbox;

        if (direita > o1 && esquerda < o2) {
            let vinhaDaEsquerda = xAnterior + offset + larguraHitbox / 2 < (o1 + o2) / 2;

            if (vinhaDaEsquerda) {
                x = o1 - offset - larguraHitbox;
            } else {
                x = o2 - offset;
            }
        }
    }

    return x;
}
