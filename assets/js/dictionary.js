/**
 * Spellify Dictionary & Gemini AI Service
 * - Default (zero config): Free Dictionary API (dictionaryapi.dev) + Wiktionary fallback
 * - Optional AI mode: Google Gemini API (user-supplied API key stored locally in browser)
 *   for 5th-grade friendly definitions, blanked example sentences, word origins, and spelling tips.
 */
(function (global) {
  'use strict';

  const CACHE_KEY = 'spellify_dict_cache_v2';
  const MAX_CACHE_ITEMS = 300;
  const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveCache(cache) {
    try {
      const keys = Object.keys(cache);
      if (keys.length > MAX_CACHE_ITEMS) {
        keys.slice(0, keys.length - MAX_CACHE_ITEMS).forEach(k => delete cache[k]);
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Replaces occurrences of the target word (and simple inflections) with a blank
   * so definitions/sentences don't give away the spelling before verification.
   */
  function redactWord(text, word) {
    if (!text || !word) return text || '';
    const clean = word.trim();
    if (clean.length < 3) return text;
    const stem = clean.length > 5 && /e$/i.test(clean) ? clean.slice(0, -1) : clean;
    const patterns = [escapeRegex(clean)];
    if (stem !== clean) patterns.push(escapeRegex(stem) + '(?:e|ed|es|ing|er|ers|s)?');
    else patterns.push(escapeRegex(clean) + '(?:s|es|ed|ing|er|ly)?');
    const regex = new RegExp('\\b(?:' + patterns.join('|') + ')\\b', 'gi');
    return text.replace(regex, '_____');
  }

  function stripHtml(html) {
    if (!html) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  async function fetchFromGemini(word, apiKey, model) {
    const modelName = (model || DEFAULT_GEMINI_MODEL).trim();
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      encodeURIComponent(modelName) + ':generateContent';

    const prompt = [
      'You are an encouraging 5th-grade Scripps Spelling Bee pronouncer.',
      'For the English word "' + word + '", return a JSON object with these exact keys:',
      '- "partOfSpeech": string (e.g., "noun", "verb", "adjective")',
      '- "definition": string (clear, student-friendly definition for a 5th grader; NEVER include the target word itself)',
      '- "exampleSentence": string (one natural sentence using the word, with the word replaced by "_____")',
      '- "origin": string (brief language of origin, e.g., "From Latin via Old French")',
      '- "spellingTip": string (one short, helpful phonics or syllable/root clue WITHOUT revealing the spelling or exact letters)',
      '- "phonetic": string (simple syllable pronunciation guide, e.g., "kris-AN-thuh-mum")'
    ].join('\n');

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      let errMsg = 'Gemini API returned HTTP ' + response.status;
      try {
        const errBody = await response.json();
        if (errBody && errBody.error && errBody.error.message) {
          errMsg = errBody.error.message;
        }
      } catch (_) {}
      throw new Error(errMsg);
    }

    const data = await response.json();
    const rawText = data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;

    if (!rawText) throw new Error('Empty response from Gemini API');

    const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      provider: 'gemini',
      word: word,
      phonetic: parsed.phonetic || '',
      origin: parsed.origin || '',
      spellingTip: parsed.spellingTip || '',
      definitions: [
        {
          partOfSpeech: parsed.partOfSpeech || 'word',
          definition: parsed.definition || 'No definition available.',
          example: parsed.exampleSentence || ''
        }
      ]
    };
  }

  async function fetchFromFreeDictionary(word) {
    const url = 'https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Free Dictionary API: ' + response.status);
    }
    const entries = await response.json();
    if (!Array.isArray(entries) || !entries.length) {
      throw new Error('No entries found');
    }

    const entry = entries[0];
    const phonetic = entry.phonetic ||
      (Array.isArray(entry.phonetics) && entry.phonetics.find(p => p.text) ? entry.phonetics.find(p => p.text).text : '');

    const definitions = [];
    (entry.meanings || []).forEach(meaning => {
      const pos = meaning.partOfSpeech || '';
      (meaning.definitions || []).slice(0, 2).forEach(defObj => {
        if (defObj.definition && definitions.length < 4) {
          definitions.push({
            partOfSpeech: pos,
            definition: defObj.definition,
            example: defObj.example || ''
          });
        }
      });
    });

    if (!definitions.length) throw new Error('No definitions parsed');

    return {
      provider: 'free-dictionary',
      word: word,
      phonetic: phonetic || '',
      origin: entry.origin || '',
      spellingTip: '',
      definitions: definitions
    };
  }

  async function fetchFromWiktionary(word) {
    const url = 'https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(word);
    const response = await fetch(url, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) {
      throw new Error('Wiktionary API: ' + response.status);
    }
    const data = await response.json();
    const enSections = data && data.en;
    if (!Array.isArray(enSections) || !enSections.length) {
      throw new Error('No English Wiktionary entry');
    }

    const definitions = [];
    enSections.forEach(sec => {
      const pos = (sec.partOfSpeech || '').toLowerCase();
      (sec.definitions || []).slice(0, 2).forEach(defObj => {
        const cleanDef = stripHtml(defObj.definition);
        if (cleanDef && definitions.length < 4) {
          const example = Array.isArray(defObj.examples) && defObj.examples[0]
            ? stripHtml(defObj.examples[0])
            : '';
          definitions.push({
            partOfSpeech: pos,
            definition: cleanDef,
            example: example
          });
        }
      });
    });

    if (!definitions.length) throw new Error('No Wiktionary definitions parsed');

    return {
      provider: 'wiktionary',
      word: word,
      phonetic: '',
      origin: '',
      spellingTip: '',
      definitions: definitions
    };
  }

  const DictionaryService = {
    DEFAULT_GEMINI_MODEL: DEFAULT_GEMINI_MODEL,
    redactWord: redactWord,

    async lookup(word, options) {
      const opts = options || {};
      const normalized = (word || '').trim().toLowerCase();
      if (!normalized) throw new Error('No word provided');

      const apiKey = (opts.geminiApiKey || '').trim();
      const model = (opts.geminiModel || DEFAULT_GEMINI_MODEL).trim();
      const useGemini = Boolean(apiKey);
      const cacheKey = (useGemini ? 'gemini:' : 'free:') + normalized;

      const cache = loadCache();
      if (!opts.bypassCache && cache[cacheKey]) {
        return cache[cacheKey];
      }

      let geminiError = null;
      if (useGemini) {
        try {
          const geminiResult = await fetchFromGemini(normalized, apiKey, model);
          cache[cacheKey] = geminiResult;
          saveCache(cache);
          return geminiResult;
        } catch (err) {
          geminiError = err.message || 'Gemini lookup failed';
          // Fall through gracefully to free dictionary
        }
      }

      // Check free cache if Gemini failed
      const freeCacheKey = 'free:' + normalized;
      if (!opts.bypassCache && cache[freeCacheKey]) {
        return Object.assign({}, cache[freeCacheKey], geminiError ? { fallbackNotice: geminiError } : {});
      }

      let result = null;
      try {
        result = await fetchFromFreeDictionary(normalized);
      } catch (_) {
        try {
          result = await fetchFromWiktionary(normalized);
        } catch (__) {
          throw new Error(
            geminiError
              ? 'Definition unavailable (Gemini error: ' + geminiError + ').'
              : 'Definition not found in dictionary.'
          );
        }
      }

      cache[freeCacheKey] = result;
      saveCache(cache);
      if (geminiError) {
        return Object.assign({}, result, { fallbackNotice: geminiError });
      }
      return result;
    },

    async testGeminiKey(apiKey, model) {
      const trimmed = (apiKey || '').trim();
      if (!trimmed) {
        return { ok: false, message: 'Please enter a Gemini API key first.' };
      }
      try {
        const res = await fetchFromGemini('grateful', trimmed, model || DEFAULT_GEMINI_MODEL);
        return {
          ok: true,
          message: 'Connected! Sample definition loaded using ' + (model || DEFAULT_GEMINI_MODEL) + '.',
          sample: res
        };
      } catch (err) {
        return {
          ok: false,
          message: err.message || 'Could not verify Gemini API key.'
        };
      }
    },

    clearCache() {
      try {
        localStorage.removeItem(CACHE_KEY);
      } catch (_) {}
    }
  };

  global.Spellify = global.Spellify || {};
  global.Spellify.Dictionary = DictionaryService;
})(window);
