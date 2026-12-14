const AUDIO_EXTENSOES = Object.freeze(["mp3", "wav", "ogg", "m4a"]);

const AUDIO_ARQUIVOS = Object.freeze({
    moeda: Object.freeze(["somMoeda", "SomMoeda", "sommoeda"]),
    mapa12: Object.freeze(["MusicaMapa1_2", "MusicaMap1,2", "MusicaMapa1,2", "Musicamapa1_2", "MusicaMap1_2"]),
    mapa3: Object.freeze(["MusicaMapa3", "Musicamapa3", "MusicaMap3", "musicamapa3"])
});

const AUDIO_CONFIG = Object.freeze({
    volumeSFX: 0.7,
    volumeBGM: 0.5,
    intervaloTentativa: 400
});

class FonteAudio {

    constructor(bases, volume, loop) {
        this.volume = volume;
        this.loop = loop;
        this.candidatos = [];
        this.indice = 0;
        this.elemento = null;
        this.pronto = false;
        this.falhou = false;
        this.ultimaTentativa = -10000;

        for (let base of bases) {
            for (let extensao of AUDIO_EXTENSOES) {
                this.candidatos.push("assets/" + base + "." + extensao);
            }
        }

        this.tentarCarregar();
    }

    tentarCarregar() {
        if (this.indice >= this.candidatos.length) {
            this.elemento = null;
            this.falhou = true;
            return;
        }

        let caminho = this.candidatos[this.indice];
        this.indice++;

        try {
            let audio = new Audio();

            audio.preload = "auto";
            audio.loop = this.loop;
            audio.volume = this.volume;

            audio.addEventListener("canplay", () => {
                if (this.elemento === audio) this.pronto = true;
            });

            audio.addEventListener("error", () => {
                if (this.elemento === audio && !this.pronto) {
                    this.elemento = null;
                    this.tentarCarregar();
                }
            });

            this.elemento = audio;
            audio.src = encodeURI(caminho);
            audio.load();
        } catch (erro) {
            this.elemento = null;
            this.tentarCarregar();
        }
    }

    disponivel() {
        return this.elemento !== null && this.pronto;
    }

    tocarEfeito() {
        if (!this.disponivel()) return;

        try {
            let copia = this.elemento.cloneNode();
            copia.volume = this.volume;
            copia.loop = false;

            let promessa = copia.play();
            if (promessa && promessa.catch) promessa.catch(() => {});
        } catch (erro) {}
    }

    tocarMusica() {
        if (!this.disponivel()) return;
        if (!this.elemento.paused) return;
        if (millis() - this.ultimaTentativa < AUDIO_CONFIG.intervaloTentativa) return;

        this.ultimaTentativa = millis();

        try {
            let promessa = this.elemento.play();
            if (promessa && promessa.catch) promessa.catch(() => {});
        } catch (erro) {}
    }

    pausar() {
        if (!this.elemento) return;

        try {
            if (!this.elemento.paused) this.elemento.pause();
        } catch (erro) {}
    }

    parar() {
        if (!this.elemento) return;

        try {
            if (!this.elemento.paused) this.elemento.pause();
            if (this.elemento.currentTime !== 0) this.elemento.currentTime = 0;
        } catch (erro) {}
    }
}

class SistemaSFXBGM {

    constructor() {
        this.sfxMoeda = new FonteAudio(AUDIO_ARQUIVOS.moeda, AUDIO_CONFIG.volumeSFX, false);
        this.bgmMapa12 = new FonteAudio(AUDIO_ARQUIVOS.mapa12, AUDIO_CONFIG.volumeBGM, true);
        this.bgmMapa3 = new FonteAudio(AUDIO_ARQUIVOS.mapa3, AUDIO_CONFIG.volumeBGM, true);
    }

    tocarMoeda() {
        this.sfxMoeda.tocarEfeito();
    }

    faixaDesejada() {
        if (estadoJogo !== "jogando") return null;

        let mapa = transicao.ativa ? transicao.destino : mapaAtual;

        if (mapa === 3) return bossDerrotado ? null : "mapa3";

        return "mapa12";
    }

    atualizar() {
        try {
            let desejada = this.faixaDesejada();

            for (let nome of ["mapa12", "mapa3"]) {
                let fonte = nome === "mapa12" ? this.bgmMapa12 : this.bgmMapa3;

                if (nome !== desejada) {
                    fonte.parar();
                } else if (morto) {
                    fonte.pausar();
                } else {
                    fonte.tocarMusica();
                }
            }
        } catch (erro) {}
    }
}