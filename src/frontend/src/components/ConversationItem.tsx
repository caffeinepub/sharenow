import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useNavigate } from '@tanstack/react-router';
import type { Chat } from '../backend';
import { ChatType } from '../backend';

interface ConversationItemProps {
  chat: Chat;
  lastMessage?: string;
  timestamp?: string;
  unread?: boolean;
}

export default function ConversationItem({
  chat,
  lastMessage = 'Tap to start chatting',
  timestamp = 'Now',
  unread = false,
}: ConversationItemProps) {
  const navigate = useNavigate();

  const isGroup = chat.chatType === ChatType.group;
  const displayName = isGroup ? (chat.groupName || 'Group Chat') : 'Chat';
  const avatarUrl = isGroup 
    ? (chat.groupAvatar?.getDirectURL() || '/assets/generated/group-avatar.dim_48x48.png')
    : '/assets/generated/avatar-placeholder.dim_128x128.png';

  return (
    <div 
      onClick={() => navigate({ to: '/conversation/$chatId', params: { chatId: chat.id } })}
      className="flex items-center gap-3 p-4 hover:bg-accent/50 transition-colors cursor-pointer rounded-lg"
    >
      <Avatar className="w-14 h-14 gradient-border">
        <AvatarImage src={avatarUrl} />
        <AvatarFallback>{displayName[0]}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h3 className={`font-semibold text-sm ${unread ? 'text-foreground' : 'text-foreground'}`}>
            {displayName}
            {isGroup && (
              <span className="ml-2 text-xs text-muted-foreground">
                ({chat.participants.length} members)
              </span>
            )}
          </h3>
          <span className="text-xs text-muted-foreground">{timestamp}</span>
        </div>
        <p className={`text-sm truncate ${unread ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
          {lastMessage}
        </p>
      </div>
      {unread && (
        <div className="w-2 h-2 rounded-full gradient-bg flex-shrink-0" />
      )}
    </div>
  );
}
