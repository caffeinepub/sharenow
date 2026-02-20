import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetChat, useAddChatParticipant, useRemoveChatParticipant } from '../hooks/useChats';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ArrowLeft, UserPlus, UserMinus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function GroupChatDetailsScreen() {
  const { chatId } = useParams({ from: '/group/$chatId' });
  const navigate = useNavigate();
  const { data: chat, isLoading } = useGetChat(chatId);

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Group not found</p>
      </div>
    );
  }

  const displayName = chat.groupName || 'Group Chat';
  const avatarUrl = chat.groupAvatar?.getDirectURL() || '/assets/generated/group-avatar.dim_48x48.png';

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center gap-3 p-4">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate({ to: '/conversation/$chatId', params: { chatId } })}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold gradient-text">Group Details</h1>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* Group Info */}
        <div className="flex flex-col items-center text-center space-y-4">
          <Avatar className="w-24 h-24 gradient-border">
            <AvatarImage src={avatarUrl} />
            <AvatarFallback>{displayName[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-bold mb-1">{displayName}</h2>
            <p className="text-sm text-muted-foreground">
              {chat.participants.length} members
            </p>
          </div>
        </div>

        {/* Members List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Members</h3>
            <Button size="sm" variant="outline" className="gap-2">
              <UserPlus className="w-4 h-4" />
              Add Member
            </Button>
          </div>
          <div className="space-y-2">
            {chat.participants.map((participant, index) => (
              <div
                key={participant.toString()}
                className="flex items-center justify-between p-3 bg-accent/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src="/assets/generated/avatar-placeholder.dim_128x128.png" />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">Member {index + 1}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                      {participant.toString()}
                    </p>
                  </div>
                </div>
                {index > 0 && (
                  <Button size="icon" variant="ghost">
                    <UserMinus className="w-4 h-4 text-destructive" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
