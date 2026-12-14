let jogador;

let andandoDireita;
let andandoEsquerda;
let puloSprite;
let imagemMoeda;
let arremessandoSprite;

let cameraX = 0;

let coletaveis = [];
let dinheiro = 0;
let coletaveisCriados = false;
let lixeiraDropou = false;

let vida = 1000;
let vidaMaxima = 1000;

let hud;
let powerUps;
let sistemaSFXBGM = null;

let estadoJogo = "menu";
let tela;
let imagemTelaInicial;

let bossSprite;
let bossAndandoDireita;
let bossAndandoEsquerda;
let bossCriado = false;
let bossDerrotado = false;

let inimigoSprite;
let inimigos = [];
let inimigosDoMapa = 0;
let inimigoAndandoDireita;
let inimigoAndandoEsquerda;

let mapaAtual = 1;
let transicao = { ativa: false, alpha: 0, destino: 1, fase: "escurecendo" };
let eSegurado = false;

const ZONA_PORTAO = { inicio: 0.706, fim: 0.933 };
const ZONA_PORTAO_MAPA2 = { inicio: 0.706, fim: 0.933 };

const LIXEIRA = { paineis: [0], x1: 0.157, x2: 0.197, y1: 0.743, y2: 0.908 };

let morto = false;
let ultimoDano = -10000;

const danoContato = 10;
const tempoInvencibilidade = 1200;
const danoProjetil = 25;

function setup() {
    createCanvas(windowWidth, windowHeight);

    dinheiro = 0;
    vida = 1000;

    andandoDireita = loadImage("assets/andandoDireita.png");
    andandoEsquerda = loadImage("assets/andandoEsquerda.png");
    puloSprite = loadImage("assets/pulo.png");
    imagemMoeda = loadImage("assets/moeda.png");
    arremessandoSprite = loadImage("assets/arremessando.png");
    inimigoSprite = loadImage("assets/inimigo.png");
    inimigoAndandoDireita = loadImage("assets/inimigoDireita.png");
    inimigoAndandoEsquerda = loadImage("assets/inimigoEsquerda.png");
    bossSprite = loadImage("assets/boss.png");
    bossAndandoDireita = loadImage("assets/bossDireita.png");
    bossAndandoEsquerda = loadImage("assets/bossEsquerda.png");
    imagemTelaInicial = loadImage("assets/telaInicial.png");
    imagemSalgado = loadImage("assets/Salgado.png");

    carregarMapa1();
    carregarMapa2();
    carregarMapa3();

    jogador = new Protagonista();
    hud = new HUD();
    tela = new TelaInicial();

    powerUps = new PowerUps();
    powerUps.carregarImagens();

    try {
        sistemaSFXBGM = new SistemaSFXBGM();
    } catch (erro) {
        sistemaSFXBGM = null;
    }
}

function obterChao() {
    if (mapaAtual === 2) return height * CHAO_MAPA2;
    if (mapaAtual === 3) return height * CHAO_MAPA3;
    return height * 0.87;
}

function resolverColisoesMapa(j, xAnterior) {
    if (mapaAtual === 2) return resolverColisoesMapa2(j, xAnterior);
    return j.x;
}

function resolverColisoesInimigo(e, xAnterior) {
    if (mapaAtual === 2) return resolverColisoesInimigoMapa2(e, xAnterior);
    return e.x;
}

function larguraPainelAtual() {
    if (mapaAtual === 2) return larguraCenario3;
    if (mapaAtual === 3) return larguraCenario5;
    return larguraCenario1;
}

function areaLivre(x1, x2) {
    if (mapaAtual === 2) return areaLivreMapa2(x1, x2);
    return true;
}

function trocarMapa(destino) {
    if (transicao.ativa) return;

    transicao = { ativa: true, alpha: 0, destino: destino, fase: "escurecendo" };
}

