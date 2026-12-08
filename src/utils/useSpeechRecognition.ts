import { useState, useEffect, useRef, useCallback } from 'react';

// Web Speech API interface declarations for TypeScript
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export type SpeechLanguage = 'id-ID' | 'en-US';

export interface UseSpeechRecognitionOptions {
  language?: SpeechLanguage;
  continuous?: boolean;
  interimResults?: boolean;
  onResult?: (transcript: string) => void;
  onError?: (errorMessage: string) => void;
}

export interface UseSpeechRecognitionReturn {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  isSupported: boolean;
  error: string | null;
  language: SpeechLanguage;
  setLanguage: (lang: SpeechLanguage) => void;
  startListening: (customLang?: SpeechLanguage) => void;
  stopListening: () => void;
  toggleListening: () => void;
  resetTranscript: () => void;
}

export function useSpeechRecognition(
  options: UseSpeechRecognitionOptions = {}
): UseSpeechRecognitionReturn {
  const {
    language: initialLanguage = 'id-ID',
    continuous = true,
    interimResults = true,
    onResult,
    onError,
  } = options;

  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<SpeechLanguage>(initialLanguage);
  const [isSupported, setIsSupported] = useState<boolean>(true);

  const recognitionRef = useRef<any>(null);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // Check Web Speech API availability on client
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as IWindow;
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore already stopped errors
      }
      setIsListening(false);
    }
  }, []);

  const startListening = useCallback(
    (customLang?: SpeechLanguage) => {
      if (typeof window === 'undefined') return;
      const win = window as IWindow;
      const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setIsSupported(false);
        const errMsg =
          'Web Speech API tidak didukung oleh peramban ini. Silakan gunakan Google Chrome, Microsoft Edge, atau Safari.';
        setError(errMsg);
        onErrorRef.current?.(errMsg);
        return;
      }

      // Stop any existing instance
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }

      setError(null);
      setInterimTranscript('');

      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = continuous;
        recognition.interimResults = interimResults;
        recognition.lang = customLang || language;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          let currentFinal = '';
          let currentInterim = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const piece = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              currentFinal += piece;
            } else {
              currentInterim += piece;
            }
          }

          if (currentInterim) {
            setInterimTranscript(currentInterim);
          }

          if (currentFinal) {
            const cleanFinal = currentFinal.trim();
            setTranscript((prev) => {
              const updated = prev ? `${prev} ${cleanFinal}` : cleanFinal;
              onResultRef.current?.(updated);
              return updated;
            });
            setInterimTranscript('');
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('[Web Speech API error]:', event.error);
          let friendlyMsg = 'Terjadi kesalahan pada mikrofon.';
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            friendlyMsg =
              'Izin akses mikrofon ditolak. Silakan izinkan akses mikrofon di pengaturan browser.';
          } else if (event.error === 'no-speech') {
            friendlyMsg = 'Tidak ada suara yang terdeteksi. Silakan coba berbicara lagi.';
          } else if (event.error === 'network') {
            friendlyMsg = 'Koneksi jaringan suara terganggu.';
          }
          setError(friendlyMsg);
          onErrorRef.current?.(friendlyMsg);
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
          setInterimTranscript('');
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err: any) {
        console.error('[SpeechRecognition Start Error]:', err);
        setError('Gagal memulai pengenalan suara.');
        setIsListening(false);
      }
    },
    [continuous, interimResults, language]
  );

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    isSupported,
    error,
    language,
    setLanguage,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
  };
}
