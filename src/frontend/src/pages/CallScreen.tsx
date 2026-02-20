import { useState, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetCall, useEndCall } from '../hooks/useCalls';
import { useCamera } from '../camera/useCamera';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Volume2, VolumeX } from 'lucide-react';
import { CallType, CallStatus } from '../backend';

export default function CallScreen() {
  const { callId } = useParams({ from: '/call/$callId' });
  const navigate = useNavigate();
  const { data: call, isLoading } = useGetCall(callId);
  const { mutate: endCall } = useEndCall();

  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(false);

  const {
    isActive: cameraActive,
    startCamera,
    stopCamera,
    videoRef,
    canvasRef,
  } = useCamera({
    facingMode: 'user',
  });

  useEffect(() => {
    if (call?.callType === CallType.video && !cameraActive) {
      startCamera();
      setIsVideoOn(true);
    }
  }, [call, cameraActive, startCamera]);

  const handleEndCall = () => {
    if (cameraActive) {
      stopCamera();
    }
    endCall(callId, {
      onSuccess: () => {
        navigate({ to: '/chat' });
      },
    });
  };

  const toggleVideo = async () => {
    if (isVideoOn) {
      await stopCamera();
      setIsVideoOn(false);
    } else {
      const success = await startCamera();
      if (success) {
        setIsVideoOn(true);
      }
    }
  };

  if (isLoading || !call) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading call...</p>
      </div>
    );
  }

  const isVideoCall = call.callType === CallType.video;
  const isRinging = call.status === CallStatus.ringing;
  const isActive = call.status === CallStatus.active;

  return (
    <div className="fixed inset-0 bg-background flex flex-col">
      {/* Video Preview */}
      {isVideoCall && isVideoOn ? (
        <div className="flex-1 relative bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center gradient-bg">
          <div className="text-center">
            <Avatar className="w-32 h-32 mx-auto mb-6 gradient-border">
              <AvatarImage src="/assets/generated/avatar-placeholder.dim_128x128.png" />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <h2 className="text-2xl font-bold text-white mb-2">
              {isRinging ? 'Calling...' : isActive ? 'Connected' : 'Call Ended'}
            </h2>
            <p className="text-white/80">
              {isVideoCall ? 'Video Call' : 'Voice Call'}
            </p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="p-6 bg-card/80 backdrop-blur-lg">
        <div className="flex items-center justify-center gap-4">
          {/* Mute */}
          <Button
            size="icon"
            variant={isMuted ? 'destructive' : 'secondary'}
            onClick={() => setIsMuted(!isMuted)}
            className="w-14 h-14 rounded-full"
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </Button>

          {/* Video Toggle (only for video calls) */}
          {isVideoCall && (
            <Button
              size="icon"
              variant={isVideoOn ? 'secondary' : 'destructive'}
              onClick={toggleVideo}
              className="w-14 h-14 rounded-full"
            >
              {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
            </Button>
          )}

          {/* End Call */}
          <Button
            size="icon"
            variant="destructive"
            onClick={handleEndCall}
            className="w-16 h-16 rounded-full"
          >
            <PhoneOff className="w-7 h-7" />
          </Button>

          {/* Speaker */}
          <Button
            size="icon"
            variant={isSpeakerOn ? 'secondary' : 'outline'}
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className="w-14 h-14 rounded-full"
          >
            {isSpeakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
