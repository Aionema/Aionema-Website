// An original eight-bar music-box theme. Create audio only after an explicit click.
const en = document.documentElement.lang === 'en';
const sound = document.querySelector<HTMLButtonElement>('.sound')!;
const chords = [
  [50, 57, 64, 66, 73], [45, 52, 59, 61, 69], [47, 54, 61, 62, 69], [43, 50, 57, 59, 66],
  [50, 57, 61, 66, 69], [49, 52, 57, 64, 71], [43, 50, 57, 59, 66], [45, 52, 57, 62, 64],
];
const melody = [[78,81,76], [73,0,71], [74,78,73], [71,0,69], [76,78,81], [85,81,76], [78,74,71], [73,0,76]];
let context: AudioContext | undefined;
let timer = 0;
let bar = 0;
let next = 0;

function schedule(ctx: AudioContext) {
  if (next < ctx.currentTime) next = ctx.currentTime + .04;
  if (next < ctx.currentTime + 1) {
    const play = (key: number, offset: number, gain: number, attack: number, length: number) => {
      if (!key) return;
      const at = next + offset;
      const tone = ctx.createOscillator();
      tone.frequency.value = 440 * 2 ** ((key - 69) / 12);
      const volume = ctx.createGain();
      volume.gain.setValueAtTime(0, at);
      volume.gain.linearRampToValueAtTime(gain, at + attack);
      volume.gain.exponentialRampToValueAtTime(.0001, at + length);
      tone.connect(volume).connect(ctx.destination);
      tone.start(at);
      tone.stop(at + length);
    };
    chords[bar].forEach((key, i) => play(key, i * .16, .038, .56, 6.4));
    melody[bar].forEach((key, i) => play(key, .35 + i * .8, .03, .04, 3.8));
    bar = (bar + 1) % chords.length;
    next += 3.2;
  }
}

function stop() {
  window.clearInterval(timer);
  void context?.close();
  context = undefined;
  sound.setAttribute('aria-pressed', 'false');
  sound.title = en ? 'Play music' : '播放背景音乐';
}

if (!window.AudioContext) sound.hidden = true;
sound.addEventListener('click', async () => {
  if (context) return stop();
  try {
    const ctx = context = new AudioContext();
    await ctx.resume();
    if (context !== ctx) return;
    next = ctx.currentTime + .04;
    schedule(ctx);
    timer = window.setInterval(() => schedule(ctx), 500);
    sound.setAttribute('aria-pressed', 'true');
    sound.title = en ? 'Stop music' : '关闭背景音乐';
  } catch {
    stop();
    sound.title = en ? 'Audio unavailable. Try again.' : '当前无法播放，点击重试';
  }
});
window.addEventListener('pagehide', stop);
