import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Variant_everyone_nobody_contacts } from '../backend';

export default function PrivacySettingsScreen() {
  const navigate = useNavigate();
  const { data: profile, isLoading } = useGetCallerUserProfile();
  const { mutate: saveProfile, isPending } = useSaveCallerUserProfile();

  const [showReadReceipts, setShowReadReceipts] = useState(true);
  const [showTypingIndicator, setShowTypingIndicator] = useState(true);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [allowMessagesFrom, setAllowMessagesFrom] = useState<Variant_everyone_nobody_contacts>(
    Variant_everyone_nobody_contacts.everyone
  );

  useEffect(() => {
    if (profile) {
      setShowReadReceipts(profile.privacySettings.showReadReceipts);
      setShowTypingIndicator(profile.privacySettings.showTypingIndicator);
      setShowOnlineStatus(profile.privacySettings.showOnlineStatus);
      setAllowMessagesFrom(profile.privacySettings.allowMessagesFrom);
    }
  }, [profile]);

  const handleSave = () => {
    if (!profile) return;

    saveProfile({
      ...profile,
      privacySettings: {
        showReadReceipts,
        showTypingIndicator,
        showOnlineStatus,
        allowMessagesFrom,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center gap-3 p-4">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate({ to: '/profile' })}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold gradient-text">Privacy Settings</h1>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* Read Receipts */}
        <div className="flex items-center justify-between p-4 bg-card rounded-lg">
          <div className="flex-1">
            <Label htmlFor="read-receipts" className="text-base font-medium">
              Read Receipts
            </Label>
            <p className="text-sm text-muted-foreground mt-1">
              Let others know when you've read their messages
            </p>
          </div>
          <Switch
            id="read-receipts"
            checked={showReadReceipts}
            onCheckedChange={setShowReadReceipts}
          />
        </div>

        {/* Typing Indicator */}
        <div className="flex items-center justify-between p-4 bg-card rounded-lg">
          <div className="flex-1">
            <Label htmlFor="typing-indicator" className="text-base font-medium">
              Typing Indicator
            </Label>
            <p className="text-sm text-muted-foreground mt-1">
              Show when you're typing a message
            </p>
          </div>
          <Switch
            id="typing-indicator"
            checked={showTypingIndicator}
            onCheckedChange={setShowTypingIndicator}
          />
        </div>

        {/* Online Status */}
        <div className="flex items-center justify-between p-4 bg-card rounded-lg">
          <div className="flex-1">
            <Label htmlFor="online-status" className="text-base font-medium">
              Online Status
            </Label>
            <p className="text-sm text-muted-foreground mt-1">
              Let others see when you're online
            </p>
          </div>
          <Switch
            id="online-status"
            checked={showOnlineStatus}
            onCheckedChange={setShowOnlineStatus}
          />
        </div>

        {/* Message Permissions */}
        <div className="p-4 bg-card rounded-lg space-y-3">
          <Label htmlFor="message-permissions" className="text-base font-medium">
            Who can message you
          </Label>
          <Select
            value={allowMessagesFrom}
            onValueChange={(value) => setAllowMessagesFrom(value as Variant_everyone_nobody_contacts)}
          >
            <SelectTrigger id="message-permissions">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={Variant_everyone_nobody_contacts.everyone}>Everyone</SelectItem>
              <SelectItem value={Variant_everyone_nobody_contacts.contacts}>Contacts Only</SelectItem>
              <SelectItem value={Variant_everyone_nobody_contacts.nobody}>Nobody</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          disabled={isPending}
          className="w-full gradient-bg"
        >
          {isPending ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
