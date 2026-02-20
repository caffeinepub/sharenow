import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetUserSupportTickets, useCreateSupportTicket } from '../hooks/useSupport';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Send } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Variant_resolved_open_inProgress } from '../backend';

export default function SupportChatScreen() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: tickets, isLoading } = useGetUserSupportTickets();
  const { mutate: createTicket } = useCreateSupportTicket();

  const handleSubmit = () => {
    if (!subject.trim() || !message.trim()) return;

    setIsSubmitting(true);
    const ticketId = `ticket_${Date.now()}_${Math.random()}`;

    createTicket(
      {
        id: ticketId,
        subject: subject.trim(),
        message: message.trim(),
      },
      {
        onSuccess: () => {
          setSubject('');
          setMessage('');
          setIsSubmitting(false);
        },
        onError: () => {
          setIsSubmitting(false);
        },
      }
    );
  };

  const getStatusBadge = (status: Variant_resolved_open_inProgress) => {
    switch (status) {
      case Variant_resolved_open_inProgress.open:
        return <Badge variant="default">Open</Badge>;
      case Variant_resolved_open_inProgress.inProgress:
        return <Badge variant="secondary">In Progress</Badge>;
      case Variant_resolved_open_inProgress.resolved:
        return <Badge variant="outline">Resolved</Badge>;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center gap-3 p-4">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate({ to: '/help' })}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold gradient-text">Support Tickets</h1>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* Create New Ticket */}
        <div className="bg-card rounded-xl p-4 space-y-4">
          <h3 className="font-semibold text-lg">Create New Ticket</h3>
          <div className="space-y-3">
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Brief description of your issue..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Describe your issue in detail..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
              />
            </div>
            <Button
              onClick={handleSubmit}
              disabled={!subject.trim() || !message.trim() || isSubmitting}
              className="w-full gradient-bg"
            >
              <Send className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
            </Button>
          </div>
        </div>

        {/* Existing Tickets */}
        <div>
          <h3 className="font-semibold text-lg mb-4">Your Tickets</h3>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : tickets && tickets.length > 0 ? (
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="bg-card rounded-lg p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <h4 className="font-medium">{ticket.subject}</h4>
                    {getStatusBadge(ticket.status)}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {ticket.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Created: {new Date(Number(ticket.createdAt) / 1000000).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No tickets yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Create a ticket above to get help
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
