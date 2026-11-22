class Inimigo {
    constructor(x, y) {
        this.x = x;
        this.y = y;

        this.largura = 140;
        this.altura = 300;

        this.vx = 2;
        this.xInicial = x;
        this.amplitude = 200;

        this.olhandoDireita = true;

        this.quadro = 0;
        this.totalQuadros = 8;
        this.ultimoTempo = 0;
        this.intervaloAnimacao = 120;
    }

    mover() {
        this.x += this.vx;

        if (this.x > this.xInicial + this.amplitude) {
            this.x = this.xInicial + this.amplitude;
            this.vx = -this.vx;
            this.olhandoDireita = false;
        }

        if (this.x < this.xInicial) {
            this.x = this.xInicial;
            this.vx = -this.vx;
            this.olhandoDireita = true;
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
        let sprite;

        if (this.olhandoDireita) {
            sprite = inimigoAndandoDireita;
        } else {
            sprite = inimigoAndandoEsquerda;
        }

        if (!sprite || sprite.width === 0) return;

        let larguraQuadro = sprite.width / this.totalQuadros;
        let origemX = this.quadro * larguraQuadro;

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
    }
}