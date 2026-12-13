const ARREMESSO = Object.freeze({
    velocidade: 10,
    gravidade: 0.3,
    vyInicial: -2,
    tamanho: 18,
    intervaloQuadro: 100,
    quadroLancamento: 6
});

class Arremesso {

    constructor() {
        this.bolinhas = [];
        this.ativo = false;
        this.quadro = 0;
        this.ultimoTempo = 0;
    }

    iniciar() {
        if (this.ativo) return;

        this.ativo = true;
        this.quadro = 0;
        this.ultimoTempo = millis();
    }

    reiniciar() {
        this.bolinhas = [];
        this.ativo = false;
        this.quadro = 0;
    }

    animar(x, y, direcao) {
        if (!this.ativo) return;
        if (millis() - this.ultimoTempo < ARREMESSO.intervaloQuadro) return;

        this.ultimoTempo = millis();

        if (this.quadro < ARREMESSO.quadroLancamento) {
            this.quadro++;

            if (this.quadro === ARREMESSO.quadroLancamento) {
                this.bolinhas.push({
                    x: x,
                    y: y,
                    vy: ARREMESSO.vyInicial,
                    direcao: direcao
                });
            }
        } else {
            this.ativo = false;
            this.quadro = 0;
        }
    }

    atualizar() {
        for (let i = this.bolinhas.length - 1; i >= 0; i--) {
            let bola = this.bolinhas[i];

            bola.x += ARREMESSO.velocidade * bola.direcao;
            bola.vy += ARREMESSO.gravidade;
            bola.y += bola.vy;

            if (bola.x < 0 || bola.x > larguraMapa || bola.y > height) {
                this.bolinhas.splice(i, 1);
            }
        }
    }

    desenhar() {
        noStroke();
        fill(255);

        for (let bola of this.bolinhas) {
            ellipse(bola.x, bola.y, ARREMESSO.tamanho, ARREMESSO.tamanho);
        }
    }
}