function carregarEstadoMapa(destino) {
    jogador.arremesso.reiniciar();
    jogador.pulo.deslocamentoY = 0;
    jogador.pulo.velocidadeY = 0;
    jogador.pulo.pulando = false;

    coletaveis = [];
    inimigos = [];
    cameraX = 0;
    powerUps.resetarMapa();

    inimigosDoMapa = 0;
    mapaAtual = destino;
    larguraMapa = 0;
    coletaveisCriados = false;
    bossCriado = false;
    bossDerrotado = false;

    if (destino === 1) {
        lixeiraDropou = false;
        iniciarMapa1();
    } else if (destino === 2) {
        iniciarMapa2();
    } else if (destino === 3) {
        iniciarMapa3();
    }
}

function atualizarTransicao() {
    if (!transicao.ativa) return;

    if (transicao.fase === "escurecendo") {
        transicao.alpha += 12;

        if (transicao.alpha >= 255) {
            transicao.alpha = 255;
            carregarEstadoMapa(transicao.destino);
            transicao.fase = "clareando";
        }
    } else {
        transicao.alpha -= 12;

        if (transicao.alpha <= 0) {
            transicao.alpha = 0;
            transicao.ativa = false;
        }
    }
}

function desenharTransicao() {
    if (!transicao.ativa) return;

    push();
    noStroke();
    fill(0, transicao.alpha);
    rect(0, 0, width, height);
    pop();
}

function jogadorNoPortao() {
    if (mapaAtual !== 1 && mapaAtual !== 2) return false;
    if (jogador.pulo.pulando || jogador.arremessando) return false;

    let largura;
    let quantidade;
    let zona;

    if (mapaAtual === 1) {
        largura = larguraCenario1;
        quantidade = quantidadeCenarios1;
        zona = ZONA_PORTAO;
    } else {
        largura = larguraCenario3;
        quantidade = quantidadeCenarios3;
        zona = ZONA_PORTAO_MAPA2;
    }

    if (largura <= 0) return false;

    let base = largura * quantidade;
    let centro = jogador.x + jogador.hitbox.offsetX + jogador.hitbox.largura / 2;

    return (
        centro >= base + largura * zona.inicio &&
        centro <= base + largura * zona.fim
    );
}

function desenharAvisoPortao() {
    let texto = mapaAtual === 1 ? "[E] Sair da Escola" : "[E] Avançar";
    let cx = jogador.x + jogador.largura / 2;
    let cy = obterChao() - jogador.altura - 14 + sin(millis() / 250) * 3;

    push();
    textSize(20);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);

    let w = textWidth(texto) + 28;
    let h = 38;

    noStroke();
    fill(0, 0, 0, 120);
    rect(cx - w / 2 + 3, cy - h / 2 + 3, w, h, 10);

    fill(24, 59, 99, 235);
    stroke(244, 197, 66);
    strokeWeight(2);
    rect(cx - w / 2, cy - h / 2, w, h, 10);

    noStroke();
    fill(255);
    text(texto, cx, cy);
    pop();
}

function criarColetaveis() {
    if (coletaveisCriados || larguraMapa === 0) return;
    if (mapaAtual === 3) return;

    let quantidade = mapaAtual === 2 ? quantidadeCenarios3 : quantidadeCenarios1;
    let largura = larguraPainelAtual();
    let ajusteChao = mapaAtual === 2 ? (CHAO_MAPA2 - 0.87) : 0;

    for (let i = 0; i < quantidade; i++) {

        let xPrimeira = i + 0.90;
        let xSegunda = i + 0.30;

        if (i === 0) {
            xSegunda = max(
                xSegunda,
                (jogador.x + jogador.hitbox.offsetX +
                jogador.hitbox.largura + height * 0.14) / largura
            );
        }

        coletaveis.push(new Coletavel(xPrimeira, 0.5 - 0.156 + ajusteChao));  
        coletaveis.push(new Coletavel(xSegunda, 0.87 - 0.344 + ajusteChao)); 
    }

    coletaveisCriados = true;
}

