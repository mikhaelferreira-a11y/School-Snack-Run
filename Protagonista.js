class Protagonista {

    constructor() {
        this.x = 100;
        this.largura = 140;
        this.altura = 300;

        this.velocidade = 4;
        this.velocidadeCorrida = 30;

        this.quadro = 0;
        this.totalQuadros = 8;
        this.ultimoTempo = 0;
        this.intervaloAnimacao = 120;

        this.direcao = "direita";
        this.andando = false;

        this.arremesso = new Arremesso();

        this.hitbox = {
            largura: 90,
            altura: 170,
            offsetX: 45,
            offsetY: 35
        };

        this.pulo = new Pular();
    }

    get arremessando() {
        return this.arremesso.ativo;
    }

    get quadroArremesso() {
        return this.arremesso.quadro;
    }

    iniciarArremesso() {
        if (this.pulo.pulando) return;

        this.arremesso.iniciar();
    }

    movimentar() {
        let xAnterior = this.x;

        if (this.arremessando) {
            this.andando = false;
            return;
        }

        let direita = keyIsDown(68) || keyIsDown(RIGHT_ARROW);
        let esquerda = keyIsDown(65) || keyIsDown(LEFT_ARROW);

        let correndo = keyIsDown(SHIFT);

        let velocidadeAtual;

        if (correndo) {
            velocidadeAtual = this.velocidadeCorrida;
        } else {
            velocidadeAtual = this.velocidade;
        }

        velocidadeAtual *= powerUps.multiplicadorVelocidade();

        this.andando = false;

        if (direita && !esquerda) {
            this.x += velocidadeAtual;
            this.direcao = "direita";
            this.andando = true;
        }
        else if (esquerda && !direita) {
            this.x -= velocidadeAtual;
            this.direcao = "esquerda";
            this.andando = true;
        }

        if (larguraMapa > 0) {
            this.x = constrain(
                this.x,
                0,
                max(0, larguraMapa - this.largura)
            );
        }

        this.x = resolverColisoesMapa(this, xAnterior);
    }

    atualizarArremesso() {
        let direcao = this.direcao === "direita" ? 1 : -1;
        let x = direcao === 1 ? this.x + this.largura - 20 : this.x + 20;
        let y = obterChao() - this.altura + 70;

        this.arremesso.animar(x, y, direcao);
    }

    animar() {
        if (!this.andando || this.pulo.pulando || this.arremessando) {
            this.quadro = 0;
            return;
        }

        if (millis() - this.ultimoTempo >= this.intervaloAnimacao) {
            this.quadro++;

            if (this.quadro >= this.totalQuadros) {
                this.quadro = 0;
            }

            this.ultimoTempo = millis();
        }
    }

    desenhar() {
        let posicaoChao = obterChao();

        if (this.arremessando) {
            if (arremessandoSprite && arremessandoSprite.width > 0) {

                let larguraQuadro = arremessandoSprite.width / 8;
                let origemX = this.quadroArremesso * larguraQuadro;

                push();

                if (this.direcao === "esquerda") {
                    translate(this.x + this.largura, 0);
                    scale(-1, 1);

                    image(
                        arremessandoSprite,
                        0,
                        posicaoChao - this.altura,
                        this.largura,
                        this.altura,
                        origemX,
                        0,
                        larguraQuadro,
                        arremessandoSprite.height
                    );

                } else {
                    image(
                        arremessandoSprite,
                        this.x,
                        posicaoChao - this.altura,
                        this.largura,
                        this.altura,
                        origemX,
                        0,
                        larguraQuadro,
                        arremessandoSprite.height
                    );
                }

                pop();
                return;
            }
        }

        if (this.pulo.pulando) {
            if (!puloSprite || puloSprite.width === 0) return;

            let larguraQuadro = puloSprite.width / 8;
            let origemX = this.pulo.quadro * larguraQuadro;

            push();

            if (this.direcao === "esquerda") {
                translate(this.x + this.largura, 0);
                scale(-1, 1);

                image(
                    puloSprite,
                    0,
                    posicaoChao - this.altura + this.pulo.deslocamentoY,
                    this.largura,
                    this.altura,
                    origemX,
                    150,
                    larguraQuadro,
                    650
                );

            } else {
                image(
                    puloSprite,
                    this.x,
                    posicaoChao - this.altura + this.pulo.deslocamentoY,
                    this.largura,
                    this.altura,
                    origemX,
                    150,
                    larguraQuadro,
                    650
                );
            }

            pop();
            return;
        }

        let sprite;

        if (this.direcao === "direita") {
            sprite = andandoDireita;
        } else {
            sprite = andandoEsquerda;
        }

        if (!sprite || sprite.width === 0) return;

        let larguraQuadro = sprite.width / 8;
        let origemX = this.quadro * larguraQuadro;

        image(
            sprite,
            this.x,
            posicaoChao - this.altura,
            this.largura,
            this.altura,
            origemX,
            0,
            larguraQuadro,
            sprite.height
        );
    }

    desenharHitbox() {
        let posicaoChao = obterChao();

        let x = this.x + this.hitbox.offsetX;

        let y =
            posicaoChao -
            this.altura +
            this.pulo.deslocamentoY +
            this.hitbox.offsetY;

        noFill();
        stroke(0, 255, 0);
        strokeWeight(2);

        rect(
            x,
            y,
            this.hitbox.largura,
            this.hitbox.altura
        );

        noStroke();
    }

    atualizar() {
        this.movimentar();
        this.pulo.atualizar();
        this.atualizarArremesso();
        this.animar();
        this.desenhar();
    }
}