class Coletavel {

    constructor(xRel, yRel) {
        this.xRel = xRel;
        this.yRel = yRel;
        this.coletado = false;
    }

    get tamanho() { return height * 0.14; }
    get x() { return this.xRel * larguraPainelAtual(); }
    get y() { return this.yRel * height; }

    obterHitbox() {
        let t = this.tamanho;
        return { x: this.x + t * 0.12, y: this.y + t * 0.12, w: t * 0.76, h: t * 0.76 };
    }

    desenhar() {
        if (this.coletado) return;
        if (!imagemMoeda || imagemMoeda.width === 0) return;
        image(imagemMoeda, this.x, this.y, this.tamanho, this.tamanho);
    }

    verificarColeta() {
        if (this.coletado) return false;

        if (colide(hitboxJogador(), this.obterHitbox())) {
            this.coletado = true;
            return true;
        }
        return false;
    }
}