function areaLixeira(painel) {
    return {
        x: larguraCenario1 * (painel + LIXEIRA.x1),
        y: height * LIXEIRA.y1,
        w: larguraCenario1 * (LIXEIRA.x2 - LIXEIRA.x1),
        h: height * (LIXEIRA.y2 - LIXEIRA.y1)
    };
}

function verificarLixeira() {
    if (mapaAtual !== 1 || larguraCenario1 <= 0) return;

    let bolas = jogador.arremesso.bolinhas;

    for (let i = bolas.length - 1; i >= 0; i--) {
        let bola = bolas[i];
        if (bola.vy <= 0) continue;

        for (let painel of LIXEIRA.paineis) {
            let a = areaLixeira(painel);

            let dentro = bola.x > a.x && bola.x < a.x + a.w &&
                         bola.y > a.y && bola.y < a.y + a.h;

            if (dentro) {
                bolas.splice(i, 1);

                if (!lixeiraDropou) {
                    lixeiraDropou = true;
                    droparMoeda(painel);
                }
                break;
            }
        }
    }
}

function droparMoeda(painel) {
    let tamanhoRel = (height * 0.14) / larguraCenario1;
    let xCentro = painel + (LIXEIRA.x1 + LIXEIRA.x2) / 2;

    coletaveis.push(new Coletavel(xCentro - tamanhoRel / 2, LIXEIRA.y1 - 0.16));
}

function posicaoLivreInimigo(inicio, espaco, amplitude) {
    let folga = max(0, espaco - LARGURA_INIMIGO - amplitude);
    let candidatos = [folga / 2];

    for (let d = 0; d <= folga; d += 20) {
        candidatos.push(d);
    }

    for (let d of candidatos) {
        let x = inicio + d;
        let esquerda = x + HITBOX_INIMIGO.offsetX;

        if (areaLivre(esquerda, esquerda + HITBOX_INIMIGO.largura + amplitude)) {
            return x;
        }
    }

    return null;
}

function criarInimigos() {
    if (mapaAtual === 3) return;
    if (inimigosDoMapa === mapaAtual || larguraMapa <= 0) return;

    let limites;
    let quantidade;

    if (mapaAtual === 2) {
        limites = limitesInimigosMapa2();
        quantidade = QUANTIDADE_INIMIGOS_MAPA2;
    } else {
        limites = limitesInimigosMapa1();
        quantidade = QUANTIDADE_INIMIGOS_MAPA1;
    }

    let espaco = (limites.fim - limites.inicio) / quantidade;
    let amplitudePadrao = constrain(espaco - LARGURA_INIMIGO - 20, 0, 200);

    inimigos = [];

    for (let i = 0; i < quantidade; i++) {
        let inicioFaixa = limites.inicio + espaco * i;

        for (let amplitude of [amplitudePadrao, 0]) {
            let x = posicaoLivreInimigo(inicioFaixa, espaco, amplitude);

            if (x !== null) {
                inimigos.push(new Inimigo(x, 0, amplitude));
                break;
            }
        }
    }

    if (inimigos.length > 0) inimigos[inimigos.length - 1].ultimoDoMapa = true;

    inimigosDoMapa = mapaAtual;
}

function criarBoss() {
    if (mapaAtual !== 3 || bossCriado || larguraMapa <= 0) return;

    let x = larguraMapa - larguraCenario5 * BOSS_CONFIG.posicaoRel - BOSS_CONFIG.largura / 2;

    inimigos = [];
    inimigos.push(new BossFinal(x, 0, BOSS_CONFIG.amplitude));

    bossCriado = true;
}

function iniciarJogo() {
    estadoJogo = "jogando";
    powerUps.resetarTudo();
    ultimoDano = -10000;
    cursor(ARROW);
}

function sairJogo() {
    estadoJogo = "saiu";
    window.close();
}

