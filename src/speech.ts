import { GAME_STATE } from './config';
import type { GameState, SpellKey } from './config';
import { LANG } from './i18n';
import type { Language } from './i18n';

type SpeechStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'running'
  | 'denied'
  | 'unsupported';

interface SpeechControllerOptions {
  getLanguage: () => Language;
  getGameState: () => GameState;
  onPause: () => void;
  onResume: () => void;
  onSpell: (spell: SpellKey) => void;
}

const normalizeSpeech = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export class SpeechController {
  private recognition: any = null;
  private running = false;
  private status: SpeechStatus = 'idle';
  private readonly cooldowns: Partial<Record<SpellKey | '_pause', number>> = {};

  constructor(private readonly options: SpeechControllerOptions) {}

  private updateUI() {
    const dot = document.getElementById('micDot');
    const badge = document.getElementById('micStatusBadge');
    if (!dot || !badge) return;

    dot.className = 'mic-dot';
    dot.style.background = '';
    badge.style.display = 'none';

    if (this.status === 'running' || this.status === 'requesting') {
      dot.classList.add('listening');
    } else if (this.status === 'denied') {
      dot.style.background = '#ff6b76';
      badge.textContent = '🎤 Mic blocked — check browser permissions';
      badge.style.display = 'block';
    } else if (this.status === 'unsupported') {
      dot.style.background = '#f2bd66';
      badge.textContent = '⚠️ Voice not supported — use Chrome or Edge';
      badge.style.display = 'block';
    }
  }

  private async requestPermission() {
    this.status = 'requesting';
    this.updateUI();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      this.status = 'granted';
      this.updateUI();
      return true;
    } catch (error) {
      console.warn('Mic denied:', error);
      this.status = 'denied';
      this.updateUI();
      return false;
    }
  }

  private initialize() {
    const Recognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      this.status = 'unsupported';
      this.updateUI();
      return false;
    }

    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {}
    }

    this.recognition = new Recognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = this.recognitionLanguage;
    this.recognition.maxAlternatives = 3;
    this.recognition.onstart = () => {
      this.status = 'running';
      this.updateUI();
    };
    this.recognition.onresult = (event: any) => this.handleResult(event);
    this.recognition.onend = () => {
      if (this.running) {
        setTimeout(() => {
          try {
            this.recognition.start();
          } catch {}
        }, 300);
      } else {
        this.status = 'granted';
        this.updateUI();
      }
    };
    this.recognition.onerror = (event: any) => {
      console.warn('Speech:', event.error);
      if (
        ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(
          event.error,
        )
      ) {
        this.status = 'denied';
        this.running = false;
        this.updateUI();
      }
    };
    return true;
  }

  private get recognitionLanguage() {
    return this.options.getLanguage() === 'fr' ? 'fr-FR' : 'en-US';
  }

  private handleResult(event: any) {
    const micDot = document.getElementById('micDot');
    micDot?.classList.add('active');

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      for (let alternative = 0; alternative < result.length; alternative++) {
        const transcript = normalizeSpeech(
          result[alternative].transcript.trim(),
        );
        if (this.handlePauseCommand(transcript, result.isFinal)) break;
        if (this.options.getGameState() !== GAME_STATE.PLAYING) continue;
        this.handleSpellCommand(transcript);
      }
    }

    setTimeout(() => micDot?.classList.remove('active'), 500);
  }

  private handlePauseCommand(transcript: string, isFinal: boolean) {
    if (!isFinal) return false;

    const triggers =
      this.options.getLanguage() === 'fr'
        ? ['pause', 'stop', 'reprendre']
        : ['pause', 'stop', 'resume'];
    const now = Date.now();
    if (now - (this.cooldowns._pause ?? 0) <= 2000) return false;

    const state = this.options.getGameState();
    if (
      (transcript.includes(triggers[0]) ||
        transcript.includes(triggers[1])) &&
      state === GAME_STATE.PLAYING
    ) {
      this.cooldowns._pause = now;
      this.options.onPause();
      return true;
    }
    if (
      (transcript.includes(triggers[2]) ||
        transcript.includes('pause') ||
        transcript.includes('stop')) &&
      state === GAME_STATE.PAUSED
    ) {
      this.cooldowns._pause = now;
      this.options.onResume();
      return true;
    }
    return false;
  }

  private handleSpellCommand(transcript: string) {
    const language = this.options.getLanguage();
    const spells = Object.entries(LANG[language].spells)
      .flatMap(([spell, words]) =>
        words.map((word) => ({
          spell: spell as SpellKey,
          word: normalizeSpeech(word),
        })),
      )
      .sort((a, b) => b.word.length - a.word.length);

    for (const { spell, word } of spells) {
      if (!transcript.includes(word)) continue;
      const now = Date.now();
      if (now - (this.cooldowns[spell] ?? 0) < 1500) continue;
      this.cooldowns[spell] = now;
      this.options.onSpell(spell);
      break;
    }
  }

  async start() {
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) {
      this.status = 'unsupported';
      this.updateUI();
      return;
    }
    if (!(await this.requestPermission())) return;
    if (!this.recognition && !this.initialize()) return;

    this.recognition.lang = this.recognitionLanguage;
    this.running = true;
    try {
      this.recognition.start();
    } catch (error) {
      if ((error as DOMException).name !== 'InvalidStateError') {
        this.status = 'denied';
        this.updateUI();
      }
    }
  }

  stop() {
    this.running = false;
    if (!this.recognition) return;
    try {
      this.recognition.stop();
    } catch {}
    this.status = 'idle';
    this.updateUI();
  }
}
