const POWERUPS = Object.freeze({
    tenis: Object.freeze({
        nome: "TÊNIS DE FUTSAL",
        arquivo: "assets/tenis.png",
        bonusVelocidade: 0.30,
        duracao: 10000
    }),
    bandaid: Object.freeze({
        nome: "BAND-AID",
        arquivo: "assets/bandaid.png",
        curaPercentual: 0.25
    }),
    latinha: Object.freeze({
        nome: "REFRI EM LATA",
        arquivo: "assets/latinha.png",
        cura: 50,
        bonusVelocidade: 0.15,
        duracao: 15000
    }),
    dobroMoedas: Object.freeze({
        nome: "FORTUNA",
        arquivo: "assets/dobroMoedas.png",
        multiplicador: 2
    })
});

const REGRAS_DROP = Object.freeze({
    1: Object.freeze({ primeiros: 3, itemPrimeiros: "bandaid", itemUltimo: "dobroMoedas" }),
    2: Object.freeze({ primeiros: 3, itemPrimeiros: "latinha", itemUltimo: "tenis" })
});

const POWERUP_CONFIG = Object.freeze({
    tamanhoItem: 0.09,
    raioIma: 150,
    gravidade: 0.7,
    impulsoDrop: -7,
    duracaoTexto: 1400,
    maxBandAids: 99
});

class PowerUps {

    constructor() {
        this.imagens = {};
        this.resetarTudo();
    }

    carregarImagens() {
        for (let id in POWERUPS) {
            this.imagens[id] = loadImage(POWERUPS[id].arquivo);
        }
    }

    resetarTudo() {
        this.bandaids = 0;
        this.buffs = {};
        this.dobroMoedas = false;
        this.resetarMapa();
    }

    resetarMapa() {
        this.drops = [];
        this.textos = [];
        this.mortes = 0;
    }

    aoReiniciar() {
        this.buffs = {};
        this.resetarMapa();
    }

    multiplicadorVelocidade() {
        let bonus = 0;
        for (let id in this.buffs) bonus += this.buffs[id].bonus;
        return 1 + bonus;
    }

    multiplicadorMoedas() {
        return this.dobroMoedas ? POWERUPS.dobroMoedas.multiplicador : 1;
    }

    aoDerrotarInimigo(inimigo, restantes) {
        if (inimigo instanceof BossFinal) return;

        let regra = REGRAS_DROP[mapaAtual];
        if (!regra) return;

        let id = null;

        if (inimigo.ultimoDoMapa) {
            id = regra.itemUltimo;
        } else {
            this.mortes++;
            if (this.mortes <= regra.primeiros) id = regra.itemPrimeiros;
        }

        if (!id) return;

        let h = inimigo.obterHitbox();
        this.droparItem(id, h.x + h.w / 2, h.y + h.h / 2);
    }

    droparItem(id, x, y) {
        this.drops.push({
            id: id,
            x: x,
            y: y,
            vy: POWERUP_CONFIG.impulsoDrop,
            imantado: false,
            fase: random(TWO_PI)
        });
    }

    tamanhoItem() {
        return height * POWERUP_CONFIG.tamanhoItem;
    }

    pesDoJogador() {
        return obterChao() - jogador.altura + jogador.hitbox.offsetY + jogador.hitbox.altura;
    }

    atualizar() {
        for (let id in this.buffs) {
            this.buffs[id].restante -= deltaTime;
            if (this.buffs[id].restante <= 0) delete this.buffs[id];
        }

        let alvo = hitboxJogador();
        let cx = alvo.x + alvo.w / 2;
        let cy = alvo.y + alvo.h / 2;
        let tam = this.tamanhoItem();
        let chaoY = this.pesDoJogador() - tam / 2 - 10;

        for (let i = this.drops.length - 1; i >= 0; i--) {
            let d = this.drops[i];

            if (!d.imantado && dist(d.x, d.y, cx, cy) < POWERUP_CONFIG.raioIma) {
                d.imantado = true;
            }

            if (d.imantado) {
                d.x = lerp(d.x, cx, 0.2);
                d.y = lerp(d.y, cy, 0.2);
            } else {
                d.vy += POWERUP_CONFIG.gravidade;
                d.y += d.vy;

                if (d.y >= chaoY) {
                    d.y = chaoY;
                    d.vy = 0;
                }
            }

            let caixa = { x: d.x - tam * 0.4, y: d.y - tam * 0.4, w: tam * 0.8, h: tam * 0.8 };

            if (colide(caixa, alvo)) {
                this.coletar(d.id);
                this.drops.splice(i, 1);
            }
        }
    }

