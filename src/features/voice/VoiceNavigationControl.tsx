import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, AlertCircle } from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';
import { roomsList, getRoomByNumber } from '../../data/building';
import { searchRooms } from '../../lib/nav/search';

export const VoiceNavigationControl: React.FC = () => {
  const navigate = useNavigate();
  const {
    route,
    currentStepIndex,
    setCurrentStepIndex,
    setSelectedFloor,
    setDestinationRoomId,
    setSelectedRoomId,
    isVoiceGuidanceActive,
    setIsVoiceGuidanceActive,
    isSpeechRecognitionActive,
    setIsSpeechRecognitionActive,
  } = useNavStore();

  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
  }, []);

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setFeedbackMsg('Voice recognition not supported in this browser. Try Chrome/Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setIsSpeechRecognitionActive(true);
        setFeedbackMsg('Listening... Say e.g. "Navigate to 201" or "Find Chemistry Lab"');
      };

      recognition.onresult = (event: any) => {
        const spoken = event.results[0][0].transcript;
        setTranscript(spoken);
        handleVoiceCommand(spoken);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        setIsSpeechRecognitionActive(false);
        setFeedbackMsg(`Recognition error: ${event.error}`);
      };

      recognition.onend = () => {
        setIsListening(false);
        setIsSpeechRecognitionActive(false);
      };

      recognition.start();
    } catch (err: any) {
      console.warn('Failed to start speech recognition:', err);
      setIsListening(false);
      setIsSpeechRecognitionActive(false);
    }
  };

  const handleVoiceCommand = (commandText: string) => {
    const cmd = commandText.toLowerCase().trim();
    setFeedbackMsg(`Recognized: "${commandText}"`);

    if (cmd.includes('next step') || cmd.includes('next')) {
      if (route) {
        const nextIdx = Math.min(route.steps.length - 1, currentStepIndex + 1);
        setCurrentStepIndex(nextIdx);
        setSelectedFloor(route.steps[nextIdx].floor);
        setFeedbackMsg(`Advanced to Step ${nextIdx + 1}`);
      }
      return;
    }

    if (cmd.includes('previous step') || cmd.includes('back')) {
      if (route) {
        const prevIdx = Math.max(0, currentStepIndex - 1);
        setCurrentStepIndex(prevIdx);
        setSelectedFloor(route.steps[prevIdx].floor);
        setFeedbackMsg(`Returned to Step ${prevIdx + 1}`);
      }
      return;
    }

    // Search query from voice command: e.g. "navigate to 201" -> "201"
    let target = cmd
      .replace('navigate to', '')
      .replace('take me to', '')
      .replace('go to', '')
      .replace('where is', '')
      .replace('find', '')
      .trim();

    if (!target) return;

    const matched = searchRooms(target);
    if (matched.length > 0) {
      const topRoom = matched[0];
      setSelectedFloor(topRoom.floor);
      setSelectedRoomId(topRoom.id);
      setDestinationRoomId(topRoom.id, topRoom.number);
      setFeedbackMsg(`Found ${topRoom.name} (${topRoom.number}). Routing...`);
      navigate('/navigate');
    } else {
      setFeedbackMsg(`Could not find location for "${target}".`);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 pointer-events-none">
      {/* Voice feedback toast */}
      {feedbackMsg && (
        <div className="blueprint-card rounded-xl px-3 py-2 text-xs font-mono text-cyan border border-cyan/40 shadow-xl max-w-xs animate-in slide-in-from-right duration-200 pointer-events-auto">
          {feedbackMsg}
        </div>
      )}

      {/* Floating control buttons */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {speechSupported && (
          <button
            onClick={startListening}
            className={`p-3 rounded-2xl border shadow-xl transition-all ${
              isListening
                ? 'bg-rose-600 text-white border-white animate-bounce shadow-rose-600/50 scale-110'
                : 'bg-navy-950/90 text-cyan border-cyan/40 hover:border-cyan hover:scale-105'
            }`}
            title="Voice Commands: Speak destination or step instructions"
          >
            {isListening ? <Mic className="w-5 h-5" /> : <Mic className="w-5 h-5 text-cyan" />}
          </button>
        )}

        <button
          onClick={() => setIsVoiceGuidanceActive(!isVoiceGuidanceActive)}
          className={`p-3 rounded-2xl border shadow-xl transition-all ${
            isVoiceGuidanceActive
              ? 'bg-cyan text-navy-950 font-bold border-white shadow-cyan/40'
              : 'bg-navy-950/90 text-slate-400 border-slate-700 hover:text-cyan'
          }`}
          title={isVoiceGuidanceActive ? 'Speech Synthesis Guidance Active' : 'Enable Speech Guidance'}
        >
          {isVoiceGuidanceActive ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};
