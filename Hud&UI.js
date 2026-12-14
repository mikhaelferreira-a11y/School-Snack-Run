
class HUD {

    desenhar(dinheiro) {

        let x = width - 275;
        let y = 20;

        noStroke();
        fill(0, 0, 0, 90);
        rect(x + 6, y + 6, 235, 85, 18);

        fill(24, 59, 99);
        rect(x, y, 235, 85, 18);

        noFill();
        stroke(244, 197, 66);
        strokeWeight(4);
        rect(x, y, 235, 85, 18);
        noStroke();

        if (imagemMoeda && imagemMoeda.width > 0) {
            image(
                imagemMoeda,
                x + 12,
                y + 10,
                80,
                65
            );
        }

        fill(244, 197, 66);
        textSize(17);
        textStyle(BOLD);
        textAlign(LEFT, CENTER);
        text("DINHEIRO", x + 105, y + 28);

        fill(255);
        textSize(25);
        text("R$ " + dinheiro  + ",00", x + 105, y + 58);

        textStyle(NORMAL);
    }

    desenharVida(vida, vidaMaxima) {

        let x = 30;
        let y = 30;

        let largura = 220;
        let altura = 18;

        noStroke();
        fill(50);
        rect(x, y, largura, altura);

        let porcentagem = constrain(
            vida / vidaMaxima,
            0,
            1
        );

    
        fill(0, 200, 0);
        rect(
            x,
            y,
            largura * porcentagem,
            altura
        );

     
        fill(255);
        textSize(16);
        textAlign(LEFT, BOTTOM);
        text(
            "HP: " + vida + "/" + vidaMaxima,
            x,
            y - 5
        );
    }
}


class TelaInicial {

    constructor() {
        this.opcoes = ["INICIAR", "SAIR"];
        this.selecionado = 0;
        this.larguraBotao = 320;
        this.alturaBotao = 70;
        this.espaco = 24;
    }

    areaBotao(i) {
        return {
            x: width / 2 - this.larguraBotao / 2,
            y: height * 0.52 + i * (this.alturaBotao + this.espaco),
            w: this.larguraBotao,
            h: this.alturaBotao
        };
    }

    botaoSob(px, py) {
        for (let i = 0; i < this.opcoes.length; i++) {
            let a = this.areaBotao(i);

            if (px >= a.x && px <= a.x + a.w && py >= a.y && py <= a.y + a.h) {
                return i;
            }
        }

        return -1;
    }

    mover() {
        let i = this.botaoSob(mouseX, mouseY);

        if (i >= 0) this.selecionado = i;
    }

    clicar() {
        let i = this.botaoSob(mouseX, mouseY);

        if (i >= 0) {
            this.selecionado = i;
            this.executar(i);
        }
    }

    tecla(codigo) {
        if (codigo === UP_ARROW || codigo === 87) {
            this.selecionado = (this.selecionado + this.opcoes.length - 1) % this.opcoes.length;
        } else if (codigo === DOWN_ARROW || codigo === 83) {
            this.selecionado = (this.selecionado + 1) % this.opcoes.length;
        } else if (codigo === ENTER || codigo === RETURN) {
            this.executar(this.selecionado);
        }
    }

    executar(i) {
        if (i === 0) {
            iniciarJogo();
        } else {
            sairJogo();
        }
    }

    desenharFundo() {
        background(24, 59, 99);

        if (imagemTelaInicial && imagemTelaInicial.width > 0) {
            let escala = max(width / imagemTelaInicial.width, height / imagemTelaInicial.height);
            let w = imagemTelaInicial.width * escala;
            let h = imagemTelaInicial.height * escala;

            image(imagemTelaInicial, (width - w) / 2, (height - h) / 2, w, h);
        }
    }

    desenhar() {
        this.desenharFundo();

        push();

        noStroke();
        fill(0, 0, 0, 90);
        rect(0, 0, width, height);

        textAlign(CENTER, CENTER);
        textStyle(BOLD);

        textSize(min(84, width * 0.08));
        fill(0, 0, 0, 160);
        text("SCHOOL SNACK RUN", width / 2 + 5, height * 0.27 + 5);
        fill(244, 197, 66);
        text("SCHOOL SNACK RUN", width / 2, height * 0.27);

        let sobBotao = this.botaoSob(mouseX, mouseY) >= 0;
        cursor(sobBotao ? HAND : ARROW);

        textSize(30);

        for (let i = 0; i < this.opcoes.length; i++) {
            let a = this.areaBotao(i);
            let ativo = i === this.selecionado;

            noStroke();
            fill(0, 0, 0, 110);
            rect(a.x + 5, a.y + 5, a.w, a.h, 18);

            fill(ativo ? color(244, 197, 66) : color(24, 59, 99));
            stroke(244, 197, 66);
            strokeWeight(4);
            rect(a.x, a.y, a.w, a.h, 18);

            noStroke();
            fill(ativo ? color(24, 59, 99) : color(255));
            text(this.opcoes[i], a.x + a.w / 2, a.y + a.h / 2);
        }

        pop();
    }

    desenharSaida() {
        cursor(ARROW);
        background(0);

        push();
        fill(255);
        noStroke();
        textAlign(CENTER, CENTER);
        textStyle(BOLD);
        textSize(40);
        text("Obrigado por jogar!", width / 2, height / 2);
        pop();
    }
}


const SALGADO_PRECO = 2;
const PONTOS_POR_SALGADO = 150;
const arredondarSalgados = Math.floor;

let imagemSalgado;
let resultadoFinal = null;

function iniciarVitoria() {
    let salgados = arredondarSalgados(dinheiro / SALGADO_PRECO);
    resultadoFinal = { dinheiro, salgados, pontos: salgados * PONTOS_POR_SALGADO };
    jogador.arremesso.reiniciar();
    morto = false;
    estadoJogo = "vitoria";
}

function resetarJogo() {
    dinheiro = 0;
    vida = vidaMaxima;
    morto = false;
    ultimoDano = -10000;
    lixeiraDropou = false;
    transicao = { ativa: false, alpha: 0, destino: 1, fase: "escurecendo" };
    carregarEstadoMapa(1);
}

function teclaVitoria() {
    if (key === "r" || key === "R" || keyCode === ENTER) {
        resetarJogo();
        iniciarJogo();
    } else if (key === "m" || key === "M") {
        resetarJogo();
        tela.selecionado = 0;
        estadoJogo = "menu";
    }
}

function linhaVitoria(img, y, texto) {
    if (img && img.width > 0) image(img, width / 2 - 260, y - 30, 60 * img.width / img.height, 60);
    text(texto, width / 2 - 140, y);
}

function desenharTelaVitoria() {
    tela.desenharFundo();
    push();
    noStroke();
    fill(0, 0, 0, 170);
    rect(0, 0, width, height);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    textSize(70);
    fill(244, 197, 66);
    text("VITÓRIA!", width / 2, height * 0.18);
    textAlign(LEFT, CENTER);
    textSize(30);
    fill(255);
    linhaVitoria(imagemMoeda, height * 0.38, "Dinheiro: R$ " + resultadoFinal.dinheiro + ",00");
    linhaVitoria(imagemSalgado, height * 0.50, "Salgados: " + resultadoFinal.salgados);
    text("★", width / 2 - 245, height * 0.62);
    text("Pontos: " + resultadoFinal.pontos, width / 2 - 140, height * 0.62);
    textAlign(CENTER, CENTER);
    textSize(22);
    text("[R] Jogar de novo     [M] Menu inicial", width / 2, height * 0.82);
    pop();
}
