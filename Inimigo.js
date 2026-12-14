const LARGURA_INIMIGO = 140;
const ALTURA_INIMIGO = 300;
const HITBOX_INIMIGO = Object.freeze({
    largura: 90,
    altura: 170,
    offsetX: 25,
    offsetY: 35
});

class Inimigo {
    constructor(x, y, amplitude = 200) {
        this.x = x;
        this.y = y;


        this.largura = LARGURA_INIMIGO;
        this.altura = ALTURA_INIMIGO;


        this.vida = 100;
        this.vidaMaxima = 100;
        this.danoContato = 10;


        this.vx = 2;
        this.velocidadePatrulha = 2;
        this.velocidadePerseguicao = 3.5;
        this.raioDeteccao = 450;
        this.perseguindo = false;


        this.xInicial = x;
        this.amplitude = amplitude;

        this.escalaRef = larguraPainelAtual();


        this.olhandoDireita = true;


        this.quadro = 0;
        this.totalQuadros = 8;
        this.ultimoTempo = 0;
        this.intervaloAnimacao = 120;


        this.ultimoDano = -10000;


        this.hitbox = HITBOX_INIMIGO;

        this.alinharAoChao();
    }


    alinharAoChao() {
        this.y = obterChao() - this.altura;
    }


    obterSprite() {
        if (this.olhandoDireita) return inimigoAndandoDireita;
        return inimigoAndandoEsquerda;
    }


    obterHitbox() {
        return {
            x: this.x + this.hitbox.offsetX,
            y: this.y + this.hitbox.offsetY,
            w: this.hitbox.largura,
            h: this.hitbox.altura
        };
    }


    receberDano(valor) {
        this.vida = max(0, this.vida - valor);
        this.ultimoDano = millis();
    }


    morreu() {
        return this.vida <= 0;
    }


    patrulhar() {
        this.x += this.vx;


        if (this.x > this.xInicial + this.amplitude) {
            this.x = this.xInicial + this.amplitude;
            this.vx = -abs(this.vx);
            this.olhandoDireita = false;
        }


        if (this.x < this.xInicial) {
            this.x = this.xInicial;
            this.vx = abs(this.vx);
            this.olhandoDireita = true;
        }
    }


    animar() {
        if (millis() - this.ultimoTempo >= this.intervaloAnimacao) {
            this.quadro++;


            if (this.quadro >= this.totalQuadros) {
                this.quadro = 0;
            }


            this.ultimoTempo = millis();
        }
    }


    atualizar(alvo) {
        let painel = larguraPainelAtual();
        let xAnterior = this.x;
        


        if (painel > 0 && this.escalaRef !== painel) {
            if (this.escalaRef > 0) {
                let razao = painel / this.escalaRef;
                this.x *= razao;
                this.xInicial *= razao;
                this.amplitude *= razao;
            }

            this.escalaRef = larguraPainelAtual();
        }

        this.alinharAoChao();


        let centroAlvo = alvo.x + alvo.largura / 2;
        let centroInimigo = this.x + this.largura / 2;
        let distancia = centroAlvo - centroInimigo;


        if (abs(distancia) <= this.raioDeteccao) {
            this.perseguindo = true;


            if (abs(distancia) > 4) {
                let direcao = distancia > 0 ? 1 : -1;
                this.x += direcao * this.velocidadePerseguicao;
                this.olhandoDireita = direcao > 0;
                this.vx = direcao * this.velocidadePatrulha;
            }
        } else {
            if (this.perseguindo) {
                this.perseguindo = false;
                this.xInicial = this.x - this.amplitude / 2;
            }


            this.patrulhar();
        }


        if (larguraMapa > 0) {
            this.x = constrain(this.x, 0, max(0, larguraMapa - this.largura));
        }

        this.x = resolverColisoesInimigo(this, xAnterior);


        this.animar();
    }


    desenhar() {
        let sprite = this.obterSprite();


        if (!sprite || sprite.width === 0) return;


        let larguraQuadro = sprite.width / this.totalQuadros;
        let origemX = this.quadro * larguraQuadro;


        if (millis() - this.ultimoDano < 150) {
            tint(255, 90, 90);
        }


        image(
            sprite,
            this.x,
            this.y,
            this.largura,
            this.altura,
            origemX,
            0,
            larguraQuadro,
            sprite.height
        );


        noTint();
    }


    desenharVida() {
        let largura = this.hitbox.largura;
        let altura = 8;
        let x = this.x + this.hitbox.offsetX;
        let y = this.y + this.hitbox.offsetY - 16;


        noStroke();
        fill(50);
        rect(x, y, largura, altura);


        fill(200, 0, 0);
        rect(
            x,
            y,
            largura * constrain(this.vida / this.vidaMaxima, 0, 1),
            altura
        );
    }
}