import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetChat, useGetChatMessages, useSendMessage } from '../hooks/useChats';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Phone, Video, MoreVertical, Send, Palette } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import VoiceMessageRecorder from '../components/VoiceMessageRecorder';
import VoiceMessagePlayer from '../components/VoiceMessagePlayer';
import { ChatType, ExternalBlob } from '../backend';
import { useChatTheme } from '../hooks/useChatTheme';
import { useInitiateCall } from '../hooks/useCalls';
import { CallType } from '../backend';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';

export default function ConversationScreen() {
  const { chatId } = useParams({ from: '/conversation/$chatId' });
  const navigate = useNavigate();
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { theme } = useChatTheme();
  const { identity } = useInternetIdentity();

  const { data: chat, isLoading: chatLoading } = useGetChat(chatId);
  const { data: messages, isLoading: messagesLoading } = useGetChatMessages(chatId);
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const { mutate: initiateCall } = useInitiateCall();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendText = () => {
    if (!messageText.trim()) return;
    
    const messageId = `msg_${Date.now()}_${Math.random()}`;
    const textToSend = messageText;
    
    sendMessage(
      {
        id: messageId,
        chatId,
        messageType: { __kind__: 'text', text: textToSend },
      },
      {
        onSuccess: () => {
          setMessageText('');
        },
        onError: (error: any) => {
          console.error('Failed to send message:', error);
          toast.error('Failed to send message. Please try again.');
        },
      }
    );
  };

  const handleSendVoice = (audioBlob: ExternalBlob) => {
    const messageId = `msg_${Date.now()}_${Math.random()}`;
    sendMessage(
      {
        id: messageId,
        chatId,
        messageType: { __kind__: 'voice', voice: audioBlob },
      },
      {
        onError: (error: any) => {
          console.error('Failed to send voice message:', error);
          toast.error('Failed to send voice message. Please try again.');
        },
      }
    );
  };

  const handleVoiceCall = () => {
    const callId = `call_${Date.now()}_${Math.random()}`;
    initiateCall(
      { id: callId, chatId, callType: CallType.voice },
      {
        onSuccess: () => {
          navigate({ to: '/call/$callId', params: { callId } });
        },
        onError: (error: any) => {
          console.error('Failed to initiate call:', error);
          toast.error('Failed to start call. Please try again.');
        },
      }
    );
  };

  const handleVideoCall = () => {
    const callId = `call_${Date.now()}_${Math.random()}`;
    initiateCall(
      { id: callId, chatId, callType: CallType.video },
      {
        onSuccess: () => {
          navigate({ to: '/call/$callId', params: { callId } });
        },
        onError: (error: any) => {
          console.error('Failed to initiate call:', error);
          toast.error('Failed to start call. Please try again.');
        },
      }
    );
  };

  if (chatLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Chat not found</p>
      </div>
    );
  }

  const isGroup = chat.chatType === ChatType.group;
  const displayName = isGroup ? (chat.groupName || 'Group Chat') : 'Chat';
  const avatarUrl = isGroup
    ? (chat.groupAvatar?.getDirectURL() || '/assets/generated/group-avatar.dim_48x48.png')
    : '/assets/generated/avatar-placeholder.dim_128x128.png';

  const currentUserPrincipal = identity?.getPrincipal().toString();

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: theme.chatBackground }}>
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3 flex-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => navigate({ to: '/chat' })}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Avatar
              className="w-10 h-10 cursor-pointer"
              onClick={() => {
                if (isGroup) {
                  navigate({ to: '/group/$chatId', params: { chatId } });
                }
              }}
            >
              <AvatarImage src={avatarUrl} />
              <AvatarFallback>{displayName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-sm truncate">{displayName}</h2>
              {isGroup && (
                <p className="text-xs text-muted-foreground">
                  {chat.participants.length} members
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="icon" variant="ghost" onClick={handleVoiceCall}>
              <img
                src="/assets/generated/voice-call-icon.dim_24x24.png"
                alt="Voice call"
                className="w-5 h-5"
              />
            </Button>
            <Button size="icon" variant="ghost" onClick={handleVideoCall}>
              <img
                src="/assets/generated/video-call-icon.dim_24x24.png"
                alt="Video call"
                className="w-5 h-5"
              />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => navigate({ to: '/chat-themes' })}
            >
              <Palette className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messagesLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-3/4" />
            ))}
          </div>
        ) : messages && messages.length > 0 ? (
          messages.map((message) => {
            const isSent = currentUserPrincipal === message.senderId.toString();
            return (
              <div
                key={message.id}
                className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                    isSent
                      ? 'rounded-br-sm'
                      : 'rounded-bl-sm'
                  }`}
                  style={{
                    backgroundColor: isSent ? theme.sentBubble : theme.receivedBubble,
                    color: theme.textColor,
                  }}
                >
                  {message.messageType.__kind__ === 'text' && (
                    <p className="text-sm">{message.messageType.text}</p>
                  )}
                  {message.messageType.__kind__ === 'voice' && (
                    <VoiceMessagePlayer audioBlob={message.messageType.voice} />
                  )}
                  {message.messageType.__kind__ === 'video' && (
                    <video
                      src={message.messageType.video.getDirectURL()}
                      controls
                      className="max-w-full rounded-lg"
                    />
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground text-sm">No messages yet. Start the conversation!</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="sticky bottom-0 bg-card border-t border-border p-4">
        <div className="flex items-center gap-2">
          <VoiceMessageRecorder onSend={handleSendVoice} disabled={isSending} />
          <Input
            placeholder="Type a message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !isSending && handleSendText()}
            className="flex-1"
            disabled={isSending}
          />
          <Button
            size="icon"
            onClick={handleSendText}
            disabled={!messageText.trim() || isSending}
            className="gradient-bg"
          >
            {isSending ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
