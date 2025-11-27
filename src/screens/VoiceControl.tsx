import { useState, useEffect } from 'react';
import 'regenerator-runtime/runtime';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { MdMic, MdMicOff, MdVpnKey, MdCheck, MdError } from 'react-icons/md';
import { useAuthStore } from '../store/authStore';
import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'sonner';
import api from '../api/axios';

const VoiceControl = () => {
  const { idToken } = useAuthStore();
  const [apiKeyScreen, setApiKeyScreen] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [processing, setProcessing] = useState(false);
  const [lastCommand, setLastCommand] = useState<{ venue: string; device: string; value: string } | null>(null);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    checkServerKey();
  }, []);

  // Debounce transcript processing to avoid spamming the API while speaking
  useEffect(() => {
    const timer = setTimeout(() => {
      if (transcript && transcript.trim()) {
        sendVoiceCommand(transcript.trim());
        resetTranscript();
      }
    }, 1500); // Wait 1.5s of silence

    return () => clearTimeout(timer);
  }, [transcript]);


  const checkServerKey = async () => {
    try {
      // api baseURL is .../auth, so we just need /voice_key_exists
      const res = await api.get("/voice_key_exists");
      // If exists is true, we want apiKeyScreen to be false (show voice UI)
      // If exists is false, we want apiKeyScreen to be true (show key UI)
      setApiKeyScreen(!res.data.exists);
    } catch (err) {
      console.error(err);
      // On error, assume key is missing or we need to show the screen to retry/enter key
      setApiKeyScreen(true);
    }
  };

  const saveApiKey = async () => {
    if (!apiKey.trim()) {
      toast.error("Enter a valid API key");
      return;
    }

    try {
      const res = await api.post("/set_voice_key", { apiKey });
      if (!res.data.error) {
        toast.success("API Key Saved Successfully");
        setApiKeyScreen(false);
      } else {
        toast.error(res.data.error);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to save API key");
    }
  };

  const sendVoiceCommand = async (text: string) => {
    if (processing) return;
    setProcessing(true);
    try {
      const res = await api.post("/voice_command", { text });
      const data = res.data;

      if (!data.error) {
        toast.success(`Action Applied: ${data.venue} - ${data.device} -> ${data.value}`);
        setLastCommand({ venue: data.venue, device: data.device, value: data.value });
      } else {
        toast.error("Command not understood or unsupported");
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <MdError className="text-6xl text-destructive mb-4" />
        <h2 className="text-2xl font-bold mb-2">Browser Not Supported</h2>
        <p className="text-muted-foreground">Your browser does not support speech recognition.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground">Voice Control</h1>
        <p className="text-muted-foreground">Control your smart home with your voice.</p>
      </div>

      {apiKeyScreen ? (
        <div className="bg-card border border-border rounded-xl p-6 max-w-md mx-auto shadow-sm">
          <div className="flex flex-col items-center gap-4 text-center mb-6">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
              <MdVpnKey size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Gemini API Key Required</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Please enter your Gemini API key to enable voice intelligence.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <InputField
              type="password"
              placeholder="Enter Gemini API Key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <AppButton onClick={saveApiKey} className="w-full" variant="primary">
              Save API Key
            </AppButton>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-8 py-12">

          <div className={`relative transition-all duration-300 ${listening ? 'scale-110' : 'scale-100'}`}>
            {listening && (
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
            )}
            <button
              onClick={toggleListening}
              className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-colors ${listening
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-foreground hover:bg-accent'
                }`}
            >
              {listening ? <MdMic size={48} /> : <MdMicOff size={48} />}
            </button>
          </div>

          <div className="text-center space-y-2 h-24">
            <p className="text-lg font-medium">
              {listening ? 'Listening...' : 'Tap microphone to start'}
            </p>
            <p className="text-muted-foreground max-w-lg mx-auto">
              {transcript || "Say something like 'Turn on the living room lights'"}
            </p>
          </div>

          {processing && (
            <div className="flex items-center gap-2 text-primary">
              <LoadingSpinner size="sm" />
              <span>Processing command...</span>
            </div>
          )}

          {lastCommand && !processing && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 flex items-center gap-3 text-green-600 dark:text-green-400">
              <MdCheck size={20} />
              <div>
                <span className="font-semibold">Executed:</span> {lastCommand.venue} {lastCommand.device} set to {lastCommand.value}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VoiceControl;
