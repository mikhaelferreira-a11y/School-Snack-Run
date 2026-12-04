let imagemMapa2;
let larguraPainelMapa2 = 0;
let larguraMapa2 = 0;

let quantidadePaineisMapa2 = 5;

const CHAO_MAPA2 = 0.90;

const OBSTACULOS_MAPA2 = [];

function carregarMapa2() {
    imagemMapa2 = loadImage(
        "assets/cenario3.png",
        null,
        function () {
            console.error("Não foi possível carregar assets/cenario3.png");
        }
    );
}

function mapa2Pronto() {
    return imagemMapa2 && imagemMapa2.width > 0;
}

function prepararMapa2() {
    if (!mapa2Pronto()) return;

    larguraPainelMapa2 = imagemMapa2.width * (height / imagemMapa2.height);
    larguraMapa2 = larguraPainelMapa2 * quantidadePaineisMapa2;
    larguraMapa = larguraMapa2;
}

function xMapa2(px) {
    return px * larguraPainelMapa2 / imagemMapa2.width;
}

function iniciarMapa2() {
    prepararMapa2();

    jogador.x = 100;
    jogador.direcao = "direita";
    jogador.andando = false;
    jogador.quadro = 0;
}

function desenharMapa2(cameraX) {
    if (larguraMapa2 === 0) {
        push();
        fill(255);
        textAlign(CENTER, CENTER);
        textSize(24);
        text("Erro: assets/cenario3.png não carregou", width / 2, height / 2);
        pop();
        return;
    }

    for (let i = 0; i < quantidadePaineisMapa2; i++) {
        image(
            imagemMapa2,
            (larguraPainelMapa2 * i) - cameraX,
            0,
            larguraPainelMapa2,
            height
        );
    }
}

function resolverColisoesMapa2(j, xAnterior) {
    if (larguraMapa2 === 0) return j.x;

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