import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, X } from 'lucide-react';
import { ExternalBlob } from '../backend';
import { toast } from 'sonner';

interface VoiceMessageRecorderProps {
  onSend: (audioBlob: ExternalBlob) => void;
  disabled?: boolean;
}

export default function VoiceMessageRecorder({ onSend, disabled = false }: VoiceMessageRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    if (disabled) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        setIsSending(true);
        try {
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
          const arrayBuffer = await audioBlob.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          const externalBlob = ExternalBlob.fromBytes(uint8Array);
          onSend(externalBlob);
        } catch (error) {
          console.error('Error processing voice message:', error);
          toast.error('Failed to send voice message. Please try again.');
        } finally {
          stream.getTracks().forEach(track => track.stop());
          setRecordingTime(0);
          setIsSending(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast.error('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      setRecordingTime(0);
      chunksRef.current = [];
      
      if (mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isSending) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-accent rounded-full">
        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-sm">Sending...</span>
      </div>
    );
  }

  if (isRecording) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-accent rounded-full">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={cancelRecording}
          className="h-8 w-8"
        >
          <X className="w-4 h-4" />
        </Button>
        <div className="flex items-center gap-2 flex-1">
          <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          <span className="text-sm font-medium">{formatTime(recordingTime)}</span>
          <div className="flex-1 h-8 flex items-center gap-1">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="flex-1 bg-gradient-purple rounded-full"
                style={{
                  height: `${Math.random() * 100}%`,
                  minHeight: '20%',
                }}
              />
            ))}
          </div>
        </div>
        <Button
          type="button"
          size="icon"
          onClick={stopRecording}
          className="h-8 w-8 gradient-bg"
        >
          <img
            src="/assets/generated/microphone-icon.dim_24x24.png"
            alt="Send"
            className="w-4 h-4"
          />
        </Button>
      </div>
    );
  }

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      onClick={startRecording}
      className="h-10 w-10"
      disabled={disabled}
    >
      <img
        src="/assets/generated/microphone-icon.dim_24x24.png"
        alt="Record voice message"
        className="w-5 h-5"
      />
    </Button>
  );
}
