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


let vida = 100;
let vidaMaxima = 100;


let hud;

let inimigoSprite;
let inimigo;
let inimigoCriado = false;
let inimigoAndandoDireita;
let inimigoAndandoEsquerda;

function setup() {
    createCanvas(windowWidth, windowHeight);


    dinheiro = 0;
    vida = 100;


    andandoDireita = loadImage("assets/andandoDireita.png");
    andandoEsquerda = loadImage("assets/andandoEsquerda.png");
    puloSprite = loadImage("assets/pulo.png");
    imagemMoeda = loadImage("assets/moeda.png");
    arremessandoSprite = loadImage("assets/arremessando.png");
    inimigoSprite = loadImage("assets/inimigo.png");
    inimigoAndandoDireita = loadImage("assets/inimigoDireita.png");
    inimigoAndandoEsquerda = loadImage("assets/inimigoEsquerda.png");

    carregarMapa1();


    jogador = new Protagonista();
    hud = new HUD();
}


function criarColetaveis() {
    if (coletaveisCriados || larguraMapa === 0) return;


    for (let i = 0; i < quantidadeCenarios1; i++) {
        let inicio = larguraCenario1 * i;


        coletaveis.push(
            new Coletavel(
                inicio + larguraCenario1 * 0.90,
                height * 0.5 - 95
            )
        );


        coletaveis.push(
            new Coletavel(
                inicio + larguraCenario1 * 0.30,
                height * 0.87 - 210
            )
        );
    }


    coletaveisCriados = true;
}


function draw() {
    background(0);


    prepararMapa1();
    

  if (!inimigoCriado && larguraCenario1 > 0) {
  let posicaoX = larguraCenario1 * 3;

    inimigo = new Inimigo(
        posicaoX,
        height * 0.87 - 300
    );

    inimigoCriado = true;
}

    if (imagemMoeda && imagemMoeda.width > 0) {
        criarColetaveis();
    }


    if (larguraMapa > 0) {
        cameraX = jogador.x - width / 2 + jogador.largura / 2;


        cameraX = constrain(
            cameraX,
            0,
            max(0, larguraMapa - width)
        );
    }


    desenharMapa1(cameraX);


    push();
    translate(-cameraX, 0);


   jogador.atualizar();


if (inimigo) {
    inimigo.mover();
    inimigo.desenhar();
}

jogador.arremesso.atualizar();
jogador.arremesso.desenhar();


    for (let i = coletaveis.length - 1; i >= 0; i--) {
        let moeda = coletaveis[i];


        if (moeda.verificarColeta(jogador)) {
            dinheiro += 1;
        }


        moeda.desenhar();
    }


    pop();


    hud.desenhar(dinheiro);
    hud.desenharVida(vida, vidaMaxima);
}


function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    prepararMapa1();
}


function keyPressed() {
    if ((key === "q" || key === "Q") && jogador) {
        jogador.iniciarArremesso();
    }
}

