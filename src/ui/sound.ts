let audio: AudioContext | undefined
export function beep(on: boolean, confirm = false) {
  if (!on || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  const ctx = audio,
    t = ctx.currentTime
  const osc = ctx.createOscillator(),
    vol = ctx.createGain()
  osc.type = 'square'
  osc.frequency.setValueAtTime(confirm ? 440 : 330, t)
  osc.frequency.setValueAtTime(confirm ? 660 : 494, t + 0.045)
  vol.gain.setValueAtTime(0.035, t)
  vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
  osc.connect(vol).connect(ctx.destination)
  osc.start()
  osc.stop(t + 0.14)
}
