// Three short original arrangements. Render locally on first play, then reuse the buffer.
;(() => {
  const duration = 18, rate = 24000
  const cache = []
  let context, current

  // Each bar contains a bass note, the chord voicing, and [beat, MIDI note, length] phrases.
  const scores = [
    [
      [38,[54,57,61,64], [[0,69,1.4],[1.5,73,.45],[2,76,.9]]],
      [35,[54,57,62], [[0,78,1.85],[2,76,.48],[2.5,74,.5]]],
      [40,[55,59,62,66], [[0,71,1.5],[1.5,67,.45],[2,71,.9]]],
      [33,[55,59,61,66], [[0,73,2],[2,69,.9]]],
      [42,[57,62,66], [[0,74,1.45],[1.5,76,.46],[2,78,.95]]],
      [43,[59,62,66,69], [[0,83,1.8],[2,81,.5],[2.5,78,.45]]],
      [33,[55,57,61,64], [[0,76,1.3],[1.5,73,.45],[2,69,.97]]],
      [38,[54,57,59,64], [[0,74,3.8]]]
    ], [
      [41,[52,57,60,67], [[.5,72,.72],[1.25,69,.48],[2,67,.5],[2.75,69,1]]],
      [38,[54,60,63,69], [[0,66,.5],[.75,69,.6],[1.5,72,1.45],[3,69,.8]]],
      [43,[53,58,62,69], [[.5,74,.72],[1.25,70,.46],[2,69,.52],[2.75,70,1]]],
      [36,[52,58,62,69], [[0,67,1],[1.5,64,1.2],[3,67,.4],[3.5,69,.44]]],
      [33,[55,60,64,71], [[0,72,1.2],[1.5,76,.6],[2.5,74,.5],[3.25,72,.64]]],
      [32,[54,60,65,70], [[0,70,.6],[.75,72,1.3],[2.5,68,.6],[3.5,66,.4]]],
      [43,[53,58,62,69], [[0,67,.75],[1,70,.52],[1.75,69,1],[3,67,.55]]],
      [41,[53,57,62,67], [[0,65,3.4],[.5,72,2.4]]]
    ], [
      [40,[55,59,62,66], [[.5,71,.38],[1,74,.37],[1.75,76,.8],[3,74,.48]]],
      [33,[55,61,66], [[0,73,.7],[1,69,.38],[1.5,71,.5],[2.5,69,.38],[3.5,66,.33]]],
      [38,[54,57,61,64], [[.5,69,.4],[1,73,.36],[1.75,78,.84],[3,76,.51]]],
      [35,[51,57,62], [[0,71,.68],[1.5,74,.38],[2,75,.38],[2.75,78,.88]]],
      [40,[55,59,62,66], [[0,79,.78],[1,78,.38],[1.75,76,.8],[3,74,.48]]],
      [33,[55,61,66], [[0,73,.7],[1,69,.38],[1.5,71,.49],[2.5,73,.38],[3.5,76,.38]]],
      [43,[54,59,62,69], [[0,78,.7],[1,76,.4],[1.75,74,.66],[2.5,71,.5],[3.5,74,.34]]],
      [40,[55,59,62,66], [[0,76,2.8]]]
    ]
  ]

  function render(index) {
    const beat = 60 / [84,112,116][index]
    const buffer = context.createBuffer(2, rate * duration, rate)
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1)
    const sample = t => Math.round(t * beat * rate)
    const tau = 2 * Math.PI
    // Fundamental, overtones and a quiet second string. High partials fade faster.
    const piano = [1,.37,.15,.06], nylon = [1,.47,.12,.08], bass = [1,.4,.15]
    const keys = [1,.16,.12,.02], clav = [1,.51,.28,.18]
    function note(voice, key, time, length, volume, pan = 0) {
      const start = sample(time), count = Math.min(sample(length), left.length - start)
      const hz = 440 * 2 ** ((key - 69) / 12)
      const attack = voice === keys ? 340 : 105
      const tail = Math.min(1200, count / 3)
      for (let h = 0; h <= voice.length; h++) {
        const twin = h === voice.length
        if (twin && voice === bass) break
        const step = tau * hz / rate * (twin ? 1.003 : h + 1 + .00025 * h * h)
        const decay = Math.exp(-(voice === piano || voice === nylon ? 2.8 : 1.5) *
          (twin ? 1 : 1 + .65 * h) / count)
        const balance = twin ? -pan : pan
        // Damped oscillator recurrence avoids evaluating sin() for every partial/sample.
        const pole = 2 * decay * Math.cos(step), square = decay * decay
        let last = 0, wave = volume * (twin ? .27 : voice[h]) * Math.sin(step)
        for (let i = 0; i < count; i++) {
          const v = wave * Math.min(1, i / attack, (count - i) / tail)
          left[start+i] += v * (1 - balance)
          right[start+i] += v * (1 + balance)
          const next = pole * wave - square * last
          last = wave
          wave = next
        }
      }
    }

    function drum(time, type, volume) {
      const start = sample(time), kick = type === 'kick', snare = type === 'snare'
      const len = kick ? 6800 : snare ? 4700 : 2100
      let phase = 0, last = 0, filtered = 0
      for (let i = 0; i < len; i++) {
        const t = i / rate, noise = Math.random() - .5
        phase += tau / rate * (kick ? 48 + 106 * Math.exp(-44*t) : 184)
        filtered += .53 * (noise - filtered)
        const signal = kick ? Math.sin(phase) : snare ?
          1.4 * filtered + .24 * Math.sin(phase) : noise - last
        const v = signal * volume * Math.min(1, i / 56) * Math.exp(-7*i/len)
        left[start+i] += v
        right[start+i] += v
        last = noise
      }
    }
    scores[index].forEach(([root, chord, melody], bar) => {
      const time = bar * (index ? 4 : 3)
      const strum = (at, length, voice, volume) => chord.forEach((key,i) =>
        note(voice, key, time + at + i*.012, length, volume, -.3 + .14*i))
      melody.forEach(([at,key,len]) =>
        note(index ? keys : piano, key, time + at + .028, len + .32, .39, .13))
      if (bar === 7) {
        note(index ? bass : piano, root, time, 4, .45)
        strum(0,4,index ? keys : piano,.17)
        if (index) drum(time,'kick',.4)
      } else if (index === 0) {
        note(piano,root,time,2.7,.44,-.15)
        note(piano,root+7,time+.49,1.45,.16,-.22)
        strum(1,1.35,piano,.14)
        strum(2,1.19,piano,.1)
      } else if (index === 1) {
        for (const at of [0,2]) {
          note(bass,at ? root+7 : root,time+at,1.42,.39)
          note(bass,at ? root+7 : root,time+at+1.5,.4,.21)
          drum(time+at,'kick',.28)
        }
        for (const at of bar%2 ? [.5,1.5,3] : [0,1.5,2.5,3.5]) strum(at,.76,nylon,.16)
        for (let i=0;i<8;i++) drum(time+i*.5,'hat',i%2 ? .051 : .029)
        drum(time+1,'snare',.093)
        drum(time+3.5,'snare',.084)
      } else {
        for (const at of [0,1,2,3]) {
          drum(time+at,'kick',.56)
          drum(time+at+.5,'hat',.14)
          if (at%2) drum(time+at,'snare',.37)
        }
        for (const [at,step,len] of [[0,0,.62],[.75,12,.33],[1.5,7,.4],[2,0,.42],[2.75,12,.5],[3.5,7,.41]])
          note(bass, root+step, time+at, len, .45)
        for (const at of [.5,1.25,2.5,3.25,3.5]) strum(at,.29,clav,.13)
      }
    })
    // Cross-channel reflections, gentle limiting and a silent tail.
    for (let i=0; i<left.length; i++) {
      if (i>1643) left[i] += right[i-1643] * .18
      if (i>2441) right[i] += left[i-2441] * .19
    }
    for (const channel of [left,right]) {
      for (let i=0;i<channel.length;i++)
        channel[i] = .34 * Math.tanh(channel[i]) * Math.min(1,(channel.length-i)/rate)
    }
    return buffer
  }

  function stop() {
    if (!current) return
    const { source, gain } = current
    current = null
    const now = context.currentTime
    gain.gain.setTargetAtTime(0, now, .005)
    source.stop(now + .03)
  }
  function play(index, onEnd) {
    if (!scores[index]) throw new RangeError('Unknown track')
    stop()
    context ||= new AudioContext()
    if (context.state !== 'running') context.resume()
    const gain = context.createGain(), source = context.createBufferSource()
    source.buffer = cache[index] ||= render(index)
    source.connect(gain).connect(context.destination)
    current = { source, gain }
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      if (current?.source !== source) return
      current = null
      onEnd?.()
    }
    source.start()
  }
  window.recordPlayer = { play, stop, duration }
  window.addEventListener('pagehide',stop)
})()
