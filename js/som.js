// Som feito na hora, sem arquivos: o papel, que segue a velocidade da folha, e a trilha.
const nota = (ctx, tipo, f, t, fim, saida, desafina = 0) => { const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = desafina; o.connect(saida); o.start(t); if (fim) o.stop(fim); return o; };
const ganho = (ctx, v, saida) => { const g = ctx.createGain(); g.gain.value = v; g.connect(saida); return g; };
const filtro = (ctx, tipo, f, q, saida) => { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; b.connect(saida); return b; };
const sopro = (ctx, seg, canais, faz) => { const n = ctx.sampleRate * seg | 0, b = ctx.createBuffer(canais, n, ctx.sampleRate); for (let c = 0; c < canais; c++) faz(b.getChannelData(c), n, ctx.sampleRate); return b; };
const laco = (ctx, buf, saida) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(saida); s.start(0, Math.random() * buf.duration); return s; };
const entre = (a, b) => a + Math.random() * (b - a);

// Trilha sem fim: bordão grave, notas esparsas que cedem de afinação, acordes que chegam de longe.
export class Trilha {
  constructor(ctx, saida) {
    this.ctx = ctx; this.seca = ganho(ctx, .75, saida);
    const sala = ctx.createConvolver(); sala.buffer = sopro(ctx, 6.5, 2, (d, n, sr) => { let y = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = .5 * Math.exp(-t * .5) + .05; y += ((Math.random() * 2 - 1) - y) * k; d[i] = y * Math.exp(-t * .85) * Math.min(1, t * 30); } });
    sala.connect(ganho(ctx, 1, saida)); this.sala = ganho(ctx, .9, sala);
    // bordão em ré: pares quase afinados, batendo devagar
    const corpo = filtro(ctx, 'lowpass', 430, .8, ganho(ctx, 1, this.seca)); corpo.connect(ganho(ctx, .3, this.sala));
    for (const [f, v, d] of [[36.71, .11, 0], [73.42, .1, -5], [73.42, .1, 6], [110, .05, 4], [146.83, .035, -7], [146.83, .03, 8]]) nota(ctx, 'sawtooth', f, 0, 0, ganho(ctx, v, corpo), d);
    nota(ctx, 'sine', .031, 0, 0, ganho(ctx, 130, corpo.frequency)); nota(ctx, 'sine', .047, 0, 0, ganho(ctx, 60, corpo.frequency));
    // ar correndo por uma fresta
    const ar = ganho(ctx, .035, this.sala), fresta = filtro(ctx, 'bandpass', 430, 5, ar);
    laco(ctx, sopro(ctx, 5, 1, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }), fresta);
    nota(ctx, 'sine', .043, 0, 0, ganho(ctx, 170, fresta.frequency)); nota(ctx, 'sine', .067, 0, 0, ganho(ctx, .025, ar.gain));
    this.t = { sino: 4, acorde: 9, baque: 15 }; this.frase = []; this.ultimoAcorde = -1;
  }
  sino(t, f, v) {
    const c = this.ctx, g = c.createGain(); g.connect(this.sala); g.connect(ganho(c, .25, this.seca));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(v * .25, t + 1.3); g.gain.exponentialRampToValueAtTime(.0001, t + 6);
    for (const [m, k, d] of [[1, 1, -4], [1.004, .6, 5], [2.01, .22, 0], [3.93, .07, 0]]) { const o = nota(c, 'sine', f * m, t, t + 6.1, ganho(c, k, g), d); o.detune.setTargetAtTime(d - 28, t + .5, 2.5); }
  }
  acorde(t, fs) {
    const c = this.ctx, g = c.createGain(), p = filtro(c, 'lowpass', 700, .5, g); g.connect(this.sala);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.055, t + 7); g.gain.linearRampToValueAtTime(.04, t + 10); g.gain.linearRampToValueAtTime(0, t + 18);
    for (const f of fs) for (const d of [-9, 7]) { const o = nota(c, 'sawtooth', f, t, t + 18.1, ganho(c, .5, p), d); o.detune.linearRampToValueAtTime(d - 22, t + 18); }
  }
  baque(t) {
    const c = this.ctx, g = c.createGain(); g.connect(this.sala); g.connect(ganho(c, .5, this.seca)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 3);
    const o = nota(c, 'triangle', 92, t, t + 3.1, g); o.frequency.exponentialRampToValueAtTime(41, t + .5);
  }
  agenda(ate) { // escreve os acontecimentos até o instante pedido
    const n = this.t;
    while (n.sino < ate) {
      if (!this.frase.length) { const fs = [[293.66, 349.23, 329.63], [220, 233.08, 220], [293.66, 277.18, 220], [349.23, 329.63, 277.18, 293.66], [174.61, 220, 207.65]]; this.frase = [...fs[Math.random() * fs.length | 0]]; n.sino += entre(3, 7); }
      this.sino(n.sino, this.frase.shift(), entre(.07, .11)); n.sino += entre(2.9, 4.4);
    }
    while (n.acorde < ate) { const as = [[146.83, 207.65, 311.13], [155.56, 220, 293.66], [138.59, 174.61, 220], [146.83, 174.61, 233.08]]; let i; do i = Math.random() * as.length | 0; while (i === this.ultimoAcorde); this.ultimoAcorde = i; this.acorde(n.acorde, as[i]); n.acorde += entre(17, 26); }
    while (n.baque < ate) { this.baque(n.baque); if (Math.random() < .5) this.baque(n.baque + 1.15); n.baque += entre(19, 34); }
  }
}

