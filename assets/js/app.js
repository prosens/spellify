/**
 * Spellify Application Controller
 * Manages School Set & Global Set word lists, Fisher-Yates shuffling,
 * alternate-spelling/accent-aware verification, LCS letter-by-letter diffing,
 * kid-friendly celebration gestures & confetti, and persistent scores/mistakes analytics.
 */
(function (global) {
  'use strict';

  const STORAGE_SETTINGS_KEY = 'spellify_settings_v2';
  const STORAGE_DATA_KEY = 'spellify_data_v2';

  const DEFAULT_SETTINGS = {
    theme: 'light',
    voiceURI: '',
    rate: 0.85,
    spokenFeedback: true,
    soundEffects: true,
    celebrationsEnabled: true,
    geminiApiKey: '',
    geminiModel: 'gemini-2.5-flash'
  };

  const DEFAULT_DATA = {
    lifetime: {
      correct: 0,
      attempted: 0,
      bestStreak: 0,
      masteredWords: []
    },
    mistakes: {},      // { [lowercaseKey]: { word, count, attempts: [], lastMissed } }
    sessionHistory: [] // [{ date, listName, correct, attempted, accuracy, mistakesCount, bestStreak }]
  };

  const SUBLIST_OPTIONS = {
    school: [
      { id: 'school', label: 'All School' },
      { id: 'school_one', label: '🐝 One Bee' },
      { id: 'school_two', label: '🐝🐝 Two Bee' },
      { id: 'school_three', label: '🐝🐝🐝 Three Bee' }
    ],
    global: [
      { id: 'global', label: 'All Global' },
      { id: 'global_scripps', label: 'Scripps 5th Grade' },
      { id: 'global_vca', label: 'VCA Grade 5' }
    ]
  };

  // =========================================================================
  // Helpers
  // =========================================================================

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
        ' ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function wordKey(word) {
    return (word || '').trim().toLowerCase();
  }

  /**
   * Longest Common Subsequence (LCS) character alignment for clear spelling diffs.
   */
  function buildSpellingDiff(typedRaw, expectedRaw) {
    const typed = typedRaw.trim().toLowerCase();
    const expected = expectedRaw.trim().toLowerCase();
    const m = typed.length;
    const n = expected.length;

    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (typed[i] === expected[j]) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
    }

    const typedHtml = [];
    const expectedHtml = [];
    let i = 0;
    let j = 0;

    while (i < m && j < n) {
      if (typed[i] === expected[j]) {
        const ch = expectedRaw.trim()[j] || typed[i];
        typedHtml.push('<span class="sp-char sp-char--ok">' + escapeHtml(typed[i] === ' ' ? '␣' : typed[i]) + '</span>');
        expectedHtml.push('<span class="sp-char sp-char--ok">' + escapeHtml(ch === ' ' ? '␣' : ch) + '</span>');
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        typedHtml.push('<span class="sp-char sp-char--err">' + escapeHtml(typed[i] === ' ' ? '␣' : typed[i]) + '</span>');
        i++;
      } else {
        const ch = expectedRaw.trim()[j] || expected[j];
        expectedHtml.push('<span class="sp-char sp-char--expected">' + escapeHtml(ch === ' ' ? '␣' : ch) + '</span>');
        j++;
      }
    }
    while (i < m) {
      typedHtml.push('<span class="sp-char sp-char--err">' + escapeHtml(typed[i] === ' ' ? '␣' : typed[i]) + '</span>');
      i++;
    }
    while (j < n) {
      const ch = expectedRaw.trim()[j] || expected[j];
      expectedHtml.push('<span class="sp-char sp-char--expected">' + escapeHtml(ch === ' ' ? '␣' : ch) + '</span>');
      j++;
    }

    return {
      typedHtml: typedHtml.length ? typedHtml.join('') : '<span class="text-muted fst-italic">(blank)</span>',
      expectedHtml: expectedHtml.join('')
    };
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return JSON.parse(JSON.stringify(fallback));
      return Object.assign(JSON.parse(JSON.stringify(fallback)), JSON.parse(raw));
    } catch (_) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  // =========================================================================
  // Application State
  // =========================================================================

  const App = {
    settings: loadJSON(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS),
    data: loadJSON(STORAGE_DATA_KEY, DEFAULT_DATA),
    activeGroup: 'school', // 'school' | 'global' | 'mistakes'
    activeListId: 'school',

    // Session state
    phase: 'idle', // 'idle' | 'active' | 'verified' | 'finished'
    queue: [],
    totalInSession: 0,
    masteredInSession: 0,
    currentWord: null,
    currentDefData: null,
    sessionCorrect: 0,
    sessionAttempted: 0,
    sessionStreak: 0,
    sessionBestStreak: 0,
    sessionMistakeWords: new Set(),
    sessionRecorded: false,

    // Bootstrap modal instances
    scoresModal: null,
    settingsModal: null,

    init() {
      if (!this.data.lifetime) this.data.lifetime = JSON.parse(JSON.stringify(DEFAULT_DATA.lifetime));
      if (!Array.isArray(this.data.lifetime.masteredWords)) this.data.lifetime.masteredWords = [];
      if (!this.data.mistakes || typeof this.data.mistakes !== 'object') this.data.mistakes = {};
      if (!Array.isArray(this.data.sessionHistory)) this.data.sessionHistory = [];

      this.cacheDom();
      this.applyTheme(this.settings.theme);

      // Initialize Celebrations Engine
      if (global.Spellify.Celebrations) {
        global.Spellify.Celebrations.init(this.dom.confettiCanvas, this.settings.celebrationsEnabled !== false);
      }

      // Initialize Speech Manager
      global.Spellify.Speech.init({
        voiceURI: this.settings.voiceURI,
        rate: this.settings.rate,
        soundEffects: this.settings.soundEffects
      });
      global.Spellify.Speech.onVoicesChanged((voices, selectedURI) => {
        this.populateVoices(voices, selectedURI);
      });
      global.Spellify.Speech.onSpeakingChange((isSpeaking) => {
        this.dom.listenBtn.classList.toggle('is-speaking', isSpeaking);
      });

      // Initialize Modals
      this.scoresModal = new bootstrap.Modal(this.dom.scoresModalEl);
      this.settingsModal = new bootstrap.Modal(this.dom.settingsModalEl);

      this.bindEvents();
      this.syncSettingsUI();
      this.updateAllCounts();
      this.selectList('school', true);
    },

    cacheDom() {
      const $ = id => document.getElementById(id);
      this.dom = {
        confettiCanvas: $('confettiCanvas'),

        // Navbar
        openScoresBtn: $('openScoresBtn'),
        mistakesNavBadge: $('mistakesNavBadge'),
        openSettingsBtn: $('openSettingsBtn'),
        geminiActiveDot: $('geminiActiveDot'),
        themeToggleBtn: $('themeToggleBtn'),
        themeIcon: $('themeIcon'),

        // Word Set Switcher
        groupTabs: document.querySelectorAll('.sp-list-tab[data-group]'),
        countSchool: $('countSchool'),
        countGlobal: $('countGlobal'),
        countMistakesTab: $('countMistakesTab'),
        mistakesListTab: $('mistakesListTab'),
        subListBar: $('subListBar'),

        // Stats Strip
        statScore: $('statScore'),
        statAccuracy: $('statAccuracy'),
        statStreak: $('statStreak'),
        statBestStreak: $('statBestStreak'),
        statRemaining: $('statRemaining'),
        statListName: $('statListName'),
        statMistakes: $('statMistakes'),
        statMistakesCard: $('statMistakesCard'),

        // Stage Views
        sessionProgressBar: $('sessionProgressBar'),
        idleView: $('idleView'),
        idleListTitle: $('idleListTitle'),
        idleListDesc: $('idleListDesc'),
        startSessionBtn: $('startSessionBtn'),
        idleScoresBtn: $('idleScoresBtn'),
        providerStatusLine: $('providerStatusLine'),

        quizView: $('quizView'),
        wordProgressPill: $('wordProgressPill'),
        liveStreakPill: $('liveStreakPill'),
        restartSessionBtn: $('restartSessionBtn'),
        listenBtn: $('listenBtn'),
        listenBtnLabel: $('listenBtnLabel'),
        slowBtn: $('slowBtn'),
        defBtn: $('defBtn'),
        hintBtn: $('hintBtn'),
        hintBtnLabel: $('hintBtnLabel'),
        skipBtn: $('skipBtn'),
        gestureStage: $('gestureStage'),
        spellingForm: $('spellingForm'),
        spellingInput: $('spellingInput'),
        verifyBtn: $('verifyBtn'),
        nextWordBtn: $('nextWordBtn'),
        feedbackBanner: $('feedbackBanner'),

        hintCard: $('hintCard'),
        hintProviderBadge: $('hintProviderBadge'),
        hintPhonetic: $('hintPhonetic'),
        closeHintBtn: $('closeHintBtn'),
        hintLoading: $('hintLoading'),
        hintLoadingText: $('hintLoadingText'),
        hintContent: $('hintContent'),

        finishedView: $('finishedView'),
        finishedSubtitle: $('finishedSubtitle'),
        finishedScore: $('finishedScore'),
        finishedAccuracy: $('finishedAccuracy'),
        finishedBestStreak: $('finishedBestStreak'),
        practiceMissedAfterBtn: $('practiceMissedAfterBtn'),
        restartAfterBtn: $('restartAfterBtn'),
        viewReportAfterBtn: $('viewReportAfterBtn'),

        // Scores Modal
        scoresModalEl: $('scoresModal'),
        tabScoresBtn: $('tabScoresBtn'),
        tabMistakesBtn: $('tabMistakesBtn'),
        modalMistakesCount: $('modalMistakesCount'),
        kpiAccuracy: $('kpiAccuracy'),
        kpiCorrect: $('kpiCorrect'),
        kpiMastered: $('kpiMastered'),
        kpiBestStreak: $('kpiBestStreak'),
        masterySchoolOneText: $('masterySchoolOneText'),
        masterySchoolOneBar: $('masterySchoolOneBar'),
        masterySchoolTwoText: $('masterySchoolTwoText'),
        masterySchoolTwoBar: $('masterySchoolTwoBar'),
        masterySchoolThreeText: $('masterySchoolThreeText'),
        masterySchoolThreeBar: $('masterySchoolThreeBar'),
        masteryGlobalText: $('masteryGlobalText'),
        masteryGlobalBar: $('masteryGlobalBar'),
        clearHistoryBtn: $('clearHistoryBtn'),
        sessionHistoryWrap: $('sessionHistoryWrap'),
        mistakeSearchInput: $('mistakeSearchInput'),
        practiceMistakesModalBtn: $('practiceMistakesModalBtn'),
        exportMistakesBtn: $('exportMistakesBtn'),
        clearMistakesBtn: $('clearMistakesBtn'),
        mistakeDefPreview: $('mistakeDefPreview'),
        mistakeDefPreviewBody: $('mistakeDefPreviewBody'),
        closeMistakeDefBtn: $('closeMistakeDefBtn'),
        mistakesListWrap: $('mistakesListWrap'),

        // Settings Modal
        settingsModalEl: $('settingsModal'),
        voiceSelect: $('voiceSelect'),
        testVoiceBtn: $('testVoiceBtn'),
        rateSlider: $('rateSlider'),
        rateValue: $('rateValue'),
        spokenFeedbackToggle: $('spokenFeedbackToggle'),
        soundEffectsToggle: $('soundEffectsToggle'),
        celebrationsToggle: $('celebrationsToggle'),
        geminiStatusBadge: $('geminiStatusBadge'),
        geminiKeyInput: $('geminiKeyInput'),
        toggleGeminiKeyVisBtn: $('toggleGeminiKeyVisBtn'),
        geminiModelSelect: $('geminiModelSelect'),
        testGeminiBtn: $('testGeminiBtn'),
        clearGeminiKeyBtn: $('clearGeminiKeyBtn'),
        geminiTestStatus: $('geminiTestStatus'),
        clearCacheBtn: $('clearCacheBtn'),
        resetAllDataBtn: $('resetAllDataBtn'),

        toastContainer: $('toastContainer')
      };
    },

    bindEvents() {
      // Theme toggle
      this.dom.themeToggleBtn.addEventListener('click', () => {
        const nextTheme = this.settings.theme === 'dark' ? 'light' : 'dark';
        this.settings.theme = nextTheme;
        this.saveSettings();
        this.applyTheme(nextTheme);
      });

      // Navbar modals
      this.dom.openScoresBtn.addEventListener('click', () => this.openScoresModal('scores'));
      this.dom.idleScoresBtn.addEventListener('click', () => this.openScoresModal('scores'));
      this.dom.viewReportAfterBtn.addEventListener('click', () => this.openScoresModal('scores'));
      this.dom.statMistakesCard.addEventListener('click', () => this.openScoresModal('mistakes'));
      this.dom.openSettingsBtn.addEventListener('click', () => this.openSettingsModal());

      // Provider status link
      this.dom.providerStatusLine.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'quickConfigureGeminiLink') {
          e.preventDefault();
          this.openSettingsModal();
          setTimeout(() => this.dom.geminiKeyInput.focus(), 300);
        }
      });

      // Primary group switcher tabs (School Set / Global Set / Missed Words)
      this.dom.groupTabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const group = tab.getAttribute('data-group');
          if (group === this.activeGroup && this.phase === 'active') return;
          this.recordSessionIfNeeded();
          const defaultListId = group === 'school' ? 'school' : (group === 'global' ? 'global' : 'mistakes');
          this.selectList(defaultListId, false);
        });
      });

      // Sub-list filter pills (One Bee / Two Bee / Three Bee / Scripps / VCA)
      this.dom.subListBar.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-list-id]');
        if (!btn) return;
        const listId = btn.getAttribute('data-list-id');
        if (listId === this.activeListId && this.phase === 'active') return;
        this.recordSessionIfNeeded();
        this.selectList(listId, false);
      });

      // Session start & restart
      this.dom.startSessionBtn.addEventListener('click', () => this.startSession());
      this.dom.restartSessionBtn.addEventListener('click', () => {
        this.recordSessionIfNeeded();
        this.startSession();
      });
      this.dom.restartAfterBtn.addEventListener('click', () => this.startSession());
      this.dom.practiceMissedAfterBtn.addEventListener('click', () => {
        this.selectList('mistakes', false);
        this.startSession();
      });

      // Audio & hints
      this.dom.listenBtn.addEventListener('click', () => {
        if (this.currentWord) global.Spellify.Speech.speakWord(this.currentWord, false);
        if (this.phase === 'active') this.dom.spellingInput.focus();
      });
      this.dom.slowBtn.addEventListener('click', () => {
        if (this.currentWord) global.Spellify.Speech.speakWord(this.currentWord, true);
        if (this.phase === 'active') this.dom.spellingInput.focus();
      });
      this.dom.defBtn.addEventListener('click', () => this.showWordClue('definition'));
      this.dom.hintBtn.addEventListener('click', () => this.showWordClue('hint'));
      this.dom.closeHintBtn.addEventListener('click', () => this.dom.hintCard.classList.add('d-none'));
      this.dom.skipBtn.addEventListener('click', () => this.skipCurrentWord());

      // Form verify & next word
      this.dom.spellingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (this.phase === 'active') {
          this.verifyCurrentWord();
        } else if (this.phase === 'verified') {
          this.advanceToNextWord();
        }
      });

      this.dom.nextWordBtn.addEventListener('click', () => this.advanceToNextWord());

      // Global keyboard shortcuts during quiz
      document.addEventListener('keydown', (e) => {
        if (document.querySelector('.modal.show')) return;

        if (this.phase === 'verified' && e.key === 'Enter' && !e.altKey && !e.ctrlKey && !e.metaKey) {
          const target = e.target;
          const isOtherControl = target && target.closest('button, a, select, input, textarea') &&
            target !== this.dom.nextWordBtn && target !== this.dom.spellingInput;
          if (!isOtherControl) {
            e.preventDefault();
            this.advanceToNextWord();
          }
          return;
        }

        if ((this.phase === 'active' || this.phase === 'verified') && e.altKey) {
          const k = e.key.toLowerCase();
          if (k === 'r') {
            e.preventDefault();
            if (this.currentWord) global.Spellify.Speech.speakWord(this.currentWord, false);
          } else if (k === 's') {
            e.preventDefault();
            if (this.currentWord) global.Spellify.Speech.speakWord(this.currentWord, true);
          } else if (k === 'd') {
            e.preventDefault();
            this.showWordClue('definition');
          } else if (k === 'h') {
            e.preventDefault();
            this.showWordClue('hint');
          }
        }
      });

      // Scores & Mistakes modal actions
      this.dom.mistakeSearchInput.addEventListener('input', () => this.renderMistakesTable());
      this.dom.closeMistakeDefBtn.addEventListener('click', () => {
        this.dom.mistakeDefPreview.classList.add('d-none');
      });
      this.dom.practiceMistakesModalBtn.addEventListener('click', () => {
        if (!this.getMistakeWords().length) return;
        this.scoresModal.hide();
        this.recordSessionIfNeeded();
        this.selectList('mistakes', false);
        this.startSession();
      });
      this.dom.exportMistakesBtn.addEventListener('click', () => this.exportMistakesCsv());
      this.dom.clearMistakesBtn.addEventListener('click', () => {
        if (!this.getMistakeWords().length) return;
        if (!confirm('Clear all saved mistakes? This cannot be undone.')) return;
        this.data.mistakes = {};
        this.saveData();
        this.updateAllCounts();
        this.renderMistakesTable();
        if (this.activeListId === 'mistakes') this.selectList('school', false);
        this.showToast('Mistakes list cleared.');
      });
      this.dom.clearHistoryBtn.addEventListener('click', () => {
        if (!confirm('Clear saved session history?')) return;
        this.data.sessionHistory = [];
        this.saveData();
        this.renderScoresModal();
        this.showToast('Session history cleared.');
      });

      // Delegated clicks inside Mistakes table
      this.dom.mistakesListWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const key = btn.getAttribute('data-word-key');
        const entry = this.data.mistakes[key];
        const displayWord = entry ? entry.word : key;
        if (!displayWord) return;

        if (action === 'speak') {
          global.Spellify.Speech.speakWord(displayWord, false);
        } else if (action === 'define') {
          this.previewMistakeDefinition(displayWord);
        } else if (action === 'remove') {
          delete this.data.mistakes[key];
          this.saveData();
          this.updateAllCounts();
          this.renderMistakesTable();
          if (this.activeListId === 'mistakes' && !this.getMistakeWords().length) {
            this.selectList('school', false);
          }
          this.showToast('Marked "' + displayWord + '" as mastered.');
        }
      });

      // Settings modal controls
      this.dom.voiceSelect.addEventListener('change', () => {
        this.settings.voiceURI = this.dom.voiceSelect.value;
        global.Spellify.Speech.setVoice(this.settings.voiceURI);
        this.saveSettings();
      });
      this.dom.testVoiceBtn.addEventListener('click', () => {
        global.Spellify.Speech.speakWord('chrysanthemum', false);
      });
      this.dom.rateSlider.addEventListener('input', () => {
        const val = parseFloat(this.dom.rateSlider.value);
        this.settings.rate = val;
        this.dom.rateValue.textContent = val.toFixed(2) + 'x';
        global.Spellify.Speech.setRate(val);
        this.saveSettings();
      });
      this.dom.spokenFeedbackToggle.addEventListener('change', () => {
        this.settings.spokenFeedback = this.dom.spokenFeedbackToggle.checked;
        this.saveSettings();
      });
      this.dom.soundEffectsToggle.addEventListener('change', () => {
        this.settings.soundEffects = this.dom.soundEffectsToggle.checked;
        global.Spellify.Speech.setSoundEffects(this.settings.soundEffects);
        this.saveSettings();
      });
      this.dom.celebrationsToggle.addEventListener('change', () => {
        this.settings.celebrationsEnabled = this.dom.celebrationsToggle.checked;
        if (global.Spellify.Celebrations) {
          global.Spellify.Celebrations.setEnabled(this.settings.celebrationsEnabled);
        }
        this.saveSettings();
      });

      // Gemini API controls
      this.dom.toggleGeminiKeyVisBtn.addEventListener('click', () => {
        const isPass = this.dom.geminiKeyInput.type === 'password';
        this.dom.geminiKeyInput.type = isPass ? 'text' : 'password';
        this.dom.toggleGeminiKeyVisBtn.innerHTML = isPass
          ? '<i class="bi bi-eye-slash"></i>'
          : '<i class="bi bi-eye"></i>';
      });
      this.dom.geminiModelSelect.addEventListener('change', () => {
        this.settings.geminiModel = this.dom.geminiModelSelect.value;
        this.saveSettings();
      });
      this.dom.geminiKeyInput.addEventListener('change', () => {
        this.settings.geminiApiKey = this.dom.geminiKeyInput.value.trim();
        this.saveSettings();
        this.syncProviderIndicators();
      });
      this.dom.testGeminiBtn.addEventListener('click', () => this.handleTestGeminiKey());
      this.dom.clearGeminiKeyBtn.addEventListener('click', () => {
        this.settings.geminiApiKey = '';
        this.dom.geminiKeyInput.value = '';
        this.dom.geminiTestStatus.classList.add('d-none');
        this.saveSettings();
        this.syncProviderIndicators();
        this.showToast('Gemini API key removed. Using Free Dictionary mode.');
      });

      // Local data controls
      this.dom.clearCacheBtn.addEventListener('click', () => {
        global.Spellify.Dictionary.clearCache();
        this.showToast('Cached definitions cleared.');
      });
      this.dom.resetAllDataBtn.addEventListener('click', () => {
        if (!confirm('Reset all scores, mastered words, session history, and mistakes?')) return;
        this.data = JSON.parse(JSON.stringify(DEFAULT_DATA));
        this.saveData();
        this.updateAllCounts();
        this.selectList('school', false);
        this.showToast('All progress and scores have been reset.');
      });

      window.addEventListener('beforeunload', () => this.recordSessionIfNeeded());
    },

    // =========================================================================
    // Theme & Settings
    // =========================================================================

    applyTheme(theme) {
      const t = theme === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-bs-theme', t);
      this.dom.themeIcon.className = t === 'dark' ? 'bi bi-sun-fill text-warning' : 'bi bi-moon-stars-fill';
    },

    populateVoices(voices, selectedURI) {
      const sel = this.dom.voiceSelect;
      sel.innerHTML = '';
      if (!voices.length) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Default Browser Voice';
        sel.appendChild(opt);
        return;
      }
      voices.forEach(v => {
        const opt = document.createElement('option');
        opt.value = v.voiceURI;
        opt.textContent = v.name + (v.lang ? ' (' + v.lang + ')' : '');
        if (v.voiceURI === selectedURI) opt.selected = true;
        sel.appendChild(opt);
      });
    },

    syncSettingsUI() {
      this.dom.rateSlider.value = String(this.settings.rate);
      this.dom.rateValue.textContent = Number(this.settings.rate).toFixed(2) + 'x';
      this.dom.spokenFeedbackToggle.checked = Boolean(this.settings.spokenFeedback);
      this.dom.soundEffectsToggle.checked = Boolean(this.settings.soundEffects);
      this.dom.celebrationsToggle.checked = this.settings.celebrationsEnabled !== false;
      this.dom.geminiKeyInput.value = this.settings.geminiApiKey || '';
      this.dom.geminiModelSelect.value = this.settings.geminiModel || 'gemini-2.5-flash';
      this.syncProviderIndicators();
    },

    syncProviderIndicators() {
      const hasGemini = Boolean((this.settings.geminiApiKey || '').trim());
      this.dom.geminiActiveDot.classList.toggle('d-none', !hasGemini);
      this.dom.geminiStatusBadge.textContent = hasGemini ? 'Gemini AI Active' : 'Free Dictionary Mode';
      this.dom.geminiStatusBadge.className = hasGemini
        ? 'badge rounded-pill text-bg-success'
        : 'badge rounded-pill text-bg-secondary';

      this.dom.hintBtnLabel.textContent = hasGemini ? 'Gemini AI Hint' : 'Sentence & Origin';

      if (hasGemini) {
        this.dom.providerStatusLine.innerHTML =
          '<i class="bi bi-stars text-primary me-1"></i> <strong>Gemini AI active</strong> — kid-friendly definitions, blanked sentences &amp; spelling tips enabled.';
      } else {
        this.dom.providerStatusLine.innerHTML =
          '<i class="bi bi-book me-1"></i> Definitions powered by Free Dictionary API · ' +
          '<a href="#" id="quickConfigureGeminiLink" class="text-decoration-none fw-semibold">Enable Gemini AI Hints</a>';
      }
    },

    async handleTestGeminiKey() {
      const key = this.dom.geminiKeyInput.value.trim();
      const model = this.dom.geminiModelSelect.value;
      const statusEl = this.dom.geminiTestStatus;
      statusEl.className = 'small mt-2 text-muted';
      statusEl.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Testing connection to Gemini API...';
      statusEl.classList.remove('d-none');
      this.dom.testGeminiBtn.disabled = true;

      const res = await global.Spellify.Dictionary.testGeminiKey(key, model);
      this.dom.testGeminiBtn.disabled = false;

      if (res.ok) {
        this.settings.geminiApiKey = key;
        this.settings.geminiModel = model;
        this.saveSettings();
        this.syncProviderIndicators();
        statusEl.className = 'small mt-2 text-success fw-semibold';
        statusEl.innerHTML = '<i class="bi bi-check-circle-fill me-1"></i> ' + escapeHtml(res.message);
      } else {
        statusEl.className = 'small mt-2 text-danger';
        statusEl.innerHTML = '<i class="bi bi-exclamation-triangle-fill me-1"></i> ' + escapeHtml(res.message);
      }
    },

    saveSettings() {
      saveJSON(STORAGE_SETTINGS_KEY, this.settings);
    },

    saveData() {
      saveJSON(STORAGE_DATA_KEY, this.data);
    },

    // =========================================================================
    // Word Lists & Counts
    // =========================================================================

    getMistakeWords() {
      return Object.values(this.data.mistakes).map(item => item.word);
    },

    getListMeta(listId) {
      if (listId === 'mistakes') {
        const words = this.getMistakeWords();
        return {
          id: 'mistakes',
          group: 'mistakes',
          name: 'Missed Words Practice',
          shortName: 'Missed Words',
          description: 'Targeted drill of words you previously missed. Spell a word correctly here to mark it mastered!',
          words: words
        };
      }
      return global.Spellify.WordLists[listId] || global.Spellify.WordLists.school;
    },

    updateAllCounts() {
      const lists = global.Spellify.WordLists;
      const mistakeCount = this.getMistakeWords().length;

      this.dom.countSchool.textContent = lists.school.words.length;
      this.dom.countGlobal.textContent = lists.global.words.length;
      this.dom.countMistakesTab.textContent = mistakeCount;
      this.dom.mistakesListTab.disabled = mistakeCount === 0;

      this.dom.statMistakes.textContent = mistakeCount;
      this.dom.modalMistakesCount.textContent = mistakeCount;
      this.dom.mistakesNavBadge.textContent = mistakeCount;
      this.dom.mistakesNavBadge.classList.toggle('d-none', mistakeCount === 0);
    },

    renderSubListBar(group, activeListId) {
      const options = SUBLIST_OPTIONS[group];
      if (!options) {
        this.dom.subListBar.innerHTML = '';
        this.dom.subListBar.classList.add('d-none');
        return;
      }

      const lists = global.Spellify.WordLists;
      let html = '';
      options.forEach(opt => {
        const count = lists[opt.id] ? lists[opt.id].words.length : 0;
        const isActive = opt.id === activeListId;
        html += '<button type="button" class="sp-sublist-pill' + (isActive ? ' active' : '') + '" data-list-id="' + opt.id + '">' +
          '<span>' + escapeHtml(opt.label) + '</span>' +
          '<span class="opacity-75">(' + count + ')</span>' +
        '</button>';
      });

      this.dom.subListBar.innerHTML = html;
      this.dom.subListBar.classList.remove('d-none');
    },

    selectList(listId, silent) {
      const meta = this.getListMeta(listId);
      if (listId === 'mistakes' && !meta.words.length) {
        listId = 'school';
      }
      const activeMeta = this.getListMeta(listId);
      this.activeListId = activeMeta.id;
      this.activeGroup = activeMeta.group || 'school';

      // Update primary group tab active state
      this.dom.groupTabs.forEach(tab => {
        const isActive = tab.getAttribute('data-group') === this.activeGroup;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      // Render sub-list filter pills
      this.renderSubListBar(this.activeGroup, this.activeListId);

      // Reset to idle view for selected list
      global.Spellify.Speech.stop();
      if (global.Spellify.Celebrations) global.Spellify.Celebrations.clear();
      this.phase = 'idle';
      this.queue = [];
      this.currentWord = null;
      this.currentDefData = null;
      this.totalInSession = activeMeta.words.length;
      this.masteredInSession = 0;
      this.sessionCorrect = 0;
      this.sessionAttempted = 0;
      this.sessionStreak = 0;
      this.sessionBestStreak = 0;
      this.sessionMistakeWords = new Set();
      this.sessionRecorded = false;

      this.dom.idleListTitle.textContent = activeMeta.name + ' (' + activeMeta.words.length + ' words)';
      this.dom.idleListDesc.textContent = activeMeta.description;
      this.dom.statListName.textContent = activeMeta.shortName;

      this.showStageView('idle');
      this.updateLiveStats();

      if (!silent) {
        this.showToast('Selected: ' + activeMeta.name);
      }
    },

    // =========================================================================
    // Practice Session Flow
    // =========================================================================

    showStageView(view) {
      this.dom.idleView.classList.toggle('d-none', view !== 'idle');
      this.dom.quizView.classList.toggle('d-none', view !== 'quiz');
      this.dom.finishedView.classList.toggle('d-none', view !== 'finished');
    },

    startSession() {
      const meta = this.getListMeta(this.activeListId);
      if (!meta.words.length) {
        this.showToast('No words available in this list.');
        return;
      }

      this.queue = shuffle(meta.words);
      this.totalInSession = this.queue.length;
      this.masteredInSession = 0;
      this.sessionCorrect = 0;
      this.sessionAttempted = 0;
      this.sessionStreak = 0;
      this.sessionBestStreak = 0;
      this.sessionMistakeWords = new Set();
      this.sessionRecorded = false;

      this.showStageView('quiz');
      this.loadNextWord();
    },

    loadNextWord() {
      if (!this.queue.length) {
        this.finishSession();
        return;
      }

      this.phase = 'active';
      this.currentWord = this.queue[0];
      this.currentDefData = null;

      // Reset UI
      this.dom.spellingInput.value = '';
      this.dom.spellingInput.disabled = false;
      this.dom.spellingInput.classList.remove('is-correct', 'is-wrong');
      this.dom.verifyBtn.classList.remove('d-none');
      this.dom.verifyBtn.disabled = false;
      this.dom.nextWordBtn.classList.add('d-none');
      this.dom.skipBtn.disabled = this.queue.length <= 1;

      this.dom.gestureStage.classList.add('d-none');
      this.dom.gestureStage.innerHTML = '';
      this.dom.feedbackBanner.classList.add('d-none');
      this.dom.feedbackBanner.innerHTML = '';
      this.dom.hintCard.classList.add('d-none');
      this.dom.hintContent.innerHTML = '';

      this.updateLiveStats();
      global.Spellify.Speech.speakWord(this.currentWord, false);
      this.dom.spellingInput.focus();
    },

    skipCurrentWord() {
      if (this.phase !== 'active' || this.queue.length <= 1) return;
      const skipped = this.queue.shift();
      this.queue.push(skipped);
      this.loadNextWord();
    },

    renderGestureBanner(gesture, target, extraNote) {
      if (!this.settings.celebrationsEnabled) {
        this.dom.gestureStage.classList.add('d-none');
        return;
      }
      const tierClass = 'sp-gesture-pop--' + (gesture.tier || 'single');
      this.dom.gestureStage.className = 'sp-gesture-pop ' + tierClass;
      this.dom.gestureStage.innerHTML =
        '<div class="sp-gesture-emoji" aria-hidden="true">' + gesture.emoji + '</div>' +
        '<div class="flex-grow-1">' +
          '<span class="sp-gesture-badge">' + escapeHtml(gesture.badge) + '</span>' +
          '<div class="sp-gesture-title">' + escapeHtml(gesture.title) + '</div>' +
          '<div class="sp-gesture-sub">' + escapeHtml(gesture.sub) +
            ' · <span class="font-monospace fw-bold text-body">' + escapeHtml(target) + '</span>' +
          '</div>' +
          (extraNote || '') +
        '</div>';
    },

    verifyCurrentWord() {
      if (this.phase !== 'active' || !this.currentWord) return;

      const typed = this.dom.spellingInput.value.trim();
      if (!typed) {
        this.dom.spellingInput.focus();
        return;
      }

      const target = this.currentWord;
      const key = wordKey(target);
      const check = global.Spellify.checkSpelling(typed, target);

      this.phase = 'verified';
      this.sessionAttempted++;
      this.data.lifetime.attempted++;

      this.dom.spellingInput.disabled = true;
      this.dom.verifyBtn.classList.add('d-none');
      this.dom.skipBtn.disabled = true;
      this.dom.nextWordBtn.classList.remove('d-none');

      if (check.match) {
        this.sessionCorrect++;
        this.sessionStreak++;
        this.sessionBestStreak = Math.max(this.sessionBestStreak, this.sessionStreak);
        this.data.lifetime.correct++;
        this.data.lifetime.bestStreak = Math.max(this.data.lifetime.bestStreak, this.sessionStreak);

        if (!this.data.lifetime.masteredWords.includes(key)) {
          this.data.lifetime.masteredWords.push(key);
        }

        // Remove from current session queue
        this.queue.shift();
        this.masteredInSession++;

        // Build helpful extra notes (cleared mistake, accent note, or alternate spelling note)
        let extraNotes = '';
        if (check.accentNote) {
          extraNotes += '<div class="small text-primary mt-1"><i class="bi bi-info-circle me-1"></i>Tip: Official spelling with accent is <strong class="font-monospace">' + escapeHtml(target) + '</strong>.</div>';
        }
        if (check.alternateUsed) {
          extraNotes += '<div class="small text-primary mt-1"><i class="bi bi-info-circle me-1"></i>Accepted official alternate spelling (<span class="font-monospace">' + escapeHtml(check.alternateUsed) + '</span> / <span class="font-monospace">' + escapeHtml(target) + '</span>).</div>';
        }
        if (this.activeListId === 'mistakes' && this.data.mistakes[key]) {
          delete this.data.mistakes[key];
          extraNotes += '<div class="small text-success fw-semibold mt-1"><i class="bi bi-patch-check-fill me-1"></i>Mastered! Removed from your Missed Words list!</div>';
        }

        this.dom.spellingInput.classList.add('is-correct');

        // Trigger Kid-Friendly Celebrations & Gestures!
        const gesture = global.Spellify.Celebrations
          ? global.Spellify.Celebrations.celebrateCorrect(this.sessionStreak)
          : { tier: 'single', emoji: '👍', title: 'Awesome!', badge: 'CORRECT', sub: 'Great spelling!', spoken: 'Correct!', chime: 'correct' };

        global.Spellify.Speech.playChime(gesture.chime || 'correct');
        if (this.settings.spokenFeedback) {
          global.Spellify.Speech.speakFeedback(gesture.spoken);
        }

        if (this.settings.celebrationsEnabled) {
          this.renderGestureBanner(gesture, target, extraNotes);
          this.dom.feedbackBanner.classList.add('d-none');
        } else {
          this.dom.gestureStage.classList.add('d-none');
          this.dom.feedbackBanner.className = 'sp-feedback sp-feedback--correct';
          this.dom.feedbackBanner.innerHTML =
            '<div><i class="bi bi-check-circle-fill text-success me-2"></i><strong>' + escapeHtml(gesture.title) + '</strong> <span class="font-monospace fw-bold">' + escapeHtml(target) + '</span></div>' +
            extraNotes;
        }
      } else {
        // Incorrect spelling
        this.sessionStreak = 0;
        this.sessionMistakeWords.add(key);
        this.recordMistake(target, typed);

        // Keep word in queue, re-insert a few slots later for reinforcement
        this.queue.shift();
        const reinsertAt = Math.min(this.queue.length, Math.max(2, Math.floor(Math.random() * 4) + 2));
        this.queue.splice(reinsertAt, 0, target);

        this.dom.spellingInput.classList.add('is-wrong');
        this.dom.gestureStage.classList.add('d-none');
        global.Spellify.Speech.playChime('wrong');
        if (this.settings.spokenFeedback) {
          global.Spellify.Speech.speakFeedback('Almost there. Let us check the spelling.');
        }

        const alts = global.Spellify.AlternateSpellings[key] || [];
        const altNote = alts.length
          ? '<div class="small text-muted mt-2">Also accepted: <span class="font-monospace fw-semibold">' + escapeHtml(alts.join(', ')) + '</span></div>'
          : '';

        const diff = buildSpellingDiff(typed, target);
        this.dom.feedbackBanner.className = 'sp-feedback sp-feedback--wrong';
        this.dom.feedbackBanner.innerHTML =
          '<div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">' +
            '<div><span class="me-1">💡</span><strong>So close!</strong> Compare the letters below — you\'ve got the next one!</div>' +
            '<span class="small text-muted">Added to Mistakes &amp; re-queued</span>' +
          '</div>' +
          '<div class="sp-diff-row"><span class="sp-diff-label">You typed</span><div class="sp-diff-chars">' + diff.typedHtml + '</div></div>' +
          '<div class="sp-diff-row"><span class="sp-diff-label">Correct</span><div class="sp-diff-chars">' + diff.expectedHtml + '</div></div>' +
          altNote;
      }

      if (this.queue.length === 0) {
        this.dom.nextWordBtn.innerHTML = '<i class="bi bi-trophy-fill me-1"></i> Finish Session';
      } else {
        this.dom.nextWordBtn.innerHTML = 'Next Word <i class="bi bi-arrow-right ms-1"></i>';
      }

      if (!this.dom.hintCard.classList.contains('d-none') && this.currentDefData) {
        this.renderHintData(this.currentDefData, false);
      }

      this.saveData();
      this.updateAllCounts();
      this.updateLiveStats();
      this.dom.nextWordBtn.focus();
    },

    advanceToNextWord() {
      if (this.phase !== 'verified') return;
      if (this.queue.length === 0) {
        this.finishSession();
      } else {
        this.loadNextWord();
      }
    },

    finishSession() {
      this.phase = 'finished';
      this.currentWord = null;
      this.recordSessionIfNeeded();

      const accuracy = this.sessionAttempted
        ? Math.round((this.sessionCorrect / this.sessionAttempted) * 100)
        : 100;

      const meta = this.getListMeta(this.activeListId);
      this.dom.finishedSubtitle.textContent = 'Amazing job! You mastered all ' + this.totalInSession + ' words in ' + meta.name + '!';
      this.dom.finishedScore.textContent = this.sessionCorrect + ' / ' + this.sessionAttempted;
      this.dom.finishedAccuracy.textContent = accuracy + '%';
      this.dom.finishedBestStreak.textContent = this.sessionBestStreak;

      const hasMistakes = this.getMistakeWords().length > 0;
      this.dom.practiceMissedAfterBtn.classList.toggle('d-none', !hasMistakes);

      this.showStageView('finished');
      this.updateLiveStats();
      global.Spellify.Speech.playChime('finish');
      if (global.Spellify.Celebrations) {
        global.Spellify.Celebrations.celebrateFinish();
      }
    },

    recordMistake(word, attempt) {
      const key = wordKey(word);
      const existing = this.data.mistakes[key] || {
        word: word,
        count: 0,
        attempts: [],
        lastMissed: ''
      };
      existing.word = word;
      existing.count += 1;
      existing.lastMissed = new Date().toISOString();
      if (attempt && !existing.attempts.includes(attempt)) {
        existing.attempts.unshift(attempt);
        if (existing.attempts.length > 5) existing.attempts = existing.attempts.slice(0, 5);
      }
      this.data.mistakes[key] = existing;
    },

    recordSessionIfNeeded() {
      if (this.sessionRecorded || this.sessionAttempted === 0) return;
      this.sessionRecorded = true;
      const meta = this.getListMeta(this.activeListId);
      const accuracy = Math.round((this.sessionCorrect / this.sessionAttempted) * 100);
      this.data.sessionHistory.unshift({
        date: new Date().toISOString(),
        listName: meta.shortName,
        correct: this.sessionCorrect,
        attempted: this.sessionAttempted,
        accuracy: accuracy,
        mistakesCount: this.sessionMistakeWords.size,
        bestStreak: this.sessionBestStreak
      });
      if (this.data.sessionHistory.length > 50) {
        this.data.sessionHistory = this.data.sessionHistory.slice(0, 50);
      }
      this.saveData();
    },

    updateLiveStats() {
      this.dom.statScore.textContent = this.sessionCorrect + ' / ' + this.sessionAttempted;
      if (this.sessionAttempted > 0) {
        const pct = Math.round((this.sessionCorrect / this.sessionAttempted) * 100);
        this.dom.statAccuracy.textContent = pct + '% accuracy';
      } else {
        this.dom.statAccuracy.textContent = 'No attempts yet';
      }

      this.dom.statStreak.textContent = this.sessionStreak;
      this.dom.statBestStreak.textContent = Math.max(this.data.lifetime.bestStreak, this.sessionBestStreak);

      // Update live streak pill in quiz header
      if (this.sessionStreak >= 2 && (this.phase === 'active' || this.phase === 'verified')) {
        const icon = this.sessionStreak >= 10 ? '👑' : (this.sessionStreak >= 5 ? '🏆' : '🔥');
        this.dom.liveStreakPill.textContent = icon + ' ' + this.sessionStreak + ' in a Row!';
        this.dom.liveStreakPill.className = 'sp-streak-pill' + (this.sessionStreak >= 10 ? ' sp-streak-pill--legend' : '');
      } else {
        this.dom.liveStreakPill.classList.add('d-none');
      }

      const remaining = this.phase === 'idle' ? this.totalInSession : this.queue.length;
      this.dom.statRemaining.textContent = remaining;

      this.dom.wordProgressPill.textContent = 'Mastered ' + this.masteredInSession + ' of ' + this.totalInSession;
      const progressPct = this.totalInSession > 0
        ? Math.round((this.masteredInSession / this.totalInSession) * 100)
        : 0;
      this.dom.sessionProgressBar.style.width = progressPct + '%';
    },

    // =========================================================================
    // Definitions & Gemini AI Hints
    // =========================================================================

    async showWordClue(mode) {
      const targetWord = this.currentWord;
      if (!targetWord) return;

      this.dom.hintCard.classList.remove('d-none');

      if (this.currentDefData && wordKey(this.currentDefData.word) === wordKey(targetWord)) {
        this.renderHintData(this.currentDefData, this.phase === 'active');
        return;
      }

      const hasGemini = Boolean((this.settings.geminiApiKey || '').trim());
      this.dom.hintLoadingText.textContent = hasGemini
        ? 'Asking Gemini AI for a 5th-grade clue...'
        : 'Looking up definition...';
      this.dom.hintLoading.classList.remove('d-none');
      this.dom.hintContent.innerHTML = '';
      this.dom.hintPhonetic.classList.add('d-none');

      try {
        const data = await global.Spellify.Dictionary.lookup(targetWord, {
          geminiApiKey: this.settings.geminiApiKey,
          geminiModel: this.settings.geminiModel
        });

        if (this.currentWord !== targetWord) return;

        this.currentDefData = data;
        this.dom.hintLoading.classList.add('d-none');
        this.renderHintData(data, this.phase === 'active', mode);
      } catch (err) {
        if (this.currentWord !== targetWord) return;
        this.dom.hintLoading.classList.add('d-none');
        this.dom.hintProviderBadge.textContent = 'Unavailable';
        this.dom.hintProviderBadge.className = 'sp-provider-badge sp-provider-badge--free';
        this.dom.hintContent.innerHTML =
          '<div class="small text-muted"><i class="bi bi-info-circle me-1"></i>' +
          escapeHtml(err.message || 'Could not load definition.') + '</div>';
      }
    },

    renderHintData(data, shouldRedact) {
      const redact = text => shouldRedact
        ? global.Spellify.Dictionary.redactWord(text, data.word)
        : (text || '');

      const isGemini = data.provider === 'gemini';
      this.dom.hintProviderBadge.textContent = isGemini
        ? 'Gemini AI'
        : (data.provider === 'wiktionary' ? 'Wiktionary' : 'Free Dictionary');
      this.dom.hintProviderBadge.className = isGemini
        ? 'sp-provider-badge sp-provider-badge--gemini'
        : 'sp-provider-badge sp-provider-badge--free';

      if (data.phonetic) {
        this.dom.hintPhonetic.textContent = data.phonetic;
        this.dom.hintPhonetic.classList.remove('d-none');
      } else {
        this.dom.hintPhonetic.classList.add('d-none');
      }

      let html = '';

      if (data.fallbackNotice) {
        html += '<div class="small text-warning mb-2"><i class="bi bi-exclamation-circle me-1"></i>Gemini unavailable (' +
          escapeHtml(data.fallbackNotice) + ') — showing Free Dictionary instead.</div>';
      }

      (data.definitions || []).forEach(item => {
        html += '<div class="mb-2">';
        if (item.partOfSpeech) {
          html += '<span class="sp-pos-tag">' + escapeHtml(item.partOfSpeech) + '</span>';
        }
        html += '<span class="small">' + escapeHtml(redact(item.definition)) + '</span>';
        if (item.example) {
          html += '<div class="sp-example-quote">“' + escapeHtml(redact(item.example)) + '”</div>';
        }
        html += '</div>';
      });

      if (data.origin) {
        html += '<div class="small text-muted mt-2"><i class="bi bi-globe2 me-1"></i><strong>Origin:</strong> ' +
          escapeHtml(redact(data.origin)) + '</div>';
      }

      if (data.spellingTip) {
        html += '<div class="sp-tip-box"><i class="bi bi-lightbulb-fill text-warning me-1"></i><strong>Spelling Tip:</strong> ' +
          escapeHtml(redact(data.spellingTip)) + '</div>';
      }

      this.dom.hintContent.innerHTML = html || '<div class="small text-muted">No details available.</div>';
    },

    // =========================================================================
    // Scores, History & Mistakes Modal
    // =========================================================================

    openScoresModal(initialTab) {
      this.renderScoresModal();
      this.renderMistakesTable();
      this.dom.mistakeDefPreview.classList.add('d-none');

      const tabBtn = initialTab === 'mistakes' ? this.dom.tabMistakesBtn : this.dom.tabScoresBtn;
      bootstrap.Tab.getOrCreateInstance(tabBtn).show();
      this.scoresModal.show();
    },

    openSettingsModal() {
      this.syncSettingsUI();
      this.dom.geminiTestStatus.classList.add('d-none');
      this.settingsModal.show();
    },

    renderScoresModal() {
      const life = this.data.lifetime;
      const acc = life.attempted > 0 ? Math.round((life.correct / life.attempted) * 100) + '%' : '—';
      this.dom.kpiAccuracy.textContent = acc;
      this.dom.kpiCorrect.textContent = life.correct;
      this.dom.kpiMastered.textContent = life.masteredWords.length;
      this.dom.kpiBestStreak.textContent = life.bestStreak;

      // Per-set mastery progress (case-insensitive)
      const masteredSet = new Set(life.masteredWords.map(wordKey));
      const lists = global.Spellify.WordLists;

      const updateBar = (words, textEl, barEl) => {
        const done = words.filter(w => masteredSet.has(wordKey(w))).length;
        const pct = words.length ? Math.round((done / words.length) * 100) : 0;
        textEl.textContent = done + ' / ' + words.length + ' (' + pct + '%)';
        barEl.style.width = pct + '%';
      };

      updateBar(lists.school_one.words, this.dom.masterySchoolOneText, this.dom.masterySchoolOneBar);
      updateBar(lists.school_two.words, this.dom.masterySchoolTwoText, this.dom.masterySchoolTwoBar);
      updateBar(lists.school_three.words, this.dom.masterySchoolThreeText, this.dom.masterySchoolThreeBar);
      updateBar(lists.global.words, this.dom.masteryGlobalText, this.dom.masteryGlobalBar);

      // Session history table
      const history = this.data.sessionHistory;
      this.dom.clearHistoryBtn.classList.toggle('d-none', history.length === 0);

      if (!history.length) {
        this.dom.sessionHistoryWrap.innerHTML =
          '<div class="text-center text-muted py-4 border rounded-3 small">' +
          '<i class="bi bi-clock-history fs-4 d-block mb-2 opacity-50"></i>' +
          'Complete or practice a session to see your score history here.' +
          '</div>';
        return;
      }

      let rows = '';
      history.slice(0, 20).forEach(s => {
        const badgeClass = s.accuracy >= 85 ? 'text-bg-success' : (s.accuracy >= 60 ? 'text-bg-warning' : 'text-bg-danger');
        rows += '<tr>' +
          '<td class="small text-muted">' + escapeHtml(formatDate(s.date)) + '</td>' +
          '<td class="small fw-semibold">' + escapeHtml(s.listName) + '</td>' +
          '<td class="small font-monospace">' + s.correct + ' / ' + s.attempted + '</td>' +
          '<td><span class="badge rounded-pill ' + badgeClass + '">' + s.accuracy + '%</span></td>' +
          '<td class="small text-muted">' + s.mistakesCount + '</td>' +
        '</tr>';
      });

      this.dom.sessionHistoryWrap.innerHTML =
        '<div class="table-responsive border rounded-3">' +
        '<table class="table table-sm table-hover align-middle mb-0">' +
        '<thead class="table-light"><tr><th>Date</th><th>List</th><th>Score</th><th>Accuracy</th><th>Mistakes</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';
    },

    renderMistakesTable() {
      const filter = (this.dom.mistakeSearchInput.value || '').trim().toLowerCase();
      const entries = Object.entries(this.data.mistakes)
        .map(([k, v]) => Object.assign({ _key: k }, v))
        .sort((a, b) => (b.count - a.count) || (b.lastMissed || '').localeCompare(a.lastMissed || ''))
        .filter(item => !filter || wordKey(item.word).includes(filter));

      const totalMistakes = this.getMistakeWords().length;
      this.dom.practiceMistakesModalBtn.disabled = totalMistakes === 0;
      this.dom.exportMistakesBtn.disabled = totalMistakes === 0;
      this.dom.clearMistakesBtn.disabled = totalMistakes === 0;

      if (!totalMistakes) {
        this.dom.mistakesListWrap.innerHTML =
          '<div class="text-center text-muted py-5 border rounded-3">' +
          '<i class="bi bi-patch-check-fill text-success fs-1 d-block mb-2"></i>' +
          '<div class="fw-semibold">No mistakes logged!</div>' +
          '<div class="small">Any words you miss during practice will appear here for targeted review.</div>' +
          '</div>';
        return;
      }

      if (!entries.length) {
        this.dom.mistakesListWrap.innerHTML =
          '<div class="text-center text-muted py-4 border rounded-3 small">No mistakes match "' + escapeHtml(filter) + '".</div>';
        return;
      }

      let rows = '';
      entries.forEach(item => {
        const attemptsHtml = (item.attempts || []).map(a =>
          '<span class="sp-attempt-chip">' + escapeHtml(a) + '</span>'
        ).join('');

        rows += '<tr>' +
          '<td>' +
            '<div class="d-flex align-items-center gap-2">' +
              '<button type="button" class="btn btn-sm btn-outline-primary rounded-circle p-0" style="width:28px;height:28px;" data-action="speak" data-word-key="' + escapeHtml(item._key) + '" title="Pronounce">' +
                '<i class="bi bi-volume-up-fill"></i>' +
              '</button>' +
              '<span class="sp-mistake-word">' + escapeHtml(item.word) + '</span>' +
            '</div>' +
          '</td>' +
          '<td>' + (attemptsHtml || '<span class="small text-muted">—</span>') + '</td>' +
          '<td class="text-center"><span class="badge rounded-pill text-bg-danger">' + item.count + '×</span></td>' +
          '<td class="text-end text-nowrap">' +
            '<button type="button" class="btn btn-sm btn-outline-secondary me-1" data-action="define" data-word-key="' + escapeHtml(item._key) + '" title="View Definition">' +
              '<i class="bi bi-book"></i>' +
            '</button>' +
            '<button type="button" class="btn btn-sm btn-outline-success" data-action="remove" data-word-key="' + escapeHtml(item._key) + '" title="Mark Mastered">' +
              '<i class="bi bi-check-lg"></i>' +
            '</button>' +
          '</td>' +
        '</tr>';
      });

      this.dom.mistakesListWrap.innerHTML =
        '<div class="table-responsive border rounded-3">' +
        '<table class="table table-hover align-middle mb-0">' +
        '<thead class="table-light"><tr><th>Correct Spelling</th><th>Your Attempts</th><th class="text-center">Missed</th><th class="text-end">Actions</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';
    },

    async previewMistakeDefinition(word) {
      this.dom.mistakeDefPreview.classList.remove('d-none');
      this.dom.mistakeDefPreviewBody.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2"></span>Loading definition for <strong>' + escapeHtml(word) + '</strong>...';

      try {
        const res = await global.Spellify.Dictionary.lookup(word, {
          geminiApiKey: this.settings.geminiApiKey,
          geminiModel: this.settings.geminiModel
        });
        const first = (res.definitions && res.definitions[0]) || null;
        let html = '<div class="fw-bold font-monospace mb-1">' + escapeHtml(word) +
          (res.phonetic ? ' <span class="fw-normal text-muted">' + escapeHtml(res.phonetic) + '</span>' : '') + '</div>';
        if (first) {
          html += '<div><span class="sp-pos-tag">' + escapeHtml(first.partOfSpeech || 'word') + '</span>' +
            escapeHtml(first.definition) + '</div>';
          if (first.example) {
            html += '<div class="text-muted fst-italic mt-1">“' + escapeHtml(first.example) + '”</div>';
          }
        }
        this.dom.mistakeDefPreviewBody.innerHTML = html;
      } catch (err) {
        this.dom.mistakeDefPreviewBody.innerHTML =
          '<strong>' + escapeHtml(word) + ':</strong> ' + escapeHtml(err.message || 'Definition not found.');
      }
    },

    exportMistakesCsv() {
      const entries = Object.values(this.data.mistakes);
      if (!entries.length) return;
      const csvRows = [['Correct Spelling', 'Times Missed', 'Previous Attempts', 'Last Missed']];
      entries.forEach(item => {
        csvRows.push([
          item.word,
          String(item.count),
          (item.attempts || []).join('; '),
          item.lastMissed || ''
        ]);
      });
      const csv = csvRows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'spellify-mistakes.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this.showToast('Exported mistakes to CSV.');
    },

    showToast(message) {
      const toastEl = document.createElement('div');
      toastEl.className = 'toast align-items-center text-bg-dark border-0 mb-2';
      toastEl.setAttribute('role', 'status');
      toastEl.innerHTML =
        '<div class="d-flex">' +
          '<div class="toast-body small">' + escapeHtml(message) + '</div>' +
          '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>' +
        '</div>';
      this.dom.toastContainer.appendChild(toastEl);
      const bsToast = new bootstrap.Toast(toastEl, { delay: 2400 });
      toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
      bsToast.show();
    }
  };

  document.addEventListener('DOMContentLoaded', () => App.init());
})(window);