function separarInimigos() {
    let minimo = HITBOX_INIMIGO.largura;
    let limiteX = max(0, larguraMapa - LARGURA_INIMIGO);

    for (let i = 0; i < inimigos.length; i++) {
        for (let j = i + 1; j < inimigos.length; j++) {
            let a = inimigos[i];
            let b = inimigos[j];

            if (!a.perseguindo && !b.perseguindo) continue;

            let distancia = b.x - a.x;
            let sobra = minimo - abs(distancia);

            if (sobra <= 0) continue;

            let direcao = distancia >= 0 ? 1 : -1;

            a.x = constrain(a.x - direcao * sobra / 2, 0, limiteX);
            b.x = constrain(b.x + direcao * sobra / 2, 0, limiteX);
        }
    }
}

function hitboxJogador() {
    let chao = obterChao();

    return {
        x: jogador.x + jogador.hitbox.offsetX,
        y: chao - jogador.altura + jogador.pulo.deslocamentoY + jogador.hitbox.offsetY,
        w: jogador.hitbox.largura,
        h: jogador.hitbox.altura
    };
}

function colide(a, b) {
    return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}

function verificarProjeteis() {
    let bolas = jogador.arremesso.bolinhas;
    let raio = ARREMESSO.tamanho / 2;

    for (let i = bolas.length - 1; i >= 0; i--) {
        let bola = bolas[i];

        let areaBola = {
            x: bola.x - raio,
            y: bola.y - raio,
            w: ARREMESSO.tamanho,
            h: ARREMESSO.tamanho
        };

        for (let j = inimigos.length - 1; j >= 0; j--) {
            if (colide(areaBola, inimigos[j].obterHitbox())) {
                bolas.splice(i, 1);
                inimigos[j].receberDano(danoProjetil);

                if (inimigos[j].morreu()) {
                    let derrotado = inimigos[j];
                    if (derrotado instanceof BossFinal) bossDerrotado = true;
                    inimigos.splice(j, 1);
                    powerUps.aoDerrotarInimigo(derrotado, inimigos.length);
                }

                break;
            }
        }
    }
}

function verificarContato() {
    if (morto) return;
    if (millis() - ultimoDano < tempoInvencibilidade) return;

    let caixaJogador = hitboxJogador();

    for (let inimigo of inimigos) {
        if (colide(caixaJogador, inimigo.obterHitbox())) {
            vida = max(0, vida - inimigo.danoContato);
            ultimoDano = millis();

            if (vida <= 0) {
                morto = true;
            }

            return;
        }
    }
}

function reiniciar() {
    vida = vidaMaxima;
    morto = false;
    ultimoDano = millis();
    powerUps.aoReiniciar();

    if (mapaAtual !== 1) {
        jogador.arremesso.reiniciar();
        trocarMapa(1);
        return;
    }

    jogador.x = 100;
    jogador.direcao = "direita";
    jogador.andando = false;
    jogador.quadro = 0;
    jogador.arremesso.reiniciar();

    jogador.pulo.deslocamentoY = 0;
    jogador.pulo.velocidadeY = 0;
    jogador.pulo.pulando = false;
    jogador.pulo.quadro = 0;

    inimigos = [];
    inimigosDoMapa = 0;
}

function desenharTelaMorte() {
    push();

    noStroke();
    fill(0, 0, 0, 190);
    rect(0, 0, width, height);

    textAlign(CENTER, CENTER);
    textStyle(BOLD);

    fill(220, 30, 30);
    textSize(72);
    text("VOCÊ MORREU", width / 2, height / 2 - 30);

    fill(255);
    textSize(28);
    text("Pressione R para reviver", width / 2, height / 2 + 40);

    pop();
}

