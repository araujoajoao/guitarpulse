/*
   GuitarPulse — envelope da escuta (AudioWorklet)
   Roda no processo de áudio do navegador: mede volume (RMS) e rajada de agudos (1ª diferença)
   de TODAS as amostras, em blocos de 256, com a hora exata de cada bloco. Não perde amostras
   quando a página trava e não para quando a aba fica em segundo plano.
   Envia lotes de [t, rms, agudos, t, rms, agudos, ...] para js/string-listener.js.
*/
const BLOCK = 256;

class GPEnvelope extends AudioWorkletProcessor {
  constructor() {
    super();
    this.acc = 0; this.hacc = 0; this.n = 0; this.prev = 0;
    this.out = [];
    // um lote a cada ~16 ms: mesma cadência da análise por quadro de tela
    this.perPost = Math.max(1, Math.round(sampleRate * 0.016 / BLOCK));
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch) {
      for (let i = 0; i < ch.length; i++) {
        const v = ch[i];
        this.acc += v * v;
        const d = v - this.prev;
        this.hacc += d * d;
        this.prev = v;
        if (++this.n === BLOCK) {
          this.out.push((currentFrame + i + 1) / sampleRate, Math.sqrt(this.acc / BLOCK), Math.sqrt(this.hacc / BLOCK));
          this.acc = 0; this.hacc = 0; this.n = 0;
        }
      }
    }
    if (this.out.length >= this.perPost * 3) {
      const batch = new Float64Array(this.out);
      this.out = [];
      this.port.postMessage(batch, [batch.buffer]);
    }
    return true;
  }
}

registerProcessor('gp-envelope', GPEnvelope);
