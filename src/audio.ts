import bank from './sounds.ogg?url'
import theme from './title.ogg?url'
import cues from './sounds.json'
import type { Point } from './portals'
import type { Room } from './layout'

export type Cue = keyof typeof cues
type Location = { x: number; z: number; y?: number }
type Voice = {
  source: AudioBufferSourceNode
  level: GainNode
  stereo: StereoPannerNode
  position?: Location
  room: Room
  volume: number
  pan: number
  active: boolean
}

export function spatial(listener: Point, yaw: number, position: Location) {
  const x = position.x - listener.x, z = position.z - listener.z
  const distance = Math.hypot(x, z, (position.y ?? 1) - listener.y)
  return {
    pan: 0.86 * (x * Math.cos(yaw) - z * Math.sin(yaw)) / Math.max(1.3, distance),
    gain: Math.max(0, 1 - distance / 16) / Math.max(1, distance / 2.8),
  }
}

function smooth(param: AudioParam, value: number, now: number, seconds = 0.024) {
  param.setTargetAtTime(value, now, seconds)
}

// Short, diffuse stereo reflections. The dry path keeps transients centered.
function reflections(ctx: AudioContext) {
  const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.82), ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = ir.getChannelData(channel)
    let low = 0
    for (let i = Math.floor(ctx.sampleRate * 0.012); i < data.length; i++) {
      low += (Math.random() * 2 - 1 - low) * 0.46
      data[i] = low * Math.exp(-8.6 * i / ctx.sampleRate) * 0.063
    }
  }
  return new ConvolverNode(ctx, { buffer: ir, disableNormalization: true })
}

export class Mixer {
  private buffers = new Map<Cue, AudioBuffer>()
  private voices = new Set<Voice>()
  private loops = new Map<string, Voice>()
  private ctx?: AudioContext
  private master?: GainNode
  private input?: GainNode
  private wet?: GainNode
  private suspendTimer?: number
  private playing = false
  private title = true
  private music?: { source: AudioBufferSourceNode; level: GainNode }
  private listener: Point = { x: 0, y: 1, z: 0 }
  private yaw = 0
  private room: Room = 'garage'
  private slider = document.querySelector<HTMLInputElement>('#volume')!
  private controls = document.querySelector<HTMLElement>('.volume')!
  private toggle = document.querySelector<HTMLInputElement>('#sound-toggle')!
  private readout = document.querySelector<HTMLOutputElement>('#volume-label')!
  private previous = 80
  onMute?: (message: string) => void

