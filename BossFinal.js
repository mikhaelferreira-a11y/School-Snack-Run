const BOSS_CONFIG = Object.freeze({
    vida: 300,
    dano: 25,
    largura: 159,
    altura: 227,
    ajustePeY: 0,
    velocidadePatrulha: 2,
    velocidadePerseguicao: 3,
    raioDeteccao: 600,
    amplitude: 150,
    posicaoRel: 0.5,
    totalQuadros: 8,
    hitbox: Object.freeze({
        largura: 96,
        altura: 170,
        offsetX: 31,
        offsetY: 28
    })
});

class BossFinal extends Inimigo {
    constructor(x, y, amplitude = BOSS_CONFIG.amplitude) {
        super(x, y, amplitude);

        this.largura = BOSS_CONFIG.largura;
        this.altura = BOSS_CONFIG.altura;

        this.vida = BOSS_CONFIG.vida;
        this.vidaMaxima = BOSS_CONFIG.vida;
        this.danoContato = BOSS_CONFIG.dano;

        this.vx = BOSS_CONFIG.velocidadePatrulha;
        this.velocidadePatrulha = BOSS_CONFIG.velocidadePatrulha;
        this.velocidadePerseguicao = BOSS_CONFIG.velocidadePerseguicao;
        this.raioDeteccao = BOSS_CONFIG.raioDeteccao;

        this.totalQuadros = BOSS_CONFIG.totalQuadros;
        this.hitbox = BOSS_CONFIG.hitbox;

        this.alinharAoChao();
    }

    alinharAoChao() {
        let peJogador = obterChao() - jogador.altura + jogador.hitbox.offsetY + jogador.hitbox.altura;
        this.y = peJogador - this.hitbox.offsetY - this.hitbox.altura + BOSS_CONFIG.ajustePeY;
    }

    obterSprite() {
        if (this.olhandoDireita) return bossAndandoDireita;
        return bossAndandoEsquerda;
    }
}