function draw() {
    if (sistemaSFXBGM) sistemaSFXBGM.atualizar();

    if (estadoJogo === "menu") {
        tela.desenhar();
        return;
    }

    if (estadoJogo === "saiu") {
        tela.desenharSaida();
        return;
    }

    if (estadoJogo === "vitoria") {
        desenharTelaVitoria();
        return;
    }

    background(0);

    atualizarTransicao();

    if (mapaAtual === 1) {
        prepararMapa1();

        if (imagemMoeda && imagemMoeda.width > 0) {
            criarColetaveis();
        }
    } else if (mapaAtual === 2) {
        prepararMapa2();

        if (imagemMoeda && imagemMoeda.width > 0) {
            criarColetaveis();
        }
    } else {
        prepararMapa3();
    }

    criarInimigos();
    criarBoss();

    if (larguraMapa > 0) {
        cameraX = jogador.x - width / 2 + jogador.largura / 2;

        cameraX = constrain(
            cameraX,
            0,
            max(0, larguraMapa - width)
        );
    }

    if (mapaAtual === 1) {
        desenharMapa1(cameraX);
    } else if (mapaAtual === 2) {
        desenharMapa2(cameraX);
    } else {
        desenharMapa3(cameraX);
    }

    push();
    translate(-cameraX, 0);

    let invencivel = !morto && millis() - ultimoDano < tempoInvencibilidade;

    if (invencivel && floor(millis() / 100) % 2 === 0) {
        tint(255, 255, 255, 110);
    }

    let congelado = morto || transicao.ativa;

    if (congelado) {
        jogador.desenhar();
    } else {
        jogador.atualizar();
    }

    noTint();

    if (!congelado) {
        for (let inimigo of inimigos) {
            inimigo.atualizar(jogador);
        }

        separarInimigos();

        jogador.arremesso.atualizar();
        verificarLixeira();

        verificarProjeteis();
        verificarContato();

        powerUps.atualizar();
    }

    for (let inimigo of inimigos) {
        inimigo.desenhar();
        inimigo.desenharVida();
    }

    jogador.arremesso.desenhar();

    if (!congelado && jogadorNoPortao()) {
        desenharAvisoPortao();
    }

    for (let i = coletaveis.length - 1; i >= 0; i--) {
        let moeda = coletaveis[i];

        if (!morto && moeda.verificarColeta()) {
            dinheiro += 1 * powerUps.multiplicadorMoedas();
            if (sistemaSFXBGM) sistemaSFXBGM.tocarMoeda();
        }

        moeda.desenhar();
    }

    powerUps.desenharMundo();

    pop();

    hud.desenhar(dinheiro);
    hud.desenharVida(vida, vidaMaxima);
    powerUps.desenharHUD();

    desenharTransicao();

    if (morto) {
        desenharTelaMorte();
    }

    if (bossDerrotado) {
        iniciarVitoria();
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);

    if (mapaAtual === 1) {
        prepararMapa1();
    } else if (mapaAtual === 2) {
        prepararMapa2();
    } else {
        prepararMapa3();
    }
}

function mousePressed() {
    if (estadoJogo === "menu") tela.clicar();
}

function mouseMoved() {
    if (estadoJogo === "menu") tela.mover();
}

function keyPressed() {
    if (estadoJogo === "menu") {
        tela.tecla(keyCode);
        return;
    }

    if (estadoJogo === "vitoria") {
        teclaVitoria();
        return;
    }

    if (estadoJogo !== "jogando") return;

    if ((key === "r" || key === "R") && morto) {
        reiniciar();
        return;
    }

    if (morto || transicao.ativa) return;

    if (key === "g" || key === "G") {
        powerUps.usarBandAid();
        return;
    }

    if (key === "e" || key === "E") {
        if (!eSegurado && jogadorNoPortao()) {
            trocarMapa(mapaAtual === 1 ? 2 : 3);
        }

        eSegurado = true;
        return;
    }

    if ((key === "q" || key === "Q") && jogador) {
        jogador.iniciarArremesso();
    }
}

function keyReleased() {
    if (key === "e" || key === "E") {
        eSegurado = false;
    }
}