export class Papel {
  constructor(ctx, saida) {
    this.ctx = ctx; this.atrito = ganho(ctx, 0, saida); this.vento = ganho(ctx, 0, saida);
    // fibras estalando: centenas de grãos curtos, poucos fortes e muitos fracos
    const fibra = sopro(ctx, 4, 1, (d, n, sr) => { for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * .05;
      for (let k = 0; k < 900; k++) { const a = Math.random() * n | 0, l = sr * entre(.0008, .009), v = Math.random() ** 5; for (let i = 0; i < l * 4 && a + i < n; i++) d[a + i] += (Math.random() * 2 - 1) * v * Math.exp(-i / l); } });
    const ruido = this.ruido = sopro(ctx, 3, 1, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
    this.cor = filtro(ctx, 'bandpass', 2600, .45, this.atrito); laco(ctx, fibra, filtro(ctx, 'highpass', 700, .5, this.cor));
    this.brisa = ganho(ctx, 0, saida); this.sibilo = filtro(ctx, 'bandpass', 320, .9, this.brisa); laco(ctx, ruido, this.sibilo);
    this.ar = filtro(ctx, 'bandpass', 700, .7, this.vento); laco(ctx, ruido, this.ar); this.saida = saida;
  }
  venta(f) { const t = this.ctx.currentTime; this.brisa.gain.setTargetAtTime(f * .2, t, .25); this.sibilo.frequency.setTargetAtTime(260 + 300 * f, t, .3); }
  move(v) { // v: meias-voltas por segundo
    const t = this.ctx.currentTime, k = Math.min(1, v / 1.7), r = v > .02 ? .025 : .07;
    this.atrito.gain.setTargetAtTime(k ** 1.1 * 1.1, t, r); this.vento.gain.setTargetAtTime(k ** 2 * .16, t, r);
    this.cor.frequency.setTargetAtTime(1900 + 2300 * k, t, .04); this.ar.frequency.setTargetAtTime(420 + 900 * k, t, .05);
  }
  pousa() {
    const c = this.ctx, t = c.currentTime, g = c.createGain(), s = c.createBufferSource(); s.buffer = this.ruido; g.connect(this.saida); s.connect(filtro(c, 'lowpass', entre(900, 1400), .4, g));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(entre(.16, .24), t + .018); g.gain.exponentialRampToValueAtTime(.0001, t + .24); s.start(t, Math.random() * 2, .3);
  }
}

export class Som {
  constructor() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    let ctx; try { ctx = this.ctx = new C(); } catch { return; }
    const fim = ctx.createDynamicsCompressor(); fim.threshold.value = -14; fim.connect(ctx.destination);
    this.folha = new Papel(ctx, ganho(ctx, .5, fim)); this.musica = ganho(ctx, 0, fim);
    // Toca ao abrir. Se o navegador exigir um gesto antes, começa no primeiro toque em qualquer lugar.
    const gestos = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'], tenta = () => { if (!document.hidden) ctx.resume().catch(() => {}); };
    const comeca = () => {
      if (ctx.state !== 'running') return; for (const g of gestos) removeEventListener(g, tenta, true);
      if (this.trilha) return; this.trilha = new Trilha(ctx, this.musica); const t = ctx.currentTime; for (const k in this.trilha.t) this.trilha.t[k] += t;
      this.musica.gain.setValueAtTime(0, t); this.musica.gain.linearRampToValueAtTime(.85, t + 5);
      const escreve = () => ctx.state === 'running' && this.trilha.agenda(ctx.currentTime + 4); escreve(); setInterval(escreve, 1000);
    };
    const escuta = () => { for (const g of gestos) addEventListener(g, tenta, true); };
    ctx.onstatechange = () => { comeca(); if (ctx.state !== 'running' && !document.hidden) escuta(); };
    escuta(); tenta(); comeca();
    document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : tenta());
  }
  brisa(f) { if (this.ctx?.state === 'running') this.folha.venta(f); }
  papel(v) { if (this.ctx?.state === 'running') this.folha.move(v); }
  pousa() { if (this.ctx?.state === 'running') this.folha.pousa(); }
}
