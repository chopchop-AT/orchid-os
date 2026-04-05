(function () {
  'use strict';

  // ===== 1. CONSTANTS =====

  const CIRCUMFERENCE = 2 * Math.PI * 90; // SVG timer ring

  const STORAGE = {
    recoveries: 'orchid_recoveries',
    dmn: 'orchid_dmn_sessions',
    favs: 'orchid_sensory_favorites',
    rituals: 'orchid_rituals',
    streak: 'orchid_streak',
    settings: 'orchid_settings',
  };

  const RECOVERY_TYPES = {
    breathing:  { name: '呼吸法', icon: '🫁', duration: 120, desc: '4-4-4-2のボックス呼吸で副交感神経を活性化します。目を閉じて、ガイドに従ってください。' },
    eye_rest:   { name: '目を休める', icon: '👁️', duration: 60, desc: '遠くを見るか、目を閉じて休ませましょう。視覚情報を遮断することで脳のCPUを解放します。' },
    stretch:    { name: 'ストレッチ', icon: '🧘', duration: 300, desc: '腰と身体をゆっくり伸ばしましょう。Orchidの身体基盤を守る大切な時間です。' },
    music:      { name: '音楽リセット', icon: '🎵', duration: 180, desc: '感覚ライブラリからサウンドを再生します。耳からの回復を受け取ってください。' },
    walk:       { name: '歩く', icon: '🚶', duration: 300, desc: '席を立って歩きましょう。歩くことは根源的な回復行為です。ATの精神で。' },
    hydrate:    { name: '水分補給', icon: '💧', duration: 30, desc: 'コップ一杯の水を飲みましょう。シンプルだけど効果的。' },
  };

  const STRETCH_STEPS = [
    { name: '腸腰筋リリース', desc: '片膝立ちで前に重心を移動。30秒×左右', time: 60 },
    { name: 'ハムストリング', desc: '仰向けで片脚を伸ばす。30秒×左右', time: 60 },
    { name: '梨状筋リリース', desc: '仰向けで足を反対の膝に乗せる。30秒×左右', time: 60 },
    { name: '胸椎モビリティ', desc: 'タオルを背中に当てて胸を開く。20秒×2-3ポジション', time: 60 },
    { name: '4-8呼吸', desc: '4秒吸って8秒吐く。目を閉じて。2分間', time: 120 },
  ];

  const BREATHING_PHASES = [
    { name: '吸う', duration: 4, cls: 'inhale' },
    { name: '止める', duration: 4, cls: 'hold' },
    { name: '吐く', duration: 4, cls: 'exhale' },
    { name: '止める', duration: 2, cls: 'rest' },
  ];

  const SENSORY_CATALOG = [
    { id: 'rain', name: '雨音', icon: '🌧️', type: 'builtin', category: 'nature', states: ['depleted', 'recovering'], desc: '自然 · 枯渇/回復向け' },
    { id: 'ocean', name: '波の音', icon: '🌊', type: 'builtin', category: 'nature', states: ['depleted', 'recovering'], desc: '自然 · 枯渇/回復向け' },
    { id: 'forest', name: '森', icon: '🌲', type: 'builtin', category: 'nature', states: ['recovering', 'stable'], desc: '自然 · 回復/安定向け' },
    { id: 'white', name: 'ホワイトノイズ', icon: '⚪', type: 'builtin', category: 'noise', states: ['depleted'], desc: 'ノイズ · 枯渇向け' },
    { id: 'pink', name: 'ピンクノイズ', icon: '🩷', type: 'builtin', category: 'noise', states: ['recovering'], desc: 'ノイズ · 回復向け' },
    { id: 'brown', name: 'ブラウンノイズ', icon: '🟤', type: 'builtin', category: 'noise', states: ['transition'], desc: 'ノイズ · 移行向け' },
    { id: 'breath_box', name: '呼吸ガイド 4-4-4-2', icon: '🫁', type: 'builtin', category: 'guide', states: ['recovering', 'transition'], desc: 'ガイド · 回復/移行向け' },
    { id: 'breath_relax', name: '呼吸ガイド 4-7-8', icon: '😴', type: 'builtin', category: 'guide', states: ['transition'], desc: 'ガイド · 就寝前向け' },
    { id: 'silence', name: '静寂（タイマーのみ）', icon: '🤫', type: 'builtin', category: 'silence', states: ['stable'], desc: '無音 · 安定向け' },
    { id: 'ext_sakanaction_1', name: 'Sakanaction - グッドバイ', icon: '🎸', type: 'external', url: 'https://open.spotify.com/track/4hZzC0yIFiJ4FKFnIqrN8N', states: ['stable'], desc: 'Spotify · 安定向け' },
    { id: 'ext_sakanaction_2', name: 'Sakanaction - ミュージック', icon: '🎸', type: 'external', url: 'https://open.spotify.com/track/1s5gXRn0pHGxkWZ8WShWoR', states: ['stable'], desc: 'Spotify · 安定向け' },
    { id: 'ext_sakanaction_3', name: 'Sakanaction - 夜の踊り子', icon: '🎸', type: 'external', url: 'https://open.spotify.com/track/60a0Rd6pjrkxjPbaKzXjfq', states: ['stable'], desc: 'Spotify · 安定向け' },
    { id: 'ext_underworld_1', name: 'Underworld - Two Months Off', icon: '🎧', type: 'external', url: 'https://open.spotify.com/track/5cMgGlA1xGyeAB2ctYlRtA', states: ['recovering'], desc: 'Spotify · 回復向け' },
    { id: 'ext_underworld_2', name: 'Underworld - Dark & Long', icon: '🎧', type: 'external', url: 'https://open.spotify.com/track/3edLGuhqxOBbkVMYoJ1T7p', states: ['recovering'], desc: 'Spotify · 回復向け' },
  ];

  const GOOD_THINGS_PLACEHOLDERS = [
    '生徒が笑った', '空が青かった', '由香の料理が美味しかった',
    '同僚との良い会話', '新しい発見があった', 'コーヒーが美味しかった',
    '子どもが元気だった', '授業がうまくいった', '音楽を楽しめた',
    '健康に過ごせた', '本を読めた', '散歩できた',
  ];

  const DMN_PRESETS = {
    bath:     { label: '入浴モード', times: [20, 25, 30], defaultSound: 'rain', goodThings: true },
    commute:  { label: '通勤モード', times: [15, 30, 45, 60], defaultSound: 'brown', goodThings: false },
    presleep: { label: '就寝前モード', times: [10, 15, 20], defaultSound: 'breath_relax', goodThings: false },
  };

  // ===== 2. DOM CACHE =====

  const screens = {};
  const els = {};

  function cacheDom() {
    ['home', 'recovery', 'dmn', 'sensory', 'ritual'].forEach(s => {
      screens[s] = document.getElementById('screen-' + s);
    });
    // Home
    els.homeDate = document.getElementById('home-date');
    els.homeGreeting = document.getElementById('home-greeting');
    els.homeRecoveryCount = document.getElementById('home-recovery-count');
    els.homeDmnCount = document.getElementById('home-dmn-count');
    els.homeStreak = document.getElementById('home-streak');
    els.homeReminder = document.getElementById('home-reminder');
    els.homeRecentList = document.getElementById('home-recent-list');
    // Recovery
    els.recoveryAssess = document.getElementById('recovery-assess');
    els.recoveryPrescription = document.getElementById('recovery-prescription');
    els.recoverySession = document.getElementById('recovery-session');
    els.recoveryComplete = document.getElementById('recovery-complete');
    els.recoveryRing = document.getElementById('recovery-ring');
    els.recoveryTimerTime = document.getElementById('recovery-timer-time');
    els.recoveryTimerLabel = document.getElementById('recovery-timer-label');
    els.recoveryBreathing = document.getElementById('recovery-breathing');
    els.breathingCircle = document.getElementById('breathing-circle');
    els.breathingText = document.getElementById('breathing-text');
    els.recoveryStretch = document.getElementById('recovery-stretch');
    // DMN
    els.dmnModes = document.getElementById('dmn-modes');
    els.dmnConfig = document.getElementById('dmn-config');
    els.dmnSession = document.getElementById('dmn-session');
    els.dmnGoodthings = document.getElementById('dmn-goodthings');
    els.dmnComplete = document.getElementById('dmn-complete');
    els.dmnConfigTitle = document.getElementById('dmn-config-title');
    els.dmnTimeOptions = document.getElementById('dmn-time-options');
    els.dmnSoundSelect = document.getElementById('dmn-sound-select');
    els.dmnGoodthingsToggle = document.getElementById('dmn-goodthings-toggle');
    els.dmnGoodthingsToggleWrap = document.getElementById('dmn-goodthings-toggle-wrap');
    els.dmnSessionTimer = document.getElementById('dmn-session-timer');
    els.dmnSoundName = document.getElementById('dmn-sound-name');
    els.dmnControls = document.getElementById('dmn-controls');
    // Sensory
    els.sensoryCatalog = document.getElementById('sensory-catalog');
    els.sensoryFilters = document.getElementById('sensory-filters');
    els.sensoryPlayer = document.getElementById('sensory-player');
    els.sensoryBrowse = document.getElementById('sensory-browse');
    els.playerWave = document.getElementById('player-wave');
    els.playerName = document.getElementById('player-name');
    els.playerTimer = document.getElementById('player-timer');
    els.playerToggle = document.getElementById('player-toggle');
    els.playerVolume = document.getElementById('player-volume');
    // Ritual
    els.ritualEntry = document.getElementById('ritual-entry');
    els.ritualStep1 = document.getElementById('ritual-step1');
    els.ritualStep2 = document.getElementById('ritual-step2');
    els.ritualStep3 = document.getElementById('ritual-step3');
    els.ritualStep4 = document.getElementById('ritual-step4');
    els.ritualStreakDisplay = document.getElementById('ritual-streak-display');
    els.ritualFinalStreak = document.getElementById('ritual-final-streak');
    els.ritualDate = document.getElementById('ritual-date');
    els.ritualSessionTimer = document.getElementById('ritual-session-timer');
  }

  // ===== 3. STORAGE =====

  function getJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch { return fallback; }
  }
  function setJSON(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  function getTodayStr() {
    const d = new Date(Date.now() - 4 * 3600000);
    return d.toISOString().slice(0, 10);
  }

  function getTimeStr() {
    const d = new Date();
    return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
  }

  // ===== 4. NAVIGATION =====

  let currentScreen = 'home';

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.screen === name);
    });
    currentScreen = name;
    if (name === 'home') updateHome();
    if (name === 'recovery') resetRecovery();
    if (name === 'dmn') resetDMN();
    if (name === 'sensory') renderSensoryCatalog('all');
    if (name === 'ritual') resetRitual();
  }

  // ===== 5. TIMER ENGINE =====

  let timerInterval = null;
  let timerStartTime = null;
  let timerDuration = 0;
  let timerOnTick = null;
  let timerOnComplete = null;
  let timerPaused = false;
  let timerElapsedBeforePause = 0;

  function startTimer(duration, ringEl, timeEl, onTick, onComplete) {
    stopTimer();
    timerDuration = duration;
    timerStartTime = Date.now();
    timerOnTick = onTick;
    timerOnComplete = onComplete;
    timerPaused = false;
    timerElapsedBeforePause = 0;
    if (ringEl) ringEl.style.strokeDasharray = CIRCUMFERENCE;

    timerInterval = setInterval(() => {
      const elapsed = timerElapsedBeforePause + (Date.now() - timerStartTime) / 1000;
      const remaining = Math.max(0, duration - elapsed);
      const mins = Math.floor(remaining / 60);
      const secs = Math.floor(remaining % 60);
      if (timeEl) timeEl.textContent = mins + ':' + secs.toString().padStart(2, '0');
      if (ringEl) {
        const progress = elapsed / duration;
        ringEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
      }
      if (onTick) onTick(remaining, elapsed);
      if (remaining <= 0) {
        stopTimer();
        if (onComplete) onComplete();
      }
    }, 250);
  }

  function stopTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
  }

  function pauseTimer() {
    if (!timerInterval || timerPaused) return;
    timerPaused = true;
    timerElapsedBeforePause += (Date.now() - timerStartTime) / 1000;
    clearInterval(timerInterval);
    timerInterval = null;
  }

  function resumeTimer(ringEl, timeEl) {
    if (!timerPaused) return;
    timerPaused = false;
    timerStartTime = Date.now();
    timerInterval = setInterval(() => {
      const elapsed = timerElapsedBeforePause + (Date.now() - timerStartTime) / 1000;
      const remaining = Math.max(0, timerDuration - elapsed);
      const mins = Math.floor(remaining / 60);
      const secs = Math.floor(remaining % 60);
      if (timeEl) timeEl.textContent = mins + ':' + secs.toString().padStart(2, '0');
      if (ringEl) {
        ringEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - elapsed / timerDuration);
      }
      if (timerOnTick) timerOnTick(remaining, elapsed);
      if (remaining <= 0) { stopTimer(); if (timerOnComplete) timerOnComplete(); }
    }, 250);
  }

  // ===== 6. AUDIO ENGINE =====

  let audioCtx = null;
  let activeNodes = [];
  let masterGain = null;

  function initAudio() {
    if (audioCtx) { audioCtx.resume(); return; }
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.7;
    masterGain.connect(audioCtx.destination);
  }

  function stopAudio() {
    activeNodes.forEach(n => { try { n.stop(); } catch {} try { n.disconnect(); } catch {} });
    activeNodes = [];
  }

  function setVolume(v) {
    if (masterGain) masterGain.gain.value = v;
  }

  function createNoiseBuffer(type, seconds) {
    const sr = audioCtx.sampleRate;
    const len = sr * seconds;
    const buf = audioCtx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'white') { data[i] = w * 0.5; }
      else if (type === 'pink') {
        b0 = 0.99886*b0 + w*0.0555179; b1 = 0.99332*b1 + w*0.0750759;
        b2 = 0.96900*b2 + w*0.1538520; b3 = 0.86650*b3 + w*0.3104856;
        b4 = 0.55000*b4 + w*0.5329522; b5 = -0.7616*b5 - w*0.0168980;
        data[i] = (b0+b1+b2+b3+b4+b5+b6+w*0.5362) * 0.08;
        b6 = w * 0.115926;
      } else { // brown
        b0 = (b0 + (0.02 * w)) / 1.02;
        data[i] = b0 * 3.5;
      }
    }
    return buf;
  }

  function playNoise(type) {
    initAudio();
    const buf = createNoiseBuffer(type, 10);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(masterGain);
    src.start();
    activeNodes.push(src);
  }

  function playRain() {
    initAudio();
    // Base: filtered noise
    const buf = createNoiseBuffer('brown', 10);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1500;
    bp.Q.value = 0.5;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.6;
    src.connect(bp).connect(gain).connect(masterGain);
    src.start();
    activeNodes.push(src);
    // Droplets
    const droplet = () => {
      if (!audioCtx || audioCtx.state === 'closed') return;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.frequency.value = 2000 + Math.random() * 4000;
      g.gain.setValueAtTime(0.05, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      osc.connect(g).connect(masterGain);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
      setTimeout(droplet, 50 + Math.random() * 200);
    };
    setTimeout(droplet, 100);
  }

  function playOcean() {
    initAudio();
    const buf = createNoiseBuffer('brown', 10);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 0.35;
    lfo.connect(lfoGain);
    const gain = audioCtx.createGain();
    gain.gain.value = 0.35;
    lfoGain.connect(gain.gain);
    src.connect(gain).connect(masterGain);
    src.start();
    lfo.start();
    activeNodes.push(src, lfo);
  }

  function playForest() {
    initAudio();
    // Wind base
    const buf = createNoiseBuffer('pink', 10);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 800;
    const g = audioCtx.createGain();
    g.gain.value = 0.25;
    src.connect(lp).connect(g).connect(masterGain);
    src.start();
    activeNodes.push(src);
    // Bird chirps
    const chirp = () => {
      if (!audioCtx || audioCtx.state === 'closed') return;
      const osc = audioCtx.createOscillator();
      const cg = audioCtx.createGain();
      osc.frequency.setValueAtTime(2000 + Math.random() * 3000, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1500 + Math.random() * 2000, audioCtx.currentTime + 0.1);
      cg.gain.setValueAtTime(0.04, audioCtx.currentTime);
      cg.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      osc.connect(cg).connect(masterGain);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
      setTimeout(chirp, 2000 + Math.random() * 5000);
    };
    setTimeout(chirp, 1000);
  }

  let breathingInterval = null;

  function playBreathingGuide(pattern) {
    initAudio();
    const phases = pattern === 'relax'
      ? [{ d: 4 }, { d: 7 }, { d: 8 }, { d: 0 }]
      : BREATHING_PHASES.map(p => ({ d: p.duration }));

    let phaseIdx = 0;
    const labels = pattern === 'relax'
      ? ['吸う', '止める', '吐く', '']
      : BREATHING_PHASES.map(p => p.name);

    const tick = () => {
      const p = phases[phaseIdx % phases.length];
      if (p.d > 0) {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.frequency.value = 220;
        osc.type = 'sine';
        g.gain.setValueAtTime(0.001, audioCtx.currentTime);
        if (phaseIdx % phases.length === 0) {
          g.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + p.d * 0.8);
        } else if (phaseIdx % phases.length === 2) {
          g.gain.setValueAtTime(0.15, audioCtx.currentTime);
          g.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + p.d);
        } else {
          g.gain.setValueAtTime(0.08, audioCtx.currentTime);
        }
        osc.connect(g).connect(masterGain);
        osc.start();
        osc.stop(audioCtx.currentTime + p.d);
      }
      phaseIdx++;
    };

    tick();
    const totalCycleTime = phases.reduce((s, p) => s + p.d, 0);
    let elapsed = 0;
    breathingInterval = setInterval(() => {
      elapsed++;
      const cumulative = phases.reduce((acc, p, i) => {
        acc.push((acc[i - 1] || 0) + p.d);
        return acc;
      }, []);
      const pos = elapsed % totalCycleTime;
      let idx = cumulative.findIndex(c => pos < c);
      if (idx === -1) idx = 0;
      // Trigger new tone at start of phase
      const phaseStart = idx === 0 ? 0 : cumulative[idx - 1];
      if (pos === phaseStart) tick();
    }, 1000);
  }

  function stopBreathingGuide() {
    if (breathingInterval) clearInterval(breathingInterval);
    breathingInterval = null;
  }

  function playSoundById(id) {
    stopAudio();
    stopBreathingGuide();
    const item = SENSORY_CATALOG.find(c => c.id === id);
    if (!item) return;
    if (item.type === 'external') {
      window.open(item.url, '_blank');
      return;
    }
    switch (id) {
      case 'rain': playRain(); break;
      case 'ocean': playOcean(); break;
      case 'forest': playForest(); break;
      case 'white': playNoise('white'); break;
      case 'pink': playNoise('pink'); break;
      case 'brown': playNoise('brown'); break;
      case 'breath_box': playBreathingGuide('box'); break;
      case 'breath_relax': playBreathingGuide('relax'); break;
      case 'silence': break; // No audio
    }
  }

  // ===== 7. HOME =====

  function updateHome() {
    const today = getTodayStr();
    const now = new Date();
    const h = now.getHours();

    // Date & greeting
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    els.homeDate.textContent = `${now.getMonth() + 1}月${now.getDate()}日（${days[now.getDay()]}）`;
    if (h < 10) els.homeGreeting.textContent = 'おはようございます';
    else if (h < 17) els.homeGreeting.textContent = 'お疲れさまです';
    else els.homeGreeting.textContent = 'おかえりなさい';

    // Stats
    const recoveries = getJSON(STORAGE.recoveries, []).filter(r => r.date === today);
    const dmns = getJSON(STORAGE.dmn, []).filter(d => d.date === today);
    const streak = getJSON(STORAGE.streak, { current: 0 });

    els.homeRecoveryCount.textContent = recoveries.length;
    els.homeDmnCount.textContent = dmns.length;
    els.homeStreak.textContent = streak.current;

    // Ritual reminder (21:00+)
    const todayRituals = getJSON(STORAGE.rituals, []).filter(r => r.date === today && r.completed);
    els.homeReminder.style.display = (h >= 21 && todayRituals.length === 0) ? '' : 'none';

    // Recent activity
    const allEvents = [
      ...recoveries.map(r => ({ icon: RECOVERY_TYPES[r.type]?.icon || '🫁', text: RECOVERY_TYPES[r.type]?.name || r.type, time: r.time })),
      ...dmns.map(d => ({ icon: '🧠', text: DMN_PRESETS[d.mode]?.label || 'DMN', time: d.time || '' })),
      ...todayRituals.map(r => ({ icon: '🌙', text: '夜の儀式', time: r.time || '' })),
    ].sort((a, b) => (b.time || '').localeCompare(a.time || '')).slice(0, 3);

    if (allEvents.length === 0) {
      els.homeRecentList.innerHTML = '<p style="color:var(--text-muted);font-size:13px;">まだアクティビティがありません</p>';
    } else {
      els.homeRecentList.innerHTML = allEvents.map(e =>
        `<div class="recent-item"><span class="recent-icon">${e.icon}</span><span class="recent-text">${e.text}</span><span class="recent-time">${e.time}</span></div>`
      ).join('');
    }
  }

  // ===== 8. MICRO-RECOVERY =====

  let assessState = { fatigue: null, elapsed: null, pain: null };
  let currentRx = null;
  let stretchIdx = 0;
  let breathPhaseIdx = 0;
  let breathPhaseTimer = null;

  function resetRecovery() {
    assessState = { fatigue: null, elapsed: null, pain: null };
    currentRx = null;
    els.recoveryAssess.style.display = '';
    els.recoveryPrescription.style.display = 'none';
    els.recoverySession.style.display = 'none';
    els.recoveryComplete.style.display = 'none';
    els.recoveryBreathing.style.display = 'none';
    els.recoveryStretch.style.display = 'none';
    document.querySelectorAll('#recovery-assess .option-btn').forEach(b => b.classList.remove('selected'));
    document.getElementById('recovery-prescribe-btn').disabled = true;
  }

  function prescribeRecovery() {
    const { fatigue, elapsed, pain } = assessState;
    if (pain === 'severe') return 'stretch';
    if (fatigue === 'high' && elapsed === 'long' && pain !== 'none') return 'stretch';
    if (fatigue === 'high' && elapsed === 'long') return 'music';
    if (fatigue === 'high') return 'breathing';
    if (fatigue === 'mid' && pain !== 'none') return 'stretch';
    if (fatigue === 'mid' && elapsed === 'long') return 'eye_rest';
    if (fatigue === 'mid') return 'eye_rest';
    return 'hydrate';
  }

  function showPrescription(type) {
    currentRx = type;
    const rx = RECOVERY_TYPES[type];
    document.getElementById('rx-title').textContent = rx.name;
    document.getElementById('rx-description').textContent = rx.desc;
    document.getElementById('rx-icon').textContent = rx.icon;
    const mins = Math.floor(rx.duration / 60);
    const secs = rx.duration % 60;
    document.getElementById('rx-duration').textContent = mins > 0 ? mins + '分' + (secs > 0 ? secs + '秒' : '') : secs + '秒';
    els.recoveryAssess.style.display = 'none';
    els.recoveryPrescription.style.display = '';
  }

  function startRecoverySession() {
    const rx = RECOVERY_TYPES[currentRx];
    els.recoveryPrescription.style.display = 'none';
    els.recoverySession.style.display = '';
    els.recoveryTimerLabel.textContent = rx.name;

    if (currentRx === 'breathing') {
      els.recoveryBreathing.style.display = '';
      startBreathingVisual();
      playSoundById('breath_box');
    } else if (currentRx === 'stretch') {
      els.recoveryStretch.style.display = '';
      stretchIdx = 0;
      showStretchStep();
    } else if (currentRx === 'music') {
      const favs = getJSON(STORAGE.favs, []);
      const defaultSounds = ['rain', 'ocean', 'forest'];
      const pick = favs.length > 0 ? favs[0] : defaultSounds[Math.floor(Math.random() * defaultSounds.length)];
      playSoundById(pick);
    }

    startTimer(rx.duration, els.recoveryRing, els.recoveryTimerTime, null, completeRecovery);
  }

  function completeRecovery() {
    stopTimer();
    stopAudio();
    stopBreathingGuide();
    stopBreathingVisual();
    els.recoverySession.style.display = 'none';
    els.recoveryComplete.style.display = '';
    const rx = RECOVERY_TYPES[currentRx];
    document.getElementById('recovery-complete-msg').textContent = rx.name + 'が完了しました。Orchidのエネルギーが少し回復しました。';

    const records = getJSON(STORAGE.recoveries, []);
    records.push({ date: getTodayStr(), time: getTimeStr(), type: currentRx, duration: rx.duration, completed: true });
    setJSON(STORAGE.recoveries, records);
  }

  function startBreathingVisual() {
    breathPhaseIdx = 0;
    const update = () => {
      const phase = BREATHING_PHASES[breathPhaseIdx % BREATHING_PHASES.length];
      els.breathingCircle.className = 'breathing-circle ' + phase.cls;
      els.breathingText.textContent = phase.name;
      breathPhaseTimer = setTimeout(() => {
        breathPhaseIdx++;
        update();
      }, phase.duration * 1000);
    };
    update();
  }

  function stopBreathingVisual() {
    if (breathPhaseTimer) clearTimeout(breathPhaseTimer);
    breathPhaseTimer = null;
  }

  function showStretchStep() {
    if (stretchIdx >= STRETCH_STEPS.length) return;
    const step = STRETCH_STEPS[stretchIdx];
    document.getElementById('stretch-name').textContent = step.name;
    document.getElementById('stretch-desc').textContent = step.desc;
    document.getElementById('stretch-counter').textContent = `${stretchIdx + 1} / ${STRETCH_STEPS.length}`;
  }

  // ===== 9. DMN =====

  let dmnState = { mode: null, time: null, sound: null, goodThings: true };

  function resetDMN() {
    dmnState = { mode: null, time: null, sound: null, goodThings: true };
    els.dmnModes.style.display = '';
    els.dmnConfig.style.display = 'none';
    els.dmnSession.style.display = 'none';
    els.dmnGoodthings.style.display = 'none';
    els.dmnComplete.style.display = 'none';
  }

  function showDMNConfig(mode) {
    dmnState.mode = mode;
    const preset = DMN_PRESETS[mode];
    els.dmnConfigTitle.textContent = preset.label;
    dmnState.sound = preset.defaultSound;
    dmnState.goodThings = preset.goodThings;

    // Time options
    els.dmnTimeOptions.innerHTML = preset.times.map((t, i) =>
      `<button class="option-btn${i === 0 ? ' selected' : ''}" data-value="${t}">${t}分</button>`
    ).join('');
    dmnState.time = preset.times[0];

    // Sound select
    const builtins = SENSORY_CATALOG.filter(c => c.type === 'builtin');
    els.dmnSoundSelect.innerHTML = builtins.map(c =>
      `<button class="sound-chip${c.id === preset.defaultSound ? ' selected' : ''}" data-sound="${c.id}">${c.icon} ${c.name}</button>`
    ).join('');

    // Good things toggle
    els.dmnGoodthingsToggleWrap.style.display = mode === 'bath' ? '' : 'none';
    els.dmnGoodthingsToggle.checked = preset.goodThings;

    els.dmnModes.style.display = 'none';
    els.dmnConfig.style.display = '';
  }

  function startDMNSession() {
    els.dmnConfig.style.display = 'none';
    els.dmnSession.style.display = '';
    const soundItem = SENSORY_CATALOG.find(c => c.id === dmnState.sound);
    els.dmnSoundName.textContent = soundItem ? soundItem.name : '';
    playSoundById(dmnState.sound);

    const duration = dmnState.time * 60;
    startTimer(duration, null, els.dmnSessionTimer, null, () => {
      stopAudio();
      if (dmnState.mode === 'bath' && dmnState.goodThings) {
        showDMNGoodThings();
      } else {
        completeDMN([]);
      }
    });
  }

  function showDMNGoodThings() {
    els.dmnSession.style.display = 'none';
    els.dmnGoodthings.style.display = '';
    // Random placeholders
    ['gt-1', 'gt-2', 'gt-3'].forEach(id => {
      const el = document.getElementById(id);
      el.value = '';
      el.placeholder = GOOD_THINGS_PLACEHOLDERS[Math.floor(Math.random() * GOOD_THINGS_PLACEHOLDERS.length)];
    });
  }

  function completeDMN(goodThings) {
    els.dmnSession.style.display = 'none';
    els.dmnGoodthings.style.display = 'none';
    els.dmnComplete.style.display = '';

    const records = getJSON(STORAGE.dmn, []);
    records.push({
      date: getTodayStr(), time: getTimeStr(), mode: dmnState.mode,
      duration: dmnState.time * 60, sound: dmnState.sound,
      goodThings: goodThings || [], completed: true,
    });
    setJSON(STORAGE.dmn, records);
  }

  // ===== 10. SENSORY LIBRARY =====

  let sensoryFilter = 'all';
  let sensoryPlaying = null;
  let sensoryPlayerTimer = null;

  function renderSensoryCatalog(filter) {
    sensoryFilter = filter;
    const favs = getJSON(STORAGE.favs, []);
    let items = SENSORY_CATALOG;

    if (filter === 'favorite') {
      items = items.filter(c => favs.includes(c.id));
    } else if (filter !== 'all') {
      const stateMap = { depleted: 'depleted', recovering: 'recovering', stable: 'stable', transition: 'transition' };
      items = items.filter(c => c.states.includes(stateMap[filter]));
    }

    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.filter === filter);
    });

    els.sensoryCatalog.innerHTML = items.map(c => {
      const isFav = favs.includes(c.id);
      const playIcon = c.type === 'external' ? '🔗' : '▶';
      return `<div class="sensory-card" data-id="${c.id}">
        <span class="sensory-card-icon">${c.icon}</span>
        <div class="sensory-card-info">
          <span class="sensory-card-name">${c.name}</span>
          <span class="sensory-card-meta">${c.desc}</span>
        </div>
        <div class="sensory-card-actions">
          <button class="sensory-play-btn" data-id="${c.id}">${playIcon}</button>
          <button class="sensory-fav-btn${isFav ? ' favorited' : ''}" data-id="${c.id}">${isFav ? '★' : '☆'}</button>
        </div>
      </div>`;
    }).join('') || '<p style="color:var(--text-muted);font-size:13px;text-align:center;padding:20px;">該当するサウンドがありません</p>';
  }

  function showSensoryPlayer(id) {
    const item = SENSORY_CATALOG.find(c => c.id === id);
    if (!item || item.type === 'external') {
      if (item) window.open(item.url, '_blank');
      return;
    }
    sensoryPlaying = id;
    els.sensoryBrowse.style.display = 'none';
    els.sensoryPlayer.style.display = '';
    els.playerName.textContent = item.name;
    els.playerToggle.textContent = '⏸';

    // Wave bars
    els.playerWave.innerHTML = Array(7).fill(0).map(() => '<div class="wave-bar"></div>').join('');

    playSoundById(id);
    let elapsed = 0;
    sensoryPlayerTimer = setInterval(() => {
      elapsed++;
      const m = Math.floor(elapsed / 60);
      const s = elapsed % 60;
      els.playerTimer.textContent = m + ':' + s.toString().padStart(2, '0');
    }, 1000);
  }

  function closeSensoryPlayer() {
    stopAudio();
    stopBreathingGuide();
    if (sensoryPlayerTimer) clearInterval(sensoryPlayerTimer);
    sensoryPlayerTimer = null;
    sensoryPlaying = null;
    els.sensoryPlayer.style.display = 'none';
    els.sensoryBrowse.style.display = '';
  }

  function toggleFavorite(id) {
    const favs = getJSON(STORAGE.favs, []);
    const idx = favs.indexOf(id);
    if (idx >= 0) favs.splice(idx, 1); else favs.push(id);
    setJSON(STORAGE.favs, favs);
    renderSensoryCatalog(sensoryFilter);
  }

  // ===== 11. IRON CURTAIN RITUAL =====

  let ritualGoodThings = [];

  function resetRitual() {
    ritualGoodThings = [];
    els.ritualEntry.style.display = '';
    els.ritualStep1.style.display = 'none';
    els.ritualStep2.style.display = 'none';
    els.ritualStep3.style.display = 'none';
    els.ritualStep4.style.display = 'none';
    ['ritual-gt-1', 'ritual-gt-2', 'ritual-gt-3'].forEach(id => { document.getElementById(id).value = ''; });

    const streak = getJSON(STORAGE.streak, { current: 0, best: 0, lastDate: '' });
    els.ritualStreakDisplay.textContent = streak.current;
  }

  function startRitualStep1() {
    els.ritualEntry.style.display = 'none';
    els.ritualStep1.style.display = '';
    const now = new Date();
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    els.ritualDate.textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日（${days[now.getDay()]}）`;
  }

  function startRitualStep2() {
    els.ritualStep1.style.display = 'none';
    els.ritualStep2.style.display = '';
    // Random placeholders
    ['ritual-gt-1', 'ritual-gt-2', 'ritual-gt-3'].forEach(id => {
      document.getElementById(id).placeholder = GOOD_THINGS_PLACEHOLDERS[Math.floor(Math.random() * GOOD_THINGS_PLACEHOLDERS.length)];
    });
  }

  function startRitualStep3() {
    ritualGoodThings = ['ritual-gt-1', 'ritual-gt-2', 'ritual-gt-3']
      .map(id => document.getElementById(id).value.trim())
      .filter(v => v.length > 0);

    els.ritualStep2.style.display = 'none';
    els.ritualStep3.style.display = '';

    // Play default sound
    const favs = getJSON(STORAGE.favs, []);
    const sound = favs.length > 0 ? favs[0] : 'rain';
    playSoundById(sound);

    startTimer(600, null, els.ritualSessionTimer, null, () => {
      stopAudio();
      startRitualStep4();
    });
  }

  function startRitualStep4() {
    stopTimer();
    stopAudio();
    els.ritualStep3.style.display = 'none';
    els.ritualStep4.style.display = '';

    // Update streak
    const today = getTodayStr();
    const streak = getJSON(STORAGE.streak, { current: 0, best: 0, lastDate: '' });
    const yesterday = new Date(Date.now() - 4 * 3600000 - 86400000).toISOString().slice(0, 10);

    if (streak.lastDate === today) {
      // Already completed today
    } else if (streak.lastDate === yesterday) {
      streak.current++;
    } else {
      streak.current = 1;
    }
    streak.lastDate = today;
    if (streak.current > streak.best) streak.best = streak.current;
    setJSON(STORAGE.streak, streak);

    els.ritualFinalStreak.textContent = streak.current;

    // Save ritual record
    const rituals = getJSON(STORAGE.rituals, []);
    rituals.push({
      date: today, time: getTimeStr(),
      goodThings: ritualGoodThings, completed: true,
    });
    setJSON(STORAGE.rituals, rituals);
  }

  // ===== 12. EVENT LISTENERS =====

  function initEvents() {
    // Navigation (all buttons with data-screen)
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-screen]');
      if (btn) {
        const screen = btn.dataset.screen;
        if (screens[screen]) {
          stopTimer();
          stopAudio();
          stopBreathingGuide();
          stopBreathingVisual();
          showScreen(screen);
        }
      }
    });

    // Option buttons (assessment & config)
    document.addEventListener('click', e => {
      const btn = e.target.closest('.option-btn');
      if (!btn) return;
      const group = btn.closest('.option-group');
      if (!group) return;
      group.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');

      const field = group.dataset.field;
      const value = btn.dataset.value;

      // Recovery assessment
      if (field in assessState) {
        assessState[field] = value;
        const allSet = assessState.fatigue && assessState.elapsed && assessState.pain;
        document.getElementById('recovery-prescribe-btn').disabled = !allSet;
      }
      // DMN time
      if (field === 'dmn-time') {
        dmnState.time = parseInt(value);
      }
    });

    // Sound chips
    document.addEventListener('click', e => {
      const chip = e.target.closest('.sound-chip');
      if (!chip) return;
      chip.closest('.sound-select').querySelectorAll('.sound-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      dmnState.sound = chip.dataset.sound;
    });

    // Recovery prescribe button
    document.getElementById('recovery-prescribe-btn').addEventListener('click', () => {
      const type = prescribeRecovery();
      showPrescription(type);
    });

    // Recovery reroll
    document.getElementById('recovery-reroll-btn').addEventListener('click', () => {
      const types = Object.keys(RECOVERY_TYPES);
      let pick = types[Math.floor(Math.random() * types.length)];
      while (pick === currentRx && types.length > 1) pick = types[Math.floor(Math.random() * types.length)];
      showPrescription(pick);
    });

    // Recovery start
    document.getElementById('recovery-start-btn').addEventListener('click', startRecoverySession);

    // Recovery stop
    document.getElementById('recovery-stop-btn').addEventListener('click', () => {
      stopTimer();
      stopAudio();
      stopBreathingGuide();
      stopBreathingVisual();
      completeRecovery();
    });

    // Stretch next
    document.getElementById('stretch-next-btn').addEventListener('click', () => {
      stretchIdx++;
      if (stretchIdx < STRETCH_STEPS.length) showStretchStep();
    });

    // DMN mode cards
    document.querySelectorAll('.dmn-mode-card').forEach(card => {
      card.addEventListener('click', () => showDMNConfig(card.dataset.mode));
    });

    // DMN config back
    document.getElementById('dmn-config-back').addEventListener('click', () => {
      els.dmnConfig.style.display = 'none';
      els.dmnModes.style.display = '';
    });

    // DMN good things toggle
    els.dmnGoodthingsToggle.addEventListener('change', () => {
      dmnState.goodThings = els.dmnGoodthingsToggle.checked;
    });

    // DMN start
    document.getElementById('dmn-start-btn').addEventListener('click', startDMNSession);

    // DMN pause
    document.getElementById('dmn-pause-btn').addEventListener('click', () => {
      if (timerPaused) {
        resumeTimer(null, els.dmnSessionTimer);
        document.getElementById('dmn-pause-btn').textContent = '⏸ 一時停止';
        if (audioCtx) audioCtx.resume();
      } else {
        pauseTimer();
        document.getElementById('dmn-pause-btn').textContent = '▶ 再開';
        if (audioCtx) audioCtx.suspend();
      }
    });

    // DMN end
    document.getElementById('dmn-end-btn').addEventListener('click', () => {
      stopTimer();
      stopAudio();
      if (dmnState.mode === 'bath' && dmnState.goodThings) {
        showDMNGoodThings();
      } else {
        completeDMN([]);
      }
    });

    // DMN good things done
    document.getElementById('dmn-gt-done-btn').addEventListener('click', () => {
      const gts = ['gt-1', 'gt-2', 'gt-3'].map(id => document.getElementById(id).value.trim()).filter(v => v);
      completeDMN(gts);
    });
    document.getElementById('dmn-gt-skip-btn').addEventListener('click', () => completeDMN([]));

    // Sensory filters
    els.sensoryFilters.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (btn) renderSensoryCatalog(btn.dataset.filter);
    });

    // Sensory play/fav
    els.sensoryCatalog.addEventListener('click', e => {
      const playBtn = e.target.closest('.sensory-play-btn');
      if (playBtn) { showSensoryPlayer(playBtn.dataset.id); return; }
      const favBtn = e.target.closest('.sensory-fav-btn');
      if (favBtn) { toggleFavorite(favBtn.dataset.id); return; }
    });

    // Player controls
    els.playerToggle.addEventListener('click', () => {
      if (!audioCtx) return;
      if (audioCtx.state === 'running') {
        audioCtx.suspend();
        els.playerToggle.textContent = '▶';
        document.querySelectorAll('.wave-bar').forEach(b => b.classList.add('paused'));
      } else {
        audioCtx.resume();
        els.playerToggle.textContent = '⏸';
        document.querySelectorAll('.wave-bar').forEach(b => b.classList.remove('paused'));
      }
    });

    els.playerVolume.addEventListener('input', () => {
      setVolume(els.playerVolume.value / 100);
    });

    document.getElementById('player-close').addEventListener('click', closeSensoryPlayer);

    // Ritual
    document.getElementById('ritual-begin-btn').addEventListener('click', startRitualStep1);
    document.getElementById('ritual-step1-next').addEventListener('click', startRitualStep2);
    document.getElementById('ritual-step2-next').addEventListener('click', startRitualStep3);
    document.getElementById('ritual-skip-immersion').addEventListener('click', () => {
      stopTimer();
      stopAudio();
      startRitualStep4();
    });
    document.getElementById('ritual-goodnight-btn').addEventListener('click', () => {
      showScreen('home');
    });

    // Audio init on first interaction
    document.addEventListener('click', () => { if (!audioCtx) initAudio(); }, { once: true });

    // Visibility change - recalculate timer on wake
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && timerInterval) {
        // Timer recalculates via Date.now() on next tick, so no action needed
      }
    });
  }

  // ===== 13. INIT =====

  document.addEventListener('DOMContentLoaded', () => {
    cacheDom();
    initEvents();
    showScreen('home');

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });

})();
