// Positional sound is mixed in listener coordinates. The listener looks down -Z.
export function audio(DATA) {
  let ctx, master, intro, muted = false, generation = 0
  let foot = 1, previous = 0, torch = 1, nextFar = 9, nextFly = 0
  let state = { mode: 'title' }
  const clips = new Map(), loops = new Map()
  const vary = () => .94 + Math.random() * .12
  const smooth = (param, value, speed = .08) => {
    if (param.target === value) return
    param.target = value
    param.setTargetAtTime(value, ctx.currentTime, speed)
  }

  function load(id) {
    if (!clips.has(id)) {
      const url = DATA[id + '.mp3'] || DATA[id + '.wav']
      if (!url) return Promise.resolve(null)
      const bytes = Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0))
      clips.set(id, ctx.decodeAudioData(bytes.buffer).catch(() => null))
    }
    return clips.get(id)
  }

  function start() {
    if (!ctx) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Audio) return
      ctx = new Audio()
      master = ctx.createGain()
      master.gain.value = muted ? 0 : 1
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -8
      limiter.knee.value = 6
      master.connect(limiter).connect(ctx.destination)
      load('ward')
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }

  function voice(buffer, volume, rate, pan, delay, loop = false) {
    const source = ctx.createBufferSource(), gain = ctx.createGain(), stereo = ctx.createStereoPanner()
    source.buffer = buffer
    source.loop = loop
    source.playbackRate.value = rate
    gain.gain.value = volume
    stereo.pan.value = pan
    source.connect(gain).connect(stereo).connect(master)
    source.start(ctx.currentTime + delay)
    return { source, gain: gain.gain, pan: stereo.pan }
  }

  function shot(id, volume, rate = 1, pan = 0, delay = 0, sweep) {
    if (!ctx) return
    const token = generation
    load(id).then(buffer => {
      if (!buffer || (id === 'ward' && token !== generation)) return
      const v = voice(buffer, volume, rate, pan, delay)
      if (id === 'ward') intro = v
      if (sweep !== undefined) {
        v.pan.setValueAtTime(pan, ctx.currentTime + delay)
        v.pan.linearRampToValueAtTime(sweep, ctx.currentTime + delay + buffer.duration / rate)
      }
    })
  }

  function stopIntro() {
    generation++
    if (intro) {
      smooth(intro.gain, 0, .012)
      intro.source.stop(ctx.currentTime + .06)
      intro = null
    }
  }

  function position(x, z) {
    const dx = x - (state.x || 0), dz = z - (state.z || 0), yaw = state.yaw || 0
    const distance = Math.hypot(dx, dz)
    const pan = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(distance, 1)
    return { distance, pan: pan * .88 }
  }

  function play(name, volume = 1) {
    const cue = (id, level, ...args) => shot(id, level * volume, ...args)
    switch (name) {
      case 'intro': stopIntro(); cue('ward', 1); break
      case 'paper': cue('paper', .51, vary()); break
      case 'door': cue('dooropen1', .65, vary()); cue('doorclose1', .38, vary(), -.15, 1.65); break
      case 'torch': cue('torch' + torch, .8); torch = 3 - torch; break
      case 'clue': cue('pick', .65, vary()); cue('toll', .105, 1.42, 0, .14); break
      case 'bell': {
        const { pan } = position(0, state.area === 'town' ? -23 : -17)
        cue('toll', .63, .77, pan)
        cue('toll', .155, .76, -pan, .34)
        break
      }
      case 'fright': cue('slam1', .74, .59); cue('gasp1', .72, vary(), 0, .13); break
      case 'end': cue('storm', .55, .65); cue('toll', .66, .43, 0, .47); break
      case 'bus': cue('jeep', .49, .96, -.64, 0, .7); break
      case 'whisper': cue('exhale1', .55, .88, -.8, 0, .7); cue('exhale2', .27, .73, .7, .67, -.6); break
      case 'ritual': cue('far4', .75, .62); cue('toll', .6, .54, -.4, .52); cue('exhale2', .48, .55, .6, 2.2, -.55); break
      case 'thunder': cue('storm', .69, vary()); break
      case 'knock': for (const delay of [0, .21, .53]) cue('wood3', .85, .72 * vary(), .1, delay); break
      case 'arrest': cue('chainclink1', .8); cue('bolt1', .95, 1.1, 0, .25); break
    }
  }

  function step(surface) {
    const [id, count, level] = surface === 'wood' ? ['wood', 5, .47]
      : surface === 'dirt' ? ['soil', 3, .8] : ['stone', 6, .67]
    previous = 1 + (previous + Math.floor(Math.random() * (count - 1))) % count
    foot *= -1
    shot(id + previous, level * vary(), vary(), foot * .12)
    shot(foot > 0 ? 'cloth1' : 'cloth2', .12, vary(), foot * .18, .07)
  }

  // Load a loop only on first approach. Keep the requested mix current while decoding.
  function bed(id, level, pan = 0, rate = 1) {
    let v = loops.get(id)
    if (!v) {
      if (!level) return
      v = {}
      loops.set(id, v)
      load(id).then(buffer => {
        if (buffer) Object.assign(v, voice(buffer, 0, rate, pan, 0, true))
      })
    }
    if (!v.source) return
    smooth(v.gain, level, id === 'lament' && state.mode === 'intro' ? .09 : .35)
    smooth(v.pan, pan)
    smooth(v.source.playbackRate, rate)
  }

  function update(dt, frame) {
    state = frame
    if (!ctx) return
    const { mode, area, night = 0, danger = 0 } = frame
    const playing = mode === 'play' || mode === 'ritual'
    const outdoors = playing && area !== 'station'
    const town = outdoors && area === 'town', village = outdoors && area === 'village'
    const threat = playing ? Math.max(danger, mode === 'ritual' ? .9 : 0) : 0
    const title = mode === 'title' || mode === 'end'
    const {distance: pub, pan: pubPan} = position(5, 3)
    const {distance: mill, pan: millPan} = position(-7, -1)
    const {pan: yardPan} = position(-17, 0)
    bed('lament', title ? .67 : mode === 'intro' ? .13 : 0)
    bed('room', mode === 'intro' || (playing && !outdoors) ? .18 : 0)
    bed('street', outdoors ? .33 - threat * .18 : title ? .2 : .055)
    bed('dawn', outdoors ? (1 - night) * (1 - threat) * (town ? .26 : .48) : 0)
    bed('forest', outdoors ? night * (village ? .45 : .21) : 0)
    bed('taproom', town ? .62 * Math.max(0, 1 - pub / 13) ** 2 : 0, pubPan)
    bed('wheel', village ? .8 * Math.max(0, 1 - mill / 20) ** 2 : 0, millPan)
    bed('heart', threat * threat * .48, 0, .88 + threat * .48)
    bed('flyfew', mode === 'play' ? threat * .49 : 0, town ? yardPan : 0)
    if (!outdoors) return
    nextFly -= dt
    if (mode === 'play' && threat > .64 && nextFly <= 0) {
      shot('flypass1', .28, vary(), .83, 0, -.83)
      nextFly = 9 + Math.random() * 12
    }
    nextFar -= dt
    if (nextFar <= 0) {
      const index = 1 + Math.floor(Math.random() * 4)
      const point = town ? [[-17,0],[5,3],[4,-13],[0,-23]] : [[15,-3],[-8,4],[-7,-1],[0,-17]]
      const { pan } = position(...point[index-1])
      shot('far' + index, .32, vary(), pan)
      if (night > .5 && index === 2) shot('floorboard1', .38, .82, -pan, 2)
      nextFar = 14 + Math.random() * 21
    }
  }
  function mute(value) {
    muted = value
    if (ctx) smooth(master.gain, muted ? 0 : 1, .015)
  }
  return { start, play, step, update, mute, stopIntro }
}
