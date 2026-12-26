/**
 * BELLAS ARTES ACADEMIA — SHARED FREESTYLE & ACOUSTIC ENGINE v2.0
 * Powers both Opción 3 (Bento Modular & Dock) and Opción 5 (Spatial Glass & Aura)
 * Features:
 *  1. Real Spanish Syllable, Sinalefa & Rhyme Prosody Analyzer (Asonante, Consonante, Multisilábica)
 *  2. 5-Track Web Audio Hip-Hop Beat & Bassline Synthesizer + 16-Step Compás Sync
 *  3. Bellas Artes Lab Acoustic Telemetry + Real Browser Voice Recorder (MediaRecorder)
 *  4. 5 Interactive Freestyle Training Formats + 6-Module Progressive Curriculum
 *  5. Complete Historical & Architectural Archive of Palacio de Bellas Artes & CDMX Plaza Cyphers
 */
(function (global) {
  'use strict';

  // ============================================================================
  // 1. SPANISH PROSODY, SYLLABLE & RHYME ANALYZER
  // ============================================================================
  const VOWELS = 'aeiouáéíóúü';
  const STRONG_VOWELS = 'aeoáéíóú';
  const ACCENTED_VOWELS = 'áéíóú';
  const FILLER_WORDS = [
    'eh', 'ehh', 'este', 'o sea', 'osea', 'pues', 'sabes', 'tipo', 'digamos', 'bueno pues'
  ];

  function cleanWord(raw) {
    return (raw || '')
      .toLowerCase()
      .replace(/[^a-záéíóúüñ]/gi, '')
      .trim();
  }

  function isVowelChar(ch) {
    return ch && VOWELS.includes(ch.toLowerCase());
  }

  function isStrongVowel(ch) {
    return ch && STRONG_VOWELS.includes(ch.toLowerCase());
  }

  function normalizeVowel(ch) {
    const map = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'y': 'i' };
    const low = (ch || '').toLowerCase();
    return map[low] || low;
  }

  // Splits a Spanish word into approximate phonetic syllables
  function syllabifyWord(rawWord) {
    let w = cleanWord(rawWord);
    if (!w) return [];
    // Final 'y' acts as vowel 'i' (e.g., "soy", "ley", "rey")
    if (w.endsWith('y') && w.length > 1) {
      w = w.slice(0, -1) + 'i';
    }
    // Protect silent 'u' in que/qui/gue/gui
    w = w.replace(/qu([eiéí])/g, 'k$1').replace(/gu([eiéí])/g, 'g$1');

    const syllables = [];
    let current = '';
    let i = 0;
    while (i < w.length) {
      const ch = w[i];
      current += ch;
      if (isVowelChar(ch)) {
        // Consume diphthongs / triphthongs
        while (i + 1 < w.length && isVowelChar(w[i + 1])) {
          const v1 = w[i];
          const v2 = w[i + 1];
          // Two strong vowels form hiatus (separate syllables)
          if (isStrongVowel(v1) && isStrongVowel(v2)) {
            break;
          }
          i++;
          current += w[i];
        }
        // Look ahead at consonant cluster before next vowel
        let consCount = 0;
        let j = i + 1;
        while (j < w.length && !isVowelChar(w[j])) {
          consCount++;
          j++;
        }
        if (j === w.length) {
          // Remaining trailing consonants belong to this final syllable
          current += w.slice(i + 1);
          syllables.push(current);
          current = '';
          break;
        } else if (consCount === 0) {
          syllables.push(current);
          current = '';
        } else if (consCount === 1) {
          syllables.push(current);
          current = '';
        } else {
          // Check inseparable clusters (bl, br, cl, cr, dr, fl, fr, gl, gr, pl, pr, tr, ch, ll, rr)
          const c1 = w[i + 1];
          const c2 = w[i + 2];
          const pair = c1 + c2;
          const inseparable = ['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr', 'ch', 'll', 'rr'];
          if (consCount === 2) {
            if (inseparable.includes(pair)) {
              syllables.push(current);
              current = '';
            } else {
              current += c1;
              i += 1;
              syllables.push(current);
              current = '';
            }
          } else {
            // 3+ consonants: check if last two form inseparable cluster
            const lastPair = w[j - 2] + w[j - 1];
            const splitAt = inseparable.includes(lastPair) ? j - 2 : j - 1;
            current += w.slice(i + 1, splitAt);
            i = splitAt - 1;
            syllables.push(current);
            current = '';
          }
        }
      }
      i++;
    }
    if (current) {
      if (syllables.length > 0) syllables[syllables.length - 1] += current;
      else syllables.push(current);
    }
    return syllables;
  }

  // Returns index of stressed syllable (0-based) and stress type ('aguda' | 'grave' | 'esdrujula')
  function findStress(rawWord, syllables) {
    const w = cleanWord(rawWord);
    const n = syllables.length;
    if (n === 0) return { index: 0, type: 'grave' };
    if (n === 1) return { index: 0, type: 'aguda' };

    for (let idx = 0; idx < n; idx++) {
      for (const ch of syllables[idx]) {
        if (ACCENTED_VOWELS.includes(ch)) {
          const distFromEnd = n - 1 - idx;
          const type = distFromEnd === 0 ? 'aguda' : distFromEnd === 1 ? 'grave' : 'esdrujula';
          return { index: idx, type };
        }
      }
    }
    // Spanish default stress rule: ends in vowel, n, or s -> grave (penultimate), else aguda (last)
    const lastChar = w[w.length - 1];
    if ('aeiounsy'.includes(lastChar)) {
      return { index: Math.max(0, n - 2), type: 'grave' };
    }
    return { index: n - 1, type: 'aguda' };
  }

  // Normalizes Mexican Spanish consonant phones for rhyme comparison (seseo, b/v, ll/y)
  function normalizePhoneticTail(str) {
    return (str || '')
      .toLowerCase()
      .replace(/á/g, 'a')
      .replace(/é/g, 'e')
      .replace(/í/g, 'i')
      .replace(/ó/g, 'o')
      .replace(/ú|ü/g, 'u')
      .replace(/v/g, 'b')
      .replace(/z/g, 's')
      .replace(/c([ei])/g, 's$1')
      .replace(/ll/g, 'y')
      .replace(/qu([ei])/g, 'k$1')
      .replace(/h/g, '');
  }

  function extractRhymeKeys(rawWord) {
    let w = cleanWord(rawWord);
    if (!w) return { word: '', asonante: '', consonante: '', multiVowels: '', stressType: 'grave' };
    if (w.endsWith('y') && w.length > 1) w = w.slice(0, -1) + 'i';

    const syls = syllabifyWord(w);
    const stress = findStress(rawWord, syls);
    const tailSyls = syls.slice(stress.index).join('');

    // Find stressed vowel inside tailSyls
    let firstVowelIdx = -1;
    for (let i = 0; i < tailSyls.length; i++) {
      if (ACCENTED_VOWELS.includes(tailSyls[i])) {
        firstVowelIdx = i;
        break;
      }
    }
    if (firstVowelIdx === -1) {
      for (let i = 0; i < tailSyls.length; i++) {
        // Skip weak vowel of rising diphthong (ia, ie, io, ua, ue, uo)
        if (isVowelChar(tailSyls[i])) {
          if ('iu'.includes(tailSyls[i]) && i + 1 < tailSyls.length && isStrongVowel(tailSyls[i + 1])) {
            firstVowelIdx = i + 1;
          } else {
            firstVowelIdx = i;
          }
          break;
        }
      }
    }
    const rawTail = firstVowelIdx >= 0 ? tailSyls.slice(firstVowelIdx) : tailSyls;
    const consonante = normalizePhoneticTail(rawTail);
    const asonante = Array.from(consonante).filter(c => 'aeiou'.includes(c)).join('');

    // Multi-syllabic vowel chain (last 3 syllables vowels for internal/multi combo detection)
    const last3 = syls.slice(Math.max(0, syls.length - 3)).join('');
    const multiVowels = Array.from(normalizePhoneticTail(last3)).filter(c => 'aeiou'.includes(c)).join('');

    return {
      word: cleanWord(rawWord),
      asonante,
      consonante,
      multiVowels,
      stressType: stress.type,
      syllableCount: syls.length
    };
  }

  function countLineMetricSyllables(line) {
    const words = (line || '')
      .trim()
      .split(/\s+/)
      .map(cleanWord)
      .filter(Boolean);
    if (words.length === 0) return { grammatical: 0, sinalefas: 0, metric: 0, lastWordRhyme: null };

    let grammatical = 0;
    let sinalefas = 0;

    for (let i = 0; i < words.length; i++) {
      const syls = syllabifyWord(words[i]);
      grammatical += Math.max(1, syls.length);
      if (i < words.length - 1) {
        const wCur = words[i];
        const wNext = words[i + 1];
        const endsVowel = isVowelChar(wCur[wCur.length - 1]) || wCur.endsWith('y');
        const startsVowel = isVowelChar(wNext[0]) || (wNext[0] === 'h' && isVowelChar(wNext[1]));
        if (endsVowel && startsVowel) {
          sinalefas++;
        }
      }
    }

    const lastRhyme = extractRhymeKeys(words[words.length - 1]);
    let stressAdj = 0;
    if (lastRhyme.stressType === 'aguda') stressAdj = 1;
    else if (lastRhyme.stressType === 'esdrujula') stressAdj = -1;

    const metric = Math.max(1, grammatical - sinalefas + stressAdj);
    return { grammatical, sinalefas, metric, stressAdj, lastWordRhyme: lastRhyme };
  }

  function analyzeBars(rawText, options) {
    const opts = options || {};
    const targetWords = (opts.targetWords || []).map(w => w.toLowerCase().trim()).filter(Boolean);
    const forcedEnding = (opts.forcedEnding || '').toLowerCase().replace(/^-/, '').trim();
    const bpm = Number(opts.bpm) || 92;

    const rawLines = (rawText || '')
      .split(/\n+/)
      .map(l => l.trim())
      .filter(Boolean);

    // If user wrote a single long line separated by slashes or commas, split smartly
    let lines = rawLines;
    if (lines.length === 1 && lines[0].includes('/')) {
      lines = lines[0].split('/').map(s => s.trim()).filter(Boolean);
    }

    if (lines.length === 0) {
      return {
        valid: false,
        error: 'Escribe al menos 2 barras (una por línea o separadas por "/") para analizar tu métrica y rima.',
        bars: [],
        score: 0,
        xpEarned: 0
      };
    }

    const RHYME_COLORS = ['#E62E2E', '#4F46E5', '#10B981', '#F59E0B', '#EC4899', '#06B6D4'];
    const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
    const groups = []; // { letter, color, asonante, consonante, multiVowels }

    let multisyllabicHits = 0;
    const bars = lines.slice(0, 8).map((line, idx) => {
      const m = countLineMetricSyllables(line);
      const rk = m.lastWordRhyme || { word: '', asonante: '', consonante: '', multiVowels: '' };
      let matchedGroup = null;
      let matchType = 'nueva';

      for (const g of groups) {
        if (rk.word && g.words.includes(rk.word)) {
          matchedGroup = g;
          matchType = 'repetida';
          break;
        }
        if (rk.consonante && rk.consonante.length >= 2 && rk.consonante === g.consonante) {
          matchedGroup = g;
          matchType = 'consonante';
          if (rk.multiVowels.length >= 3 && rk.multiVowels === g.multiVowels) {
            matchType = 'multisilábica';
            multisyllabicHits++;
          }
          break;
        }
        if (rk.asonante && rk.asonante.length >= 2 && rk.asonante === g.asonante) {
          matchedGroup = g;
          matchType = 'asonante';
          if (rk.multiVowels.length >= 3 && rk.multiVowels === g.multiVowels) {
            matchType = 'multisilábica';
            multisyllabicHits++;
          }
          break;
        }
      }

      if (!matchedGroup) {
        matchedGroup = {
          letter: LETTERS[groups.length % LETTERS.length],
          color: RHYME_COLORS[groups.length % RHYME_COLORS.length],
          asonante: rk.asonante,
          consonante: rk.consonante,
          multiVowels: rk.multiVowels,
          words: [rk.word]
        };
        groups.push(matchedGroup);
      } else {
        matchedGroup.words.push(rk.word);
      }

      return {
        index: idx + 1,
        text: line,
        metricSyllables: m.metric,
        sinalefas: m.sinalefas,
        lastWord: rk.word,
        asonante: rk.asonante,
        consonante: rk.consonante,
        letter: matchedGroup.letter,
        color: matchedGroup.color,
        matchType
      };
    });

    // Structure pattern string (e.g., AABB, ABAB, ABBA, AAAA)
    const scheme = bars.map(b => b.letter).join('');
    let structureLabel = 'Patrón Libre (' + scheme + ')';
    if (scheme === 'AABB') structureLabel = 'Pareado Clásico (AABB)';
    else if (scheme === 'ABAB') structureLabel = 'Cruzado de Batalla (ABAB)';
    else if (scheme === 'ABBA') structureLabel = 'Estructura Abrazada (ABBA)';
    else if (scheme === 'AAAA') structureLabel = 'Monorrima Continua (AAAA)';
    else if (scheme === 'AA') structureLabel = 'Doble Barra Pareada (AA)';

    // Check filler words
    const fullLower = lines.join(' ').toLowerCase();
    const detectedFillers = FILLER_WORDS.filter(fw => {
      const re = new RegExp('\\b' + fw.replace(/\s+/g, '\\s+') + '\\b', 'i');
      return re.test(fullLower);
    });

    // Check target stimulus words
    const missingTargets = targetWords.filter(tw => !fullLower.includes(tw));

    // Check forced ending
    let forcedMatches = 0;
    if (forcedEnding) {
      const normEnd = normalizePhoneticTail(forcedEnding);
      bars.forEach(b => {
        if (normalizePhoneticTail(b.lastWord).endsWith(normEnd)) forcedMatches++;
      });
    }

    // Pocket consistency (ideal syllables at 90 BPM ~ 10-14, at 120 BPM ~ 12-18)
    const idealMin = bpm >= 112 ? 10 : 8;
    const idealMax = bpm >= 112 ? 20 : 16;
    const sylCounts = bars.map(b => b.metricSyllables);
    const avgSyl = sylCounts.reduce((a, b) => a + b, 0) / sylCounts.length;
    const maxDiff = Math.max(...sylCounts) - Math.min(...sylCounts);

    let metricScore = 35;
    if (avgSyl >= idealMin && avgSyl <= idealMax) metricScore += 10;
    if (maxDiff <= 3) metricScore += 15;
    else if (maxDiff <= 5) metricScore += 8;

    let rhymeScore = 15;
    const realRhymes = bars.filter(b => b.matchType === 'consonante' || b.matchType === 'multisilábica' || b.matchType === 'asonante').length;
    rhymeScore += Math.min(25, realRhymes * 12);
    rhymeScore += Math.min(15, multisyllabicHits * 10);
    if (bars.some(b => b.matchType === 'repetida')) rhymeScore -= 10;
    if (detectedFillers.length > 0) metricScore -= detectedFillers.length * 6;

    let totalScore = Math.max(15, Math.min(100, Math.round(metricScore + rhymeScore)));
    if (missingTargets.length > 0) totalScore = Math.max(20, totalScore - missingTargets.length * 15);
    if (forcedEnding && forcedMatches < Math.ceil(bars.length / 2)) totalScore = Math.max(20, totalScore - 18);

    const isValidChallenge = bars.length >= 2 && missingTargets.length === 0 && (!forcedEnding || forcedMatches >= 2);
    const xpEarned = isValidChallenge ? (multisyllabicHits > 0 ? 75 : totalScore >= 80 ? 60 : 50) : 15;

    // Generate Prof. Merengues Coach Feedback
    let coachTip = '';
    if (missingTargets.length > 0) {
      coachTip = 'Te faltó integrar ' + missingTargets.map(w => '"' + w.toUpperCase() + '"').join(' y ') + ' para validar el estímulo completo.';
    } else if (forcedEnding && forcedMatches < 2) {
      coachTip = 'Cierra al menos 2 barras con la terminación "-' + forcedEnding.toUpperCase() + '" sobre la caja.';
    } else if (bars.some(b => b.matchType === 'repetida')) {
      coachTip = '¡Ojo! Repetiste la misma palabra final. En batalla eso resta puntos; busca un par consonante distinto.';
    } else if (multisyllabicHits > 0) {
      coachTip = '¡FUEGO EN LA EXPLANADA! Conectaste rima multisilábica con ' + Math.round(avgSyl) + ' sílabas promedio por compás. Nivel pro.';
    } else if (maxDiff > 5) {
      coachTip = 'Buena rima (' + structureLabel + '), pero tus sílabas varían mucho (' + Math.min(...sylCounts) + ' a ' + Math.max(...sylCounts) + '). Empareja la longitud para clavar en la caja 4.';
    } else if (realRhymes === 0) {
      coachTip = 'Tus sílabas están parejas (' + Math.round(avgSyl) + ' síl.), pero las palabras finales aún no riman entre sí. Apunta vocales iguales al final.';
    } else {
      coachTip = '¡Patrón limpio! ' + structureLabel + ' con promedio de ' + Math.round(avgSyl) + ' sílabas métricas lista para soltar a ' + bpm + ' BPM.';
    }

    return {
      valid: isValidChallenge,
      bars,
      scheme,
      structureLabel,
      avgSyllables: Number(avgSyl.toFixed(1)),
      maxDiff,
      multisyllabicHits,
      detectedFillers,
      missingTargets,
      score: totalScore,
      xpEarned,
      coachTip
    };
  }

  // ============================================================================
  // 2. 5-TRACK WEB AUDIO BEAT & BASSLINE STUDIO
  // ============================================================================
  const TRACKS = [
    {
      id: 'boombap-92',
      num: '#01',
      name: 'Instrumental #01 (Explanada Boom Bap)',
      shortName: 'Explanada Boom Bap',
      genre: 'Boom Bap 90s',
      bpm: 92,
      bassNotes: [55.0, null, null, 55.0, 65.41, null, 73.42, null, 55.0, null, 82.41, null, 73.42, null, 65.41, null],
      chordNotes: [220.0, 261.63, 329.63],
      kickSteps: [0, 7, 10],
      snareSteps: [4, 12],
      hatMode: '8th'
    },
    {
      id: 'cypher-98',
      num: '#02',
      name: 'Instrumental #02 (Alameda 4×4 Groove)',
      shortName: 'Alameda 4×4',
      genre: 'Cypher Groove',
      bpm: 98,
      bassNotes: [65.41, null, 65.41, null, 77.78, null, 87.31, null, 65.41, null, 98.0, null, 87.31, null, 77.78, null],
      chordNotes: [261.63, 311.13, 392.0],
      kickSteps: [0, 3, 8, 10],
      snareSteps: [4, 12],
      hatMode: '8th-open'
    },
    {
      id: 'doble-118',
      num: '#03',
      name: 'Instrumental #03 (Doble Tempo Arena)',
      shortName: 'Doble Tempo Arena',
      genre: 'Velocidad / Semicorcheas',
      bpm: 118,
      bassNotes: [58.27, null, null, null, 69.30, null, null, null, 77.78, null, null, null, 65.41, null, 69.30, null],
      chordNotes: [233.08, 277.18, 349.23],
      kickSteps: [0, 6, 10],
      snareSteps: [4, 12],
      hatMode: '16th'
    },
    {
      id: 'trap-120',
      num: '#04',
      name: 'Instrumental #04 (Boom Bap / 808 Nocturno)',
      shortName: 'Nocturno 808',
      genre: 'Boom Bap Moderno',
      bpm: 120,
      bassNotes: [49.0, null, null, null, null, null, 58.27, null, 65.41, null, null, 58.27, null, null, 55.0, null],
      chordNotes: [196.0, 233.08, 293.66],
      kickSteps: [0, 6, 11],
      snareSteps: [4, 12],
      hatMode: 'trap'
    },
    {
      id: 'lofi-86',
      num: '#05',
      name: 'Instrumental #05 (Mármol Jazz Lo-Fi)',
      shortName: 'Mármol Jazz Lo-Fi',
      genre: 'Métrica & Calentamiento',
      bpm: 86,
      bassNotes: [61.74, null, null, null, 73.42, null, null, null, 82.41, null, null, null, 69.30, null, null, null],
      chordNotes: [246.94, 293.66, 369.99, 440.0],
      kickSteps: [0, 9],
      snareSteps: [4, 12],
      hatMode: 'swing'
    }
  ];

  function createBeatStudio(initialOpts) {
    const cfg = initialOpts || {};
    let ctx = null;
    let trackIndex = typeof cfg.trackIndex === 'number' ? cfg.trackIndex : 0;
    let bpm = cfg.bpm || TRACKS[trackIndex].bpm;
    let isPlaying = false;
    let isMuted = false;
    let timerId = null;
    let step16 = 0;
    let barCount = 0;
    let energy = 0.18;
    const stepListeners = new Set();
    const stateListeners = new Set();

    function ensureContext() {
      if (!ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }

    function notifyState() {
      const snap = getState();
      stateListeners.forEach(fn => {
        try { fn(snap); } catch (e) {}
      });
    }

    function triggerPad(type) {
      const ac = ensureContext();
      if (!ac || isMuted) return;
      const now = ac.currentTime;

      if (type === 'kick') {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        gain.gain.setValueAtTime(0.88, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.25);
        energy = 1.0;
      } else if (type === 'snare') {
        // Noise snap + body tone
        const len = Math.floor(ac.sampleRate * 0.13);
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const noise = ac.createBufferSource();
        noise.buffer = buf;
        const filter = ac.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 950;
        const nGain = ac.createGain();
        nGain.gain.setValueAtTime(0.46, now);
        nGain.gain.exponentialRampToValueAtTime(0.008, now + 0.13);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(ac.destination);
        noise.start(now);

        const body = ac.createOscillator();
        const bGain = ac.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(195, now);
        body.frequency.exponentialRampToValueAtTime(110, now + 0.08);
        bGain.gain.setValueAtTime(0.28, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        body.connect(bGain);
        bGain.connect(ac.destination);
        body.start(now);
        body.stop(now + 0.1);
        energy = Math.max(energy, 0.88);
      } else if (type === 'hat' || type === 'openhat') {
        const dur = type === 'openhat' ? 0.14 : 0.038;
        const len = Math.floor(ac.sampleRate * dur);
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const noise = ac.createBufferSource();
        noise.buffer = buf;
        const filter = ac.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 6800;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(type === 'openhat' ? 0.22 : 0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.004, now + dur);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);
        noise.start(now);
        energy = Math.max(energy, 0.45);
      } else if (type === 'air' || type === 'drop') {
        // Classic hip-hop cypher horn stab
        [440, 554.37, 659.25].forEach((freq) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq * 0.96, now);
          osc.frequency.linearRampToValueAtTime(freq, now + 0.04);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(now);
          osc.stop(now + 0.35);
        });
        energy = 1.0;
      } else if (type === 'scratch') {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(760, now + 0.06);
        osc.frequency.linearRampToValueAtTime(180, now + 0.13);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.15);
        energy = 0.85;
      }
    }

    function playBassAndChord(tr, s) {
      const ac = ensureContext();
      if (!ac || isMuted) return;
      const now = ac.currentTime;
      const bFreq = tr.bassNotes[s];
      if (bFreq) {
        const osc = ac.createOscillator();
        const filter = ac.createBiquadFilter();
        const gain = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bFreq, now);
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.008, now + 0.26);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.28);
      }
      if (s === 0 || (s === 8 && tr.hatMode !== '16th')) {
        tr.chordNotes.forEach((cf) => {
          const osc = ac.createOscillator();
          const filter = ac.createBiquadFilter();
          const gain = ac.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(cf, now);
          filter.type = 'lowpass';
          filter.frequency.value = 900;
          gain.gain.setValueAtTime(0.045, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ac.destination);
          osc.start(now);
          osc.stop(now + 0.46);
        });
      }
    }

    function runTick() {
      const tr = TRACKS[trackIndex];
      const s = step16 % 16;
      const beat4 = Math.floor(s / 4) + 1; // 1, 2, 3, 4
      if (s === 0 && step16 > 0) barCount++;
      const bar4 = (barCount % 4) + 1;

      if (tr.kickSteps.includes(s)) triggerPad('kick');
      if (tr.snareSteps.includes(s)) triggerPad('snare');

      if (tr.hatMode === '16th') {
        triggerPad('hat');
      } else if (tr.hatMode === 'trap') {
        if (s % 2 === 0 || s === 13 || s === 14 || s === 15) triggerPad('hat');
      } else if (tr.hatMode === '8th-open') {
        if (s === 14) triggerPad('openhat');
        else if (s % 2 === 0) triggerPad('hat');
      } else {
        if (s % 2 === 0) triggerPad('hat');
      }

      playBassAndChord(tr, s);

      stepListeners.forEach(fn => {
        try {
          fn({
            step16: s,
            beat4,
            bar4,
            isDownbeat: s === 0,
            isSnareBeat: s === 4 || s === 12,
            bpm,
            track: tr,
            energy
          });
        } catch (e) {}
      });

      step16 = (step16 + 1) % 16;
    }

    function reschedule() {
      if (timerId) clearInterval(timerId);
      if (!isPlaying) return;
      const stepMs = (60 / bpm / 4) * 1000;
      timerId = setInterval(runTick, stepMs);
    }

    function play() {
      ensureContext();
      if (isPlaying) return;
      isPlaying = true;
      step16 = 0;
      runTick();
      reschedule();
      notifyState();
    }

    function pause() {
      isPlaying = false;
      if (timerId) clearInterval(timerId);
      timerId = null;
      notifyState();
    }

    function toggle() {
      if (isPlaying) pause();
      else play();
      return isPlaying;
    }

    function setBpm(nextBpm) {
      bpm = Math.max(70, Math.min(165, Number(nextBpm) || 92));
      if (isPlaying) reschedule();
      notifyState();
    }

    function setTrack(idx, keepCustomBpm) {
      trackIndex = ((idx % TRACKS.length) + TRACKS.length) % TRACKS.length;
      if (!keepCustomBpm) bpm = TRACKS[trackIndex].bpm;
      if (isPlaying) reschedule();
      notifyState();
    }

    function setTrackByStyle(styleKey) {
      const map = { boombap: 0, groove: 1, double: 2, trap: 3, lofi: 4 };
      setTrack(map[styleKey] !== undefined ? map[styleKey] : 0, false);
    }

    function setMuted(m) {
      isMuted = Boolean(m);
      notifyState();
    }

    function decayEnergy() {
      energy = Math.max(isPlaying ? 0.32 : 0.16, energy * 0.92);
      return energy;
    }

    function getState() {
      return {
        isPlaying,
        isMuted,
        bpm,
        trackIndex,
        track: TRACKS[trackIndex],
        tracks: TRACKS
      };
    }

    return {
      tracks: TRACKS,
      play,
      pause,
      toggle,
      setBpm,
      setTrack,
      setTrackByStyle,
      setMuted,
      triggerPad,
      decayEnergy,
      getState,
      onStep(fn) { stepListeners.add(fn); return () => stepListeners.delete(fn); },
      onState(fn) { stateListeners.add(fn); fn(getState()); return () => stateListeners.delete(fn); }
    };
  }

  // ============================================================================
  // 3. VOICE LAB + MEDIARECORDER FREESTYLE TAKE RECORDER
  // ============================================================================
  function createVoiceLab() {
    let audioCtx = null;
    let stream = null;
    let analyser = null;
    let freqData = null;
    let mediaRecorder = null;
    let chunks = [];
    let micActive = false;
    let simActive = false;
    let isRecording = false;
    let peakDb = 0;
    let currentDb = 0;
    let aforoPct = 75;
    let scheduleKey = 'pico';
    let lastRecordingUrl = null;
    let simTick = 0;

    async function toggleMic() {
      if (micActive) {
        stopMic();
        return { mode: 'standby' };
      }
      try {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!audioCtx && AC) audioCtx = new AC();
        if (audioCtx && audioCtx.state === 'suspended') await audioCtx.resume();
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const source = audioCtx.createMediaStreamSource(stream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);
        freqData = new Uint8Array(analyser.frequencyBinCount);
        micActive = true;
        simActive = false;
        return { mode: 'live' };
      } catch (err) {
        micActive = false;
        simActive = true;
        return { mode: 'simulated', error: err };
      }
    }

    function stopMic() {
      if (isRecording && mediaRecorder) {
        try { mediaRecorder.stop(); } catch (e) {}
      }
      isRecording = false;
      micActive = false;
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
        stream = null;
      }
    }

    function toggleSim() {
      simActive = !simActive;
      if (simActive && micActive) stopMic();
      return simActive;
    }

    async function startRecording() {
      if (!micActive) {
        const res = await toggleMic();
        if (res.mode !== 'live' || !stream) {
          return { ok: false, reason: 'Activa un micrófono físico para grabar tu voz en archivo de audio.' };
        }
      }
      chunks = [];
      try {
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' });
          if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
          lastRecordingUrl = URL.createObjectURL(blob);
          if (typeof api.onRecordingReady === 'function') {
            api.onRecordingReady({ url: lastRecordingUrl, blob });
          }
        };
        mediaRecorder.start();
        isRecording = true;
        return { ok: true };
      } catch (e) {
        return { ok: false, reason: 'Tu navegador no permitió iniciar MediaRecorder.' };
      }
    }

    function stopRecording() {
      if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
        return true;
      }
      return false;
    }

    function sampleSpectrum(barCount) {
      const n = barCount || 32;
      const out = new Array(n).fill(0.06);
      simTick += 0.12;
      let sum = 0;

      if (micActive && analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        for (let i = 0; i < n; i++) {
          const v = (freqData[i % freqData.length] || 0) / 255;
          out[i] = Math.max(0.05, v);
          sum += out[i];
        }
      } else if (simActive) {
        for (let i = 0; i < n; i++) {
          const burst = Math.sin(simTick * 0.45) > 0.3 ? 1.15 : 0.72;
          const v = Math.min(1, Math.max(0.08, Math.abs(Math.sin(simTick * 1.35 + i * 0.38)) * (0.45 + 0.48 * Math.cos(simTick * 0.32 + i * 0.2)) * burst));
          out[i] = v;
          sum += v;
        }
      } else {
        for (let i = 0; i < n; i++) {
          out[i] = 0.05 + 0.02 * Math.sin(simTick + i * 0.4);
        }
      }

      currentDb = (micActive || simActive) ? Math.min(99, Math.round(36 + (sum / n) * 62)) : 0;
      if (currentDb > peakDb) peakDb = currentDb;

      const sonarScore = Math.min(100, Math.max(0, Math.round((currentDb - 30) * 1.4)));
      const scheduleBias = scheduleKey === 'pico' ? 18 : scheduleKey === 'finde' ? 22 : scheduleKey === 'noche' ? 14 : 8;
      const reactionScore = (micActive || simActive)
        ? Math.min(100, Math.round(sonarScore * 0.48 + aforoPct * 0.34 + scheduleBias))
        : Math.round(aforoPct * 0.45 + scheduleBias);

      return {
        bars: out,
        db: currentDb,
        peakDb,
        sonarScore,
        aforoPct,
        reactionScore,
        mode: micActive ? 'MIC EN VIVO' : simActive ? 'SIMULACIÓN MC' : 'STANDBY',
        isRecording,
        lastRecordingUrl
      };
    }

    const api = {
      toggleMic,
      stopMic,
      toggleSim,
      startRecording,
      stopRecording,
      resetPeak() { peakDb = 0; },
      setAforo(pct) { aforoPct = Number(pct) || 75; },
      setSchedule(k) { scheduleKey = k || 'pico'; },
      sampleSpectrum,
      onRecordingReady: null
    };
    return api;
  }

  // ============================================================================
  // 4. STIMULUS ARENA, CURRICULUM & BELLAS ARTES HISTORICAL ARCHIVE
  // ============================================================================
  const STIMULUS_POOLS = {
    easy: [
      'CALLE', 'FUEGO', 'ESPEJO', 'TIEMPO', 'CIUDAD', 'VIENTO', 'ESQUINA', 'NOCHE',
      'VERDAD', 'CAMINO', 'SOMBRA', 'TRUENO', 'DESTINO', 'ALTURA', 'LATIDO', 'PUENTE'
    ],
    hard: [
      'CONTRATIEMPO', 'METRÓNOMO', 'GRAVEDAD', 'LABERINTO', 'RELÁMPAGO', 'PARADOJA',
      'SINALEFA', 'ARQUITECTURA', 'VERTIGINOSO', 'CALEIDOSCOPIO', 'ALQUIMIA', 'EPICENTRO'
    ],
    tematica: [
      'EXPLANADA DE MÁRMOL', 'METRO HORA PICO', 'ALAMEDA CENTRAL', 'CÚPULA DORADA',
      'CORREDOR MADERO', 'TELÓN DE CRISTAL', 'LLUVIA EN EL CYPHER', 'DE LA BANCA AL ESTADIO'
    ],
    opuestos: [
      'MÁRMOL vs. ASFALTO', 'SILENCIO vs. OVACIÓN', ' GUION vs. IMPROVISACIÓN',
      ' SOMBRA vs. REFLECTOR', 'CALMA vs. DOBLE TEMPO', 'RAÍZ vs. FUTURO'
    ],
    terminacion: [
      { ending: 'ACIÓN', label: 'Terminación -ACIÓN', hints: ['improvisación', 'ovación', 'estación', 'corazón', 'canción', 'presión'] },
      { ending: 'ENTE', label: 'Terminación -ENTE', hints: ['mente', 'frente', 'presente', 'corriente', 'puente', 'diferente'] },
      { ending: 'ARTE', label: 'Terminación -ARTE', hints: ['arte', 'parte', 'estandarte', 'descarte', 'aparte', 'baluarte'] },
      { ending: 'EMPO', label: 'Terminación -EMPO / -ENTO', hints: ['tiempo', 'contratiempo', 'viento', 'momento', 'aliento', 'ciento'] },
      { ending: 'IDA', label: 'Terminación -IDA', hints: ['vida', 'salida', 'medida', 'herida', 'avenida', 'encendida'] }
    ]
  };

  const DAILY_CHALLENGES = [
    { w1: 'barrio', w2: 'fuerza', prompt: 'RIMA CON “BARRIO” Y “FUERZA”.' },
    { w1: 'mármol', w2: 'ritmo', prompt: 'RIMA CON “MÁRMOL” Y “RITMO”.' },
    { w1: 'alameda', w2: 'fuego', prompt: 'RIMA CON “ALAMEDA” Y “FUEGO”.' },
    { w1: 'pulso', w2: 'ciudad', prompt: 'RIMA CON “PULSO” Y “CIUDAD”.' },
    { w1: 'cúpula', w2: 'verso', prompt: 'RIMA CON “CÚPULA” Y “VERSO”.' }
  ];

  const CURRICULUM = [
    {
      id: 'flow',
      num: '01',
      title: 'FLOW & MÉTRICA',
      cardOverlay: '‘FLOW & MÉTRICA’',
      overlayColor: '#FFFFFF',
      cat: 'tecnica',
      tag: 'Técnica',
      bpmTarget: 92,
      trackIdx: 0,
      img: 'assets/images/card_flow_studio.jpg',
      summary: 'Domina el compás 4/4, la respiración diafragmática y el aterrizaje exacto de tu sílaba tónica sobre la caja (tiempos 2 y 4).',
      theory: [
        'Bombo (1 y 3) = apoyo grave; Caja/Snare (2 y 4) = blanco donde clava la rima.',
        'Entre 10 y 14 sílabas métricas por barra es el "pocket" ideal en 90–95 BPM.',
        'Respira en el micro-hueco después de la caja 4 sin cortar la dicción.'
      ],
      exampleBars: [
        'Salgo del Metro directo a la explanada,',
        'mi voz contra el mármol nunca se quebranta.'
      ],
      drills: [
        { id: 'flow-1', name: 'Clavar sílaba tónica en Caja 4 (92 BPM)', xp: 30, mode: 'easy' },
        { id: 'flow-2', name: 'Pareado limpio de 11–13 sílabas con sinalefa', xp: 35, mode: 'terminacion' },
        { id: 'flow-3', name: 'Ver Clase Magistral Arcade 32-Bit con Prof. Merengues', xp: 50, isArcadeClass: true }
      ]
    },
    {
      id: 'estimulos',
      num: '02',
      title: 'ESTÍMULOS',
      cardOverlay: '‘ESTÍMULOS’',
      overlayColor: '#D4FF00',
      cat: 'impro',
      tag: 'Improvisación',
      bpmTarget: 98,
      trackIdx: 1,
      img: 'assets/images/cypher_battle_circle.jpg',
      summary: 'Entrena reflejos mentales con cambios de palabra cada 5 y 8 segundos usando mapas semánticos y cero muletillas.',
      theory: [
        'No repitas solo la palabra estímulo: extrae 3 asociaciones inmediatas (lugar, acción, metáfora).',
        'Piensa primero la palabra rima del compás 2 y camina hacia ella con naturalidad.',
        'Elimina muletillas ("eh", "este", "o sea") sustituyéndolas por silencios rítmicos.'
      ],
      exampleBars: [
        'Prenden el estímulo y activo mi radar,',
        'cada objeto en la plaza se vuelve instrumental.'
      ],
      drills: [
        { id: 'est-1', name: 'Ronda Easy Mode (10s) sin muletillas', xp: 30, mode: 'easy' },
        { id: 'est-2', name: 'Sprint Hard Mode (5s) cambiando en cada compás', xp: 45, mode: 'hard' },
        { id: 'est-3', name: 'Duelo de Conceptos Opuestos CDMX', xp: 40, mode: 'opuestos' }
      ]
    },
    {
      id: 'doble',
      num: '03',
      title: 'DOBLE TEMPO',
      cardOverlay: '‘DOBLE TEMPO’',
      overlayColor: '#D4FF00',
      cat: 'tecnica',
      tag: 'Velocidad',
      bpmTarget: 118,
      trackIdx: 2,
      img: 'assets/images/explanada_freestyle.jpg',
      summary: 'Subdivide cada tiempo en semicorcheas (1-e-&-a), alterna tresillos y cambia de velocidad sin perder claridad vocal.',
      theory: [
        'La velocidad nace de consonantes explosivas limpias (p, t, k, r), no de apretar la garganta.',
        'Usa el "Flow Switch": 2 compases a tiempo normal + ráfaga en el compás 3 + freno seco en el 4.',
        'Apoya el aire desde el abdomen para sostener 16–20 sílabas por barra.'
      ],
      exampleBars: [
        'Acelero la cadencia cuando sube la frecuencia en el compás,',
        'corto en seco sobre el golpe y la plaza pide más.'
      ],
      drills: [
        { id: 'dob-1', name: 'Subdivisión de semicorcheas a 118 BPM', xp: 40, mode: 'tematica' },
        { id: 'dob-2', name: 'Cambio de medio tiempo a Doble Tempo (Flow Switch)', xp: 45, mode: 'hard' }
      ]
    },
    {
      id: 'escena',
      num: '04',
      title: 'PUNCHLINE & PLAZA',
      cardOverlay: '‘PRESENCIA’',
      overlayColor: '#FF5733',
      cat: 'escena',
      tag: 'Escenario',
      bpmTarget: 120,
      trackIdx: 3,
      img: 'assets/images/card_punchline_stage.jpg',
      summary: 'Domina la regla 3+1 de construcción de remate, lectura de audiencia en vivo y la Pausa Activa de 2 segundos de Bellas Artes.',
      theory: [
        'Compases 1 y 2 plantean la premisa (Setup); Compás 3 genera tensión; Compás 4 descarga el giro.',
        'Pausa Activa (ADN Bellas Artes Lab): deja correr 2.0s tras una ovación antes de soltar tu siguiente idea.',
        'Integra lo que ocurre alrededor (Metro, lluvia, público) para volver irrepetible tu ronda.'
      ],
      exampleBars: [
        'Dicen que el talento solo vive en un teatro de cristal,',
        'pero el arte más honesto hoy retumba en este umbral.'
      ],
      drills: [
        { id: 'esc-1', name: 'Arquitectura 3+1 con remate multisilábico', xp: 45, mode: 'opuestos' },
        { id: 'esc-2', name: 'Control de pico dB + Pausa Activa en el Lab de Voz', xp: 50, mode: 'tematica' }
      ]
    }
  ];

  const HISTORIA_BELLAS_ARTES = {
    heroTitle: 'DE LA CÚPULA DE CARRARA AL TEMPLO DEL FREESTYLE',
    heroSubtitle: 'Cómo el cruce entre el Palacio de Bellas Artes, la Alameda Central y el Metro de la CDMX forjó una de las escuelas de improvisación más intensas de habla hispana.',
    heroImg: 'assets/images/bellas_artes_historia_hero.jpg',
    stats: [
      { value: '1904–1934', label: 'CONSTRUCCIÓN DEL PALACIO', detail: 'Adamo Boari (Art Nouveau) y Federico Mariscal (Art Déco mexicano).' },
      { value: '90,000 m²', label: 'ALAMEDA CENTRAL (1592)', detail: 'El parque público más antiguo del continente americano, costado poniente.' },
      { value: '1.63M+', label: 'VISITANTES ANUALES', detail: 'Confluencia cultural viva entre museos, calle Madero y Líneas 2 y 8 del Metro.' },
      { value: '+15 AÑOS', label: 'TRADICIÓN DE CYPHERS', detail: 'Círculos diarios de lunes a domingo entre bancas de cantera y piso de mármol.' }
    ],
    eras: [
      {
        year: '1592 – 1934',
        tag: 'ARQUITECTURA & ACÚSTICA',
        title: 'El Escenario de Mármol y Cristal',
        desc: 'Trazada la Alameda Central en 1592 e inaugurado el Palacio de Bellas Artes en 1934 con mármol blanco de Carrara por fuera, mármoles mexicanos por dentro, murales de Rivera, Orozco y Siqueiros y el legendario telón antifuego de un millón de cristales Tiffany, su explanada exterior creó sin proponérselo una caja de resonancia urbana única.'
      },
      {
        year: '2007 – 2012',
        tag: 'RAÍZ SUBTERRÁNEA',
        title: 'A Pulmón Limpio al Salir del Metro',
        desc: 'Al pie de la salida del Metro Bellas Artes y las jardineras de la Alameda comenzaron a reunirse beatboxers, b-boys y MCs con bocinas portátiles o a capela. Sin micrófonos ni tarimas, aprender a proyectar el diafragma por encima del tráfico de Eje Central se volvió la primera lección obligatoria.'
      },
      {
        year: '2013 – 2018',
        tag: 'EDAD DE ORO DE PLAZA',
        title: 'El Gimnasio Mental del Centro Histórico',
        desc: 'Junto al Monumento a la Revolución y torneos callejeros legendarios, Bellas Artes consolidó el sello capitalino: ingenio veloz, respuesta al instante, cultura general y lectura del transeúnte. Figuras históricas y campeones internacionales del circuito mexicano curtieron su temple en las plazas de la CDMX antes de llenar arenas.'
      },
      {
        year: '2019 – 2026',
        tag: 'BELLAS ARTES LAB → ACADEMIA',
        title: 'Ciencia Acústica y Escuela Abierta al Mundo',
        desc: 'A partir de la observación real de campo —midiendo decibeles, anillos de aforo de 35 a 300 personas y horarios pico de audiencia— nace Bellas Artes Academia ("Cerca de Mí"): un puente digital que lleva la mística, la presión real y la pedagogía de la explanada directo a tu habitación.'
      }
    ],
    schedules: {
      tarde: {
        label: '15:00 – 17:00 H · NÚCLEO DE ENTRENAMIENTO',
        aforo: '35 – 60 personas (1–2 anillos)',
        profile: [
          { name: 'Comunidad Freestyle & Estudiantes', pct: 48 },
          { name: 'Paseo Alameda Central', pct: 24 },
          { name: 'Público de Tránsito Metro', pct: 18 },
          { name: 'Turismo Cultural', pct: 10 }
        ],
        insight: 'Horario ideal de taller: círculo cercano en las bancas laterales donde se pulen estructuras 4×4, métricas y terminaciones sin tanta saturación ambiental.'
      },
      pico: {
        label: '17:00 – 20:00 H · HORA PICO METRO & MADERO',
        aforo: '140 – 220 personas (3–4 anillos)',
        profile: [
          { name: 'Público de Tránsito · Metro L2/L8', pct: 36 },
          { name: 'Comunidad Freestyle', pct: 30 },
          { name: 'Familias & Paseo Alameda', pct: 19 },
          { name: 'Turismo Corredor Madero', pct: 15 }
        ],
        insight: 'Máximo flujo saliendo del Metro y calle Madero: el público general premia la claridad vocal, el carisma escénico y las referencias ingeniosas a lo que pasa en vivo.'
      },
      noche: {
        label: '20:00 – 22:00 H · CYPHER NOCTURNO',
        aforo: '90 – 150 personas (2–3 anillos)',
        profile: [
          { name: 'Comunidad Hardcore & MCs', pct: 52 },
          { name: 'Jóvenes Nocturnos Centro', pct: 26 },
          { name: 'Tránsito Tardío', pct: 14 },
          { name: 'Visitantes Palacio Iluminado', pct: 8 }
        ],
        insight: 'Bajo la cúpula iluminada el oído del círculo se vuelve más técnico: brillan las multisilábicas, el doble tempo limpio y los punchlines de estructura compleja.'
      },
      finde: {
        label: 'SÁBADO Y DOMINGO · AFORO DE COMPETENCIA',
        aforo: '250 – 300+ personas (5 anillos llenos)',
        profile: [
          { name: 'Familias y Visitantes CDMX', pct: 34 },
          { name: 'Comunidad Torneos & Ligas', pct: 32 },
          { name: 'Turismo Nacional e Internacional', pct: 22 },
          { name: 'Tránsito Eje Central', pct: 12 }
        ],
        insight: 'Simulación de gran escenario: con 5 anillos cerrados la ovación rebota fuerte sobre el mármol; dominar la Pausa Activa de 2 segundos marca la diferencia entre perder el compás o adueñarse de la plaza.'
      }
    },
    codeOfHonor: [
      { code: '01', title: 'Respeto al Círculo y al Peatón', desc: 'La plaza es espacio público: se cuida el paso hacia la Alameda y se integra al visitante con ingenio, nunca con agresión.' },
      { code: '02', title: 'Todo Queda en el Compás', desc: 'En batalla se compite con argumentos y métricas; al terminar el último 4×4 siempre hay mano al centro.' },
      { code: '03', title: 'Micrófono Abierto al Nuevo', desc: 'Nadie nació sabiendo rimar en doble tempo: en el cypher se respeta igual al campeón que a quien suelta su primera barra.' }
    ]
  };

  global.BellasEngine = {
    syllabifyWord,
    extractRhymeKeys,
    countLineMetricSyllables,
    analyzeBars,
    createBeatStudio,
    createVoiceLab,
    STIMULUS_POOLS,
    DAILY_CHALLENGES,
    CURRICULUM,
    HISTORIA_BELLAS_ARTES,
    TRACKS
  };
})(window);
