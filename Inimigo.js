class Inimigo {
    constructor(x, y) {
        this.x = x;
        this.y = y;

        this.largura = 180;
        this.altura = 220;
    }

    desenhar() {
        if (!inimigoSprite || inimigoSprite.width === 0) return;

        image(
            inimigoSprite,
            this.x,
            this.y,
            this.largura,
            this.altura
        );
    }
}