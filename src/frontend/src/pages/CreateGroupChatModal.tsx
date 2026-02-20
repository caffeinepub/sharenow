import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateChat } from '../hooks/useChats';
import { ChatType } from '../backend';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

interface CreateGroupChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateGroupChatModal({ open, onOpenChange }: CreateGroupChatModalProps) {
  const [groupName, setGroupName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const { mutate: createChat } = useCreateChat();
  const { identity } = useInternetIdentity();

  const handleCreate = () => {
    if (!groupName.trim() || !identity) return;

    setIsCreating(true);
    const chatId = `chat_${Date.now()}_${Math.random()}`;
    
    createChat(
      {
        id: chatId,
        chatType: ChatType.group,
        participants: [identity.getPrincipal()],
        groupName: groupName.trim(),
        groupAvatar: null,
      },
      {
        onSuccess: () => {
          setGroupName('');
          setIsCreating(false);
          onOpenChange(false);
        },
        onError: () => {
          setIsCreating(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="gradient-text">Create Group Chat</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="groupName">Group Name</Label>
            <Input
              id="groupName"
              placeholder="Enter group name..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreate()}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            disabled={!groupName.trim() || isCreating}
            className="gradient-bg"
          >
            {isCreating ? 'Creating...' : 'Create Group'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
