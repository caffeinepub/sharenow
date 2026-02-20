import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ArrowLeft, Search, MessageCircle, Mail, Phone } from 'lucide-react';

const FAQ_ITEMS = [
  {
    question: 'How do I create a group chat?',
    answer: 'Tap the + button on the Messages screen, enter a group name, and add members to create a group chat.',
  },
  {
    question: 'How do I change my privacy settings?',
    answer: 'Go to Profile > Settings > Privacy Settings to control read receipts, typing indicators, and who can message you.',
  },
  {
    question: 'How do I make voice or video calls?',
    answer: 'Open any conversation and tap the phone icon for voice calls or video icon for video calls.',
  },
  {
    question: 'How do I send voice messages?',
    answer: 'In any conversation, tap and hold the microphone button to record a voice message. Release to send.',
  },
  {
    question: 'How do I customize chat themes?',
    answer: 'Open any conversation, tap the palette icon in the header, and choose from available themes.',
  },
  {
    question: 'How do I create and share reels?',
    answer: 'Go to the Upload screen, select video, and choose the Reel option to create short vertical videos.',
  },
  {
    question: 'How do I manage my account?',
    answer: 'Visit your Profile screen to edit your information, change settings, and manage your content.',
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes, all your data is encrypted and stored securely on the Internet Computer blockchain.',
  },
];

export default function HelpCenterScreen() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFAQs = FAQ_ITEMS.filter(
    (item) =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center gap-3 p-4">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate({ to: '/' })}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold gradient-text">Help Center</h1>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* 24/7 Support Banner */}
        <div className="gradient-bg rounded-xl p-6 text-white text-center">
          <img
            src="/assets/generated/help-icon.dim_32x32.png"
            alt="24/7 Support"
            className="w-12 h-12 mx-auto mb-3"
          />
          <h2 className="text-xl font-bold mb-2">24/7 Support Available</h2>
          <p className="text-sm text-white/90 mb-4">
            We're here to help you anytime, anywhere
          </p>
          <Button
            onClick={() => navigate({ to: '/support-chat' })}
            className="bg-white text-primary hover:bg-white/90"
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Start Live Chat
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search help topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* FAQs */}
        <div>
          <h3 className="font-semibold text-lg mb-4">Frequently Asked Questions</h3>
          <Accordion type="single" collapsible className="space-y-2">
            {filteredFAQs.map((item, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card rounded-lg px-4 border-0"
              >
                <AccordionTrigger className="hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Contact Options */}
        <div>
          <h3 className="font-semibold text-lg mb-4">Other Ways to Reach Us</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 bg-card rounded-lg">
              <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium">Email Support</p>
                <p className="text-sm text-muted-foreground">support@sharenow.app</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-card rounded-lg">
              <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium">Phone Support</p>
                <p className="text-sm text-muted-foreground">Available 24/7</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