    coletar(id) {
        let def = POWERUPS[id];

        if (id === "bandaid") {
            this.bandaids = min(this.bandaids + 1, POWERUP_CONFIG.maxBandAids);
            this.texto("Band-Aid +1  [G] para usar", color(255, 200, 150));

        } else if (id === "tenis") {
            this.ativarBuff(id);
            this.texto("Tênis! +30% velocidade (10s)", color(120, 200, 255));

        } else if (id === "latinha") {
            let antes = vida;
            vida = min(vidaMaxima, vida + def.cura);
            this.ativarBuff(id);
            this.texto("+" + (vida - antes) + " HP  |  +15% velocidade (15s)", color(190, 120, 255));

        } else if (id === "dobroMoedas") {
            this.dobroMoedas = true;
            this.texto("Fortuna! Moedas em dobro", color(244, 197, 66));
        }
    }

    ativarBuff(id) {
        let def = POWERUPS[id];
        this.buffs[id] = { restante: def.duracao, duracao: def.duracao, bonus: def.bonusVelocidade };
    }

    usarBandAid() {
        if (this.bandaids <= 0) {
            this.texto("Sem Band-Aid", color(255, 90, 90));
            return;
        }

        if (vida >= vidaMaxima) {
            this.texto("HP já está cheio", color(255, 255, 255));
            return;
        }

        let antes = vida;
        vida = min(vidaMaxima, vida + round(vidaMaxima * POWERUPS.bandaid.curaPercentual));
        this.bandaids--;
        this.texto("+" + (vida - antes) + " HP", color(90, 230, 90));
    }

    texto(msg, cor) {
        let x = jogador.x + jogador.largura / 2;
        let y = obterChao() - jogador.altura + jogador.pulo.deslocamentoY + 10
                - this.textos.length * 28;

        this.textos.push({ msg: msg, cor: cor, x: x, y: y, criado: millis() });
    }

    desenharImagem(img, cx, cy, maxLado) {
        if (!img || img.width === 0) return;

        let escala = maxLado / max(img.width, img.height);
        let w = img.width * escala;
        let h = img.height * escala;

        image(img, cx - w / 2, cy - h / 2, w, h);
    }

    desenharMundo() {
        let tam = this.tamanhoItem();

        for (let d of this.drops) {
            let pulso = 0.5 + 0.5 * sin(millis() / 300 + d.fase);
            let yDesenho = d.imantado ? d.y : d.y + sin(millis() / 250 + d.fase) * 4;

            push();
            noStroke();
            fill(255, 230, 120, 40 + 50 * pulso);
            ellipse(d.x, yDesenho, tam * 1.5, tam * 1.5);
            pop();

            this.desenharImagem(this.imagens[d.id], d.x, yDesenho, tam);
        }

        for (let i = this.textos.length - 1; i >= 0; i--) {
            let t = this.textos[i];
            let p = (millis() - t.criado) / POWERUP_CONFIG.duracaoTexto;

            if (p >= 1) {
                this.textos.splice(i, 1);
                continue;
            }

            let alpha = 255 * (1 - p * p);
            let y = t.y - 40 * p;

            push();
            textAlign(CENTER, CENTER);
            textStyle(BOLD);
            textSize(22);
            noStroke();
            fill(0, 0, 0, alpha * 0.8);
            text(t.msg, t.x + 2, y + 2);
            fill(red(t.cor), green(t.cor), blue(t.cor), alpha);
            text(t.msg, t.x, y);
            pop();
        }
    }

    desenharHUD() {
        let x = width - 275;
        let y = 120;
        let w = 235;
        let h = 56;
        let espaco = 8;

        let linhas = [];

        linhas.push({
            id: "bandaid",
            titulo: "BAND-AID  [G]",
            valor: "x" + this.bandaids,
            apagado: this.bandaids === 0
        });

        if (this.dobroMoedas) {
            linhas.push({ id: "dobroMoedas", titulo: "FORTUNA", valor: "Moedas x2" });
        }

        for (let id in this.buffs) {
            let b = this.buffs[id];
            linhas.push({
                id: id,
                titulo: POWERUPS[id].nome,
                valor: ceil(b.restante / 1000) + "s",
                progresso: constrain(b.restante / b.duracao, 0, 1)
            });
        }

        push();

        for (let i = 0; i < linhas.length; i++) {
            let l = linhas[i];
            let ly = y + i * (h + espaco);
            let a = l.apagado ? 120 : 255;

            noStroke();
            fill(0, 0, 0, 90);
            rect(x + 4, ly + 4, w, h, 14);

            fill(24, 59, 99, a);
            stroke(244, 197, 66, a);
            strokeWeight(3);
            rect(x, ly, w, h, 14);

            noStroke();
            tint(255, a);
            this.desenharImagem(this.imagens[l.id], x + 34, ly + h / 2, 42);
            noTint();

            textAlign(LEFT, CENTER);
            textStyle(BOLD);

            fill(244, 197, 66, a);
            textSize(13);
            text(l.titulo, x + 64, ly + 16);

            fill(255, a);
            textSize(20);
            text(l.valor, x + 64, ly + 37);

            if (l.progresso !== undefined) {
                fill(50);
                rect(x + 64, ly + h - 11, w - 80, 5, 3);
                fill(244, 197, 66);
                rect(x + 64, ly + h - 11, (w - 80) * l.progresso, 5, 3);
            }
        }

        pop();
    }
}