  constructor() {
    // Mute lasts for this play session. Restore only an audible level on launch.
    try {
      const saved = Number(localStorage.getItem('garage.volume'))
      if (saved > 0 && saved <= 100) this.previous = saved
    } catch { /* Storage is optional. */ }
    this.slider.valueAsNumber = this.previous
    this.unlock()
    void this.titleMusic()
    this.slider.oninput = () => {
      if (this.title) this.unlock()
      this.volume()
    }
    this.toggle.onchange = () => this.enable(this.toggle.checked)
    window.addEventListener('keydown', e => {
      if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey)
        this.enable(!this.toggle.checked)
      else if (this.title && !e.repeat && e.target !== this.toggle) this.unlock()
    })
    // Let the switch handle its own gesture. Resuming on pointerdown would
    // hide the suspended state from the subsequent checkbox change.
    const label = this.toggle.closest('label')!
    const resumeTitle = (event: Event) => {
      if (this.title && !label.contains(event.target as Node)) this.unlock()
    }
    window.addEventListener('pointerdown', resumeTitle)
    window.addEventListener('touchend', resumeTitle, { passive: true })
    document.addEventListener('visibilitychange', () => {
      if (this.title) this.volume()
    })
    this.volume()
  }

  private async titleMusic() {
    const ctx = this.ctx
    if (!ctx || !this.master) return
    try {
      const response = await fetch(theme)
      if (!response.ok) throw new Error('Title track unavailable')
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
      if (!this.title) return
      const level = new GainNode(ctx, { gain: 0 })
      const source = new AudioBufferSourceNode(ctx, { buffer, loop: true })
      source.connect(level).connect(this.master)
      this.music = { source, level }
      smooth(level.gain, 0.26, ctx.currentTime, 0.32)
      source.start()
    } catch (error) {
      console.warn('Title music unavailable', error)
    }
  }

  private volume() {
    const value = this.slider.valueAsNumber
    if (value) this.previous = value
    this.toggle.checked = value > 0
    this.readout.value = value ? value + '%' : 'Off'
    const audible = this.playing || (this.title && !document.hidden)
    if (this.ctx && this.master)
      smooth(this.master.gain, audible ? (value / 100) ** 1.5 : 0, this.ctx.currentTime, 0.012)
    try {
      localStorage.setItem('garage.volume', String(this.previous))
    } catch { /* Private browsing. */ }
  }

  private enable(enabled: boolean) {
    const waitingForGesture = this.title && this.ctx?.state === 'suspended'
    if (this.title) this.unlock()
    this.slider.valueAsNumber = enabled || waitingForGesture ? this.previous : 0
    this.volume()
    if (this.playing) this.onMute?.(this.slider.valueAsNumber ? 'Sound ' + this.readout.value : 'Sound muted')
  }

  async load() {
    try {
      const response = await fetch(bank)
      if (!response.ok) throw new Error('Sound bank unavailable')
      const decoder = new OfflineAudioContext(1, 1, 48000)
      const pcm = await decoder.decodeAudioData(await response.arrayBuffer())
      // Independent buffers let pitched loops wrap exactly at the sample seam.
      for (const name of Object.keys(cues) as Cue[]) {
        const [start, length] = cues[name]
        const clip = decoder.createBuffer(1, Math.round(length * pcm.sampleRate), pcm.sampleRate)
        pcm.copyFromChannel(clip.getChannelData(0), 0, Math.round(start * pcm.sampleRate))
        this.buffers.set(name, clip)
      }
    } catch (error) {
      console.warn('Playing without sound', error)
    }
  }

  // Browsers may keep the title suspended until the first user gesture.
  unlock() {
    window.clearTimeout(this.suspendTimer)
    try {
      if (!this.ctx) {
        const ctx = new AudioContext({ latencyHint: 'interactive' })
        const input = ctx.createGain()
        const master = new GainNode(ctx, { gain: 0 })
        const wet = new GainNode(ctx, { gain: 0.13 })
        const compressor = new DynamicsCompressorNode(ctx, {
          threshold: -10, knee: 8, ratio: 8, attack: 0.003, release: 0.17,
        })
        const warmth = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 3100, gain: -3 })
        input.connect(warmth).connect(compressor).connect(new GainNode(ctx, { gain: 0.66 })).connect(master)
        master.connect(ctx.destination)
        input.connect(reflections(ctx)).connect(wet).connect(compressor)
        this.ctx = ctx
        this.input = input
        this.master = master
        this.wet = wet
      }
      if (this.ctx.state !== 'running')
        void this.ctx.resume().catch(error => console.warn('Audio suspended', error))
    } catch (error) {
      console.warn('Audio output unavailable', error)
    }
  }

  play(active: boolean) {
    if (active && this.title) {
      this.title = false
      if (this.ctx && this.music) {
        smooth(this.music.level.gain, 0, this.ctx.currentTime, 0.21)
        this.music.source.stop(this.ctx.currentTime + 1.5)
        this.music = undefined
      }
    }
    this.controls.hidden = !this.title
    this.playing = active
    this.volume()
    if (!active && this.ctx && !this.title) {
      // Fade before suspending so even a mid-action pause is click-free.
      this.suspendTimer = window.setTimeout(() => {
        if (!this.playing) void this.ctx?.suspend()
      }, 80)
    }
  }

  listen(room: Room, listener: Point, yaw: number, outdoors: boolean) {
    this.room = room
    this.listener = listener
    this.yaw = yaw
    if (this.ctx && this.wet)
      smooth(this.wet.gain, outdoors ? 0.032 : room === 'lab' ? 0.28 : 0.14, this.ctx.currentTime, 0.12)
  }

  private place(voice: Voice, initial: boolean) {
    const { level, stereo, position, volume, pan, room } = voice
    const location = position && spatial(this.listener, this.yaw, position)
    const gain = position && room !== this.room ? 0 : volume * (location?.gain ?? 1)
    const balance = location?.pan ?? pan
    if (initial) {
      level.gain.value = voice.source.loop ? 0 : gain
      stereo.pan.value = balance
    } else {
      const now = level.context.currentTime
      smooth(level.gain, gain, now)
      smooth(stereo.pan, balance, now)
    }
  }

  private start(name: Cue, loop: boolean, volume: number, rate: number, position?: Location, pan = 0) {
    const ctx = this.ctx, buffer = this.buffers.get(name)
    if (!ctx || !buffer || !this.playing || !this.input) return
    const source = new AudioBufferSourceNode(ctx, { buffer, loop, playbackRate: rate })
    const level = ctx.createGain(), stereo = ctx.createStereoPanner()
    const voice = { source, stereo, level, volume, position, pan, room: this.room, active: true }
    source.connect(level).connect(stereo).connect(this.input)
    this.place(voice, true)
    this.voices.add(voice)
    source.onended = () => {
      this.voices.delete(voice)
      stereo.disconnect()
    }
    source.start()
    return voice
  }

  cue(name: Cue, volume: number, rate = 1, position?: Location, pan = 0) {
    if (position && !spatial(this.listener, this.yaw, position).gain) return
    this.start(name, false, volume, rate, position, pan)
  }

  // Each audible emitter claims its loop once per frame. Leaving a room,
  // stopping a tool or replacing a portal automatically retires old loops.
  loop(id: string, name: Cue, volume: number, rate = 1, position?: Location, pan = 0) {
    if (volume < 0.001 || (position && spatial(this.listener, this.yaw, position).gain * volume < 0.001)) return
    let voice = this.loops.get(id)
    if (!voice) {
      voice = this.start(name, true, volume, rate, position, pan)
      if (!voice) return
      this.loops.set(id, voice)
    }
    voice.active = true
    voice.position = position
    voice.room = this.room
    voice.volume = volume
    smooth(voice.source.playbackRate, rate, voice.source.context.currentTime, 0.04)
  }

  finishFrame() {
    if (!this.ctx) return
    const now = this.ctx.currentTime
    for (const [id, voice] of this.loops) {
      if (!voice.active) {
        this.loops.delete(id)
        voice.volume = 0
        voice.source.stop(now + 0.14)
      }
      voice.active = false
    }
    for (const voice of this.voices) this.place(voice, false)
  }
}
