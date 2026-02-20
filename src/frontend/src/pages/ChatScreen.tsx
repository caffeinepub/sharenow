import { useState } from 'react';
import { useGetUserChats } from '../hooks/useChats';
import ConversationItem from '../components/ConversationItem';
import { Search, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import CreateGroupChatModal from './CreateGroupChatModal';

export default function ChatScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const { data: chats, isLoading } = useGetUserChats();

  const filteredChats = chats?.filter((chat) => {
    const groupName = chat.groupName || '';
    return groupName.toLowerCase().includes(searchQuery.toLowerCase());
  }) || [];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold gradient-text">Messages</h1>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setCreateGroupOpen(true)}
              className="gradient-icon"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-background border-border"
            />
          </div>
        </div>
      </header>

      {/* Conversations List */}
      <div className="divide-y divide-border">
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 p-4">
                <Skeleton className="w-14 h-14 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredChats.length > 0 ? (
          filteredChats.map((chat) => (
            <ConversationItem key={chat.id} chat={chat} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <div className="w-16 h-16 rounded-full gradient-bg/20 flex items-center justify-center mb-4">
              <img
                src="/assets/generated/chat-icon.dim_64x64.png"
                alt="No chats"
                className="w-8 h-8 opacity-50"
              />
            </div>
            <h3 className="text-lg font-semibold mb-2">No conversations found</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              {searchQuery
                ? 'Try searching with a different name'
                : 'Create a group chat to start messaging'}
            </p>
          </div>
        )}
      </div>

      <CreateGroupChatModal open={createGroupOpen} onOpenChange={setCreateGroupOpen} />
    </div>
  );
}
