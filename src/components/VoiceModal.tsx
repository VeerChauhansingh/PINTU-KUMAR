import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Sparkles, X, Check, Loader2, ArrowRight, User, MapPin, Calendar, Clock, DollarSign, Tag, RefreshCw } from 'lucide-react';
import { VoiceParseResponse, ReminderCategory, RecurrenceType } from '../types';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveExtractedReminder: (extracted: VoiceParseResponse) => void;
}

const EXAMPLE_VOICE_PROMPTS = [
  'Remind me tomorrow at 10 AM to call Ravi.',
  'Remind me on 15 August at 9 AM to pay GST return.',
  'Remind me every Monday at 8 AM for team meeting.',
  'Remind me every month on the 5th to pay Home Loan EMI.',
  'Remind me daily at 8:30 AM to take Blood Pressure medicine.',
  'Remind me on 1st of every month at 10 AM to collect flat rent from Mr. Verma.',
  'Remind me on 25th September for Car Insurance renewal.',
];

export const VoiceModal: React.FC<VoiceModalProps> = ({
  isOpen,
  onClose,
  onSaveExtractedReminder,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [parsedResult, setParsedResult] = useState<VoiceParseResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Speech Recognition setup
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          setInputText(transcript);
        };

        rec.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        setRecognition(rec);
      }
    }
  }, []);

  if (!isOpen) return null;

  const toggleListening = () => {
    if (!recognition) {
      setErrorMessage('Browser Speech Recognition is not supported. Please type your voice prompt.');
      return;
    }
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setErrorMessage(null);
      setIsListening(true);
      try {
        recognition.start();
      } catch (e) {
        setIsListening(false);
      }
    }
  };

  const handleParsePrompt = async (textToParse: string) => {
    const prompt = textToParse || inputText;
    if (!prompt.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);
    setParsedResult(null);

    try {
      const response = await fetch('/api/parse-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          referenceDate: new Date().toISOString().split('T')[0],
        }),
      });

      const data = await response.json();
      if (data.success && data.reminder) {
        setParsedResult(data.reminder);
      } else {
        throw new Error(data.error || 'Failed to extract reminder details');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'AI service error. Please try again or edit manually.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmSave = () => {
    if (parsedResult) {
      onSaveExtractedReminder(parsedResult);
      handleReset();
      onClose();
    }
  };

  const handleReset = () => {
    setInputText('');
    setParsedResult(null);
    setErrorMessage(null);
    setIsListening(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl text-white relative overflow-hidden">
        {/* Glow Header Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

        {/* Modal Title */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
              <Sparkles className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Natural AI Voice Reminder</h2>
              <p className="text-xs text-slate-400">Speak or type naturally. AI extracts date, time, task, person & location.</p>
            </div>
          </div>

          <button
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="py-5 space-y-4">
          {/* Speech Recording / Input Box */}
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder='e.g. "Remind me tomorrow at 10 AM to call Ravi about GST payment"'
              className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 resize-none pr-12"
            />

            {/* Mic Toggle Button inside textarea */}
            <button
              type="button"
              onClick={toggleListening}
              className={`absolute right-3 bottom-3 p-3 rounded-full shadow-lg transition-all transform active:scale-95 ${
                isListening
                  ? 'bg-rose-600 text-white animate-bounce ring-4 ring-rose-500/30'
                  : 'bg-purple-600 text-white hover:bg-purple-500'
              }`}
              title={isListening ? 'Stop Listening' : 'Start Voice Input'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>

          {/* Listening Pulse Status */}
          {isListening && (
            <div className="flex items-center space-x-2 px-3 py-2 bg-purple-950/50 border border-purple-500/30 rounded-lg text-purple-300 text-xs animate-pulse">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>Listening to your voice... Speak clearly into your microphone!</span>
            </div>
          )}

          {/* Action Row */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => handleParsePrompt(inputText)}
              disabled={isLoading || !inputText.trim()}
              className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white rounded-xl text-sm font-semibold shadow-md shadow-purple-900/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AI Extracting Details...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Process with AI</span>
                </>
              )}
            </button>

            {inputText && (
              <button
                onClick={handleReset}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                Clear Text
              </button>
            )}
          </div>

          {/* Example Prompts */}
          {!parsedResult && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-slate-400 mb-2">Try these natural example phrases:</p>
              <div className="flex flex-wrap gap-1.5">
                {EXAMPLE_VOICE_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setInputText(prompt);
                      handleParsePrompt(prompt);
                    }}
                    className="text-left text-[11px] bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-slate-700/60 transition-colors"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Error Message Display */}
          {errorMessage && (
            <div className="p-3 bg-rose-950/60 border border-rose-500/30 rounded-xl text-xs text-rose-300">
              {errorMessage}
            </div>
          )}

          {/* AI Extracted Result Card */}
          {parsedResult && (
            <div className="p-4 bg-slate-950 border border-purple-500/30 rounded-xl space-y-3 animate-fade-in shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center space-x-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Auto-Detected Fields</span>
                </span>
                <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30 font-medium">
                  {parsedResult.category}
                </span>
              </div>

              {/* Task Title */}
              <div>
                <p className="text-xs text-slate-400">Task Title</p>
                <p className="text-base font-bold text-white">{parsedResult.task}</p>
              </div>

              {/* Extracted Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-400">Date</p>
                    <p className="font-semibold text-slate-200">{parsedResult.date || 'Today'}</p>
                  </div>
                </div>

                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-400">Time</p>
                    <p className="font-semibold text-slate-200">{parsedResult.time || '09:00'}</p>
                  </div>
                </div>

                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 flex items-center space-x-2">
                  <Tag className="w-4 h-4 text-purple-400 shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-400">Repeat</p>
                    <p className="font-semibold text-slate-200 capitalize">{parsedResult.recurrence || 'None'}</p>
                  </div>
                </div>

                {parsedResult.person && (
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 flex items-center space-x-2">
                    <User className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400">Person</p>
                      <p className="font-semibold text-slate-200">{parsedResult.person}</p>
                    </div>
                  </div>
                )}

                {parsedResult.place && (
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400">Location</p>
                      <p className="font-semibold text-slate-200">{parsedResult.place}</p>
                    </div>
                  </div>
                )}

                {parsedResult.amount && (
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400">Amount</p>
                      <p className="font-semibold text-emerald-300">₹{parsedResult.amount}</p>
                    </div>
                  </div>
                )}
              </div>

              {parsedResult.notes && (
                <div className="text-xs text-slate-400 bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <span className="font-semibold text-slate-300">Notes: </span>
                  {parsedResult.notes}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        {parsedResult && (
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              Re-parse Voice
            </button>
            <button
              type="button"
              onClick={handleConfirmSave}
              className="flex items-center space-x-2 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Confirm & Create Reminder</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
