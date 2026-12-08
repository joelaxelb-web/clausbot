import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Copy,
  Check,
  X,
  Languages,
  Sparkles,
  AlertCircle,
  FileText,
  CornerDownLeft,
} from 'lucide-react';
import { useSpeechRecognition, SpeechLanguage } from '../utils/useSpeechRecognition';

interface VoiceDictationAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyTranscript: (text: string) => void;
  targetContextTitle?: string;
  placeholderPrompt?: string;
}

export const VoiceDictationAssistant: React.FC<VoiceDictationAssistantProps> = ({
  isOpen,
  onClose,
  onApplyTranscript,
  targetContextTitle = 'Draf Naskah Hukum',
  placeholderPrompt = 'Diktekan klausul, ketentuan wanprestasi, atau perintah penyusunan...',
}) => {
  const [selectedLang, setSelectedLang] = useState<SpeechLanguage>('id-ID');
  const [copied, setCopied] = useState<boolean>(false);
  const [localText, setLocalText] = useState<string>('');

  const {
    isListening,
    transcript,
    interimTranscript,
    isSupported,
    error,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
  } = useSpeechRecognition({
    language: selectedLang,
    continuous: true,
    interimResults: true,
    onResult: (newTranscript) => {
      setLocalText(newTranscript);
    },
  });

  useEffect(() => {
    if (transcript) {
      setLocalText(transcript);
    }
  }, [transcript]);

  // Auto-start listening when modal opens
  useEffect(() => {
    if (isOpen && isSupported) {
      startListening(selectedLang);
    } else {
      stopListening();
    }
    return () => {
      stopListening();
    };
  }, [isOpen, selectedLang]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    const textToCopy = (localText + (interimTranscript ? ' ' + interimTranscript : '')).trim();
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleApply = () => {
    const finalResult = (localText + (interimTranscript ? ' ' + interimTranscript : '')).trim();
    if (finalResult) {
      onApplyTranscript(finalResult);
      onClose();
    }
  };

  const displayText = (localText + (interimTranscript ? ' ' + interimTranscript : '')).trim();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-dictation-title"
      data-testid="voice-dictation-assistant-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-stone-300 dark:border-slate-700 overflow-hidden flex flex-col transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-stone-50 dark:bg-slate-800/80 border-b border-stone-200 dark:border-slate-700">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                isListening
                  ? 'bg-red-600 text-white shadow-md animate-pulse ring-4 ring-red-400/30'
                  : 'bg-blue-900 dark:bg-blue-800 text-white'
              }`}
            >
              {isListening ? (
                <Mic className="w-5 h-5 text-white" />
              ) : (
                <MicOff className="w-5 h-5 text-stone-300" />
              )}
            </div>
            <div>
              <h3 id="voice-dictation-title" className="text-sm font-bold flex items-center gap-2">
                <span>Dikte Suara Web Speech</span>
                {isListening && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-800 animate-pulse">
                    ● MENDENGARKAN
                  </span>
                )}
              </h3>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Target: <strong className="text-stone-800 dark:text-slate-200">{targetContextTitle}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center bg-stone-200 dark:bg-slate-700 p-0.5 rounded-md text-xs">
              <button
                type="button"
                onClick={() => {
                  setSelectedLang('id-ID');
                  if (isListening) startListening('id-ID');
                }}
                className={`px-2 py-1 rounded font-semibold transition-all cursor-pointer ${
                  selectedLang === 'id-ID'
                    ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-300 shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900'
                }`}
              >
                🇮🇩 ID
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedLang('en-US');
                  if (isListening) startListening('en-US');
                }}
                className={`px-2 py-1 rounded font-semibold transition-all cursor-pointer ${
                  selectedLang === 'en-US'
                    ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-300 shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900'
                }`}
              >
                🇬🇧 EN
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 rounded-lg cursor-pointer transition-colors"
              title="Tutup Modal Dikte"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 space-y-4">
          {/* Sound Wave Animation Visualizer */}
          <div className="flex items-center justify-center gap-1.5 py-3 bg-stone-100 dark:bg-slate-800/50 rounded-lg border border-stone-200 dark:border-slate-700/80">
            {isListening ? (
              <div className="flex items-center gap-1.5 h-10 px-4">
                {[40, 75, 55, 95, 60, 85, 45, 90, 70, 50, 80, 65].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 bg-red-600 dark:bg-red-500 rounded-full animate-pulse"
                    style={{
                      height: `${h}%`,
                      animationDelay: `${(i * 90) % 600}ms`,
                      animationDuration: '800ms',
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                <MicOff className="w-4 h-4 text-stone-400" />
                <span>Mikrofon nonaktif. Klik tombol mikrofon di bawah untuk mulai mendiktekan.</span>
              </div>
            )}
          </div>

          {/* Transcript Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
              <span className="font-semibold">Transkripsi Suara Langsung:</span>
              <span>{displayText.length} karakter</span>
            </div>

            <div className="relative">
              <textarea
                rows={5}
                value={localText}
                onChange={(e) => setLocalText(e.target.value)}
                placeholder={
                  isListening
                    ? 'Mendengarkan... Silakan berbicara ke mikrofon Anda...'
                    : placeholderPrompt
                }
                className="w-full p-3.5 text-sm font-sans bg-stone-50 dark:bg-slate-800 border border-stone-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500 transition-all resize-none"
              />

              {interimTranscript && (
                <div className="absolute left-3.5 right-3.5 bottom-2.5 text-xs text-blue-700 dark:text-blue-300 italic bg-blue-50/90 dark:bg-slate-900/90 px-2 py-1 rounded border border-blue-200 dark:border-blue-900 pointer-events-none truncate">
                  Sedang berbicara: &ldquo;{interimTranscript}&rdquo;
                </div>
              )}
            </div>
          </div>

          {/* Error Notice */}
          {error && (
            <div className="p-2.5 bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 rounded-lg text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Helpful Dictation Tips */}
          <div className="p-3 bg-stone-50 dark:bg-slate-800/40 border border-stone-200 dark:border-slate-700/60 rounded-lg text-xs text-stone-600 dark:text-slate-400 space-y-1">
            <div className="font-semibold text-stone-800 dark:text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Tips Dikte Hukum Efektif:</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Sebutkan kata kunci hukum secara jelas, misalnya: <em>&ldquo;Tambahkan klausul pembatasan tanggung jawab maksimal lima persen&rdquo;</em> atau <em>&ldquo;Pasal wanprestasi dengan masa perbaikan empat belas hari kalender&rdquo;</em>.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-stone-50 dark:bg-slate-800/80 border-t border-stone-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="voice-toggle-listening-btn"
              onClick={toggleListening}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs ${
                isListening
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 text-white'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-3.5 h-3.5" />
                  <span>Jeda Mendengarkan</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  <span>Mulai Mendengarkan</span>
                </>
              )}
            </button>

            {displayText && (
              <button
                type="button"
                onClick={() => {
                  setLocalText('');
                  resetTranscript();
                }}
                className="px-2.5 py-1.5 text-xs text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200 cursor-pointer"
              >
                Hapus Teks
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!displayText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-stone-300 dark:border-slate-600 hover:bg-stone-100 dark:hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="voice-apply-transcript-btn"
              onClick={handleApply}
              disabled={!displayText}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-all shadow-xs disabled:opacity-40 cursor-pointer"
            >
              <CornerDownLeft className="w-3.5 h-3.5 text-amber-300" />
              <span>Terapkan ke Draf</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
