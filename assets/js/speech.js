/**
 * Spellify Speech & Audio Manager
 * Fixes async voice-loading race conditions in Web Speech API and adds
 * normal/slow pronunciation, voice selection, and subtle Web Audio chimes.
 */
(function (global) {
  'use strict';

  const PREFERRED_VOICES = [
    'google us english',
    'samantha',
    'aria',
    'jenny',
    'ava',
    'allison',
    'alex',
    'daniel',
    'karen'
  ];

  const SpeechManager = {
    voices: [],
    selectedVoiceURI: '',
    rate: 0.85,
    soundEffects: true,
    isSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    _listeners: [],
    _speakingListeners: [],
    _audioCtx: null,

    init(settings) {
      if (settings) {
        if (typeof settings.voiceURI === 'string') this.selectedVoiceURI = settings.voiceURI;
        if (typeof settings.rate === 'number') this.rate = settings.rate;
        if (typeof settings.soundEffects === 'boolean') this.soundEffects = settings.soundEffects;
      }

      if (!this.isSupported) return;

      const load = () => {
        const raw = window.speechSynthesis.getVoices() || [];
        // Filter to English voices first; keep all if none marked English
        const english = raw.filter(v => /^en\b/i.test(v.lang));
        this.voices = english.length ? english : raw;

        if (!this.selectedVoiceURI || !this.voices.some(v => v.voiceURI === this.selectedVoiceURI)) {
          const best = this._pickBestVoice(this.voices);
          if (best) this.selectedVoiceURI = best.voiceURI;
        }
        this._listeners.forEach(fn => {
          try { fn(this.voices, this.selectedVoiceURI); } catch (_) {}
        });
      };

      load();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', load);
      } else {
        window.speechSynthesis.onvoiceschanged = load;
      }
    },

    _pickBestVoice(voices) {
      if (!voices.length) return null;
      // Prefer en-US voices matching known high-quality voices
      for (let i = 0; i < PREFERRED_VOICES.length; i++) {
        const target = PREFERRED_VOICES[i];
        const match = voices.find(v => v.name.toLowerCase().includes(target));
        if (match) return match;
      }
      const usVoice = voices.find(v => /en[-_]US/i.test(v.lang));
      return usVoice || voices[0];
    },

    onVoicesChanged(fn) {
      this._listeners.push(fn);
      if (this.voices.length) fn(this.voices, this.selectedVoiceURI);
    },

    onSpeakingChange(fn) {
      this._speakingListeners.push(fn);
    },

    _emitSpeaking(isSpeaking) {
      this._speakingListeners.forEach(fn => {
        try { fn(isSpeaking); } catch (_) {}
      });
    },

    getSelectedVoice() {
      if (!this.voices.length && this.isSupported) {
        const raw = window.speechSynthesis.getVoices() || [];
        const english = raw.filter(v => /^en\b/i.test(v.lang));
        this.voices = english.length ? english : raw;
      }
      return this.voices.find(v => v.voiceURI === this.selectedVoiceURI) || this._pickBestVoice(this.voices);
    },

    setVoice(voiceURI) {
      this.selectedVoiceURI = voiceURI;
    },

    setRate(rate) {
      this.rate = Math.min(1.3, Math.max(0.5, Number(rate) || 0.85));
    },

    setSoundEffects(enabled) {
      this.soundEffects = Boolean(enabled);
    },

    stop() {
      if (this.isSupported) {
        window.speechSynthesis.cancel();
        this._emitSpeaking(false);
      }
    },

    speak(text, options) {
      if (!this.isSupported || !text) return;
      const opts = options || {};
      const rate = typeof opts.rate === 'number' ? opts.rate : this.rate;
      const pitch = typeof opts.pitch === 'number' ? opts.pitch : 1.0;

      // Cancel any ongoing speech cleanly to avoid queue buildup
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const voice = this.getSelectedVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || 'en-US';
      } else {
        utterance.lang = 'en-US';
      }
      utterance.volume = 1;
      utterance.rate = rate;
      utterance.pitch = pitch;

      utterance.onstart = () => {
        if (opts.animate !== false) this._emitSpeaking(true);
      };
      utterance.onend = () => {
        this._emitSpeaking(false);
      };
      utterance.onerror = () => {
        this._emitSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    },

    speakWord(word, slow) {
      const rate = slow ? Math.max(0.45, Math.min(0.6, this.rate - 0.25)) : this.rate;
      this.speak(word, { rate: rate, pitch: 1.0, animate: true });
    },

    speakFeedback(text) {
      this.speak(text, { rate: Math.min(1.05, this.rate + 0.1), pitch: 1.05, animate: false });
    },

    playChime(type) {
      if (!this.soundEffects) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this._audioCtx) this._audioCtx = new AudioCtx();
        const ctx = this._audioCtx;
        if (ctx.state === 'suspended') ctx.resume();

        const now = ctx.currentTime;
        const playNotes = (notes, step, wave, vol) => {
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = wave || 'sine';
            const t0 = now + idx * step;
            osc.frequency.setValueAtTime(freq, t0);
            gain.gain.setValueAtTime(0.001, t0);
            gain.gain.exponentialRampToValueAtTime(vol || 0.11, t0 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.26);
          });
        };

        if (type === 'correct') {
          playNotes([523.25, 659.25], 0.075, 'sine', 0.11);
        } else if (type === 'combo') {
          playNotes([523.25, 659.25, 783.99], 0.07, 'triangle', 0.12);
        } else if (type === 'milestone' || type === 'streak') {
          playNotes([523.25, 659.25, 783.99, 1046.5], 0.075, 'triangle', 0.13);
        } else if (type === 'finish') {
          playNotes([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.09, 'triangle', 0.13);
        } else if (type === 'wrong') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.exponentialRampToValueAtTime(175, now + 0.22);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        }
      } catch (_) {
        // Ignore audio context errors on restricted browsers
      }
    }
  };

  global.Spellify = global.Spellify || {};
  global.Spellify.Speech = SpeechManager;
})(window);
