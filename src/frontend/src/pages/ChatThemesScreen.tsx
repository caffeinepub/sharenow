import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Check } from 'lucide-react';
import { useChatTheme, CHAT_THEMES } from '../hooks/useChatTheme';

export default function ChatThemesScreen() {
  const navigate = useNavigate();
  const { theme, setTheme, currentThemeName } = useChatTheme();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center gap-3 p-4">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate({ to: '/chat' })}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold gradient-text">Chat Themes</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        <p className="text-sm text-muted-foreground mb-6">
          Choose a theme to customize your chat experience
        </p>

        {Object.entries(CHAT_THEMES).map(([name, themeConfig]) => {
          const isSelected = currentThemeName === name;
          return (
            <button
              key={name}
              onClick={() => setTheme(name)}
              className={`w-full p-4 rounded-xl border-2 transition-all ${
                isSelected
                  ? 'border-primary gradient-border'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-lg">{name}</h3>
                {isSelected && (
                  <div className="w-6 h-6 rounded-full gradient-bg flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
              
              {/* Theme Preview */}
              <div
                className="rounded-lg p-4 space-y-2"
                style={{ backgroundColor: themeConfig.chatBackground }}
              >
                <div className="flex justify-end">
                  <div
                    className="px-3 py-2 rounded-2xl rounded-br-sm max-w-[70%]"
                    style={{
                      backgroundColor: themeConfig.sentBubble,
                      color: themeConfig.textColor,
                    }}
                  >
                    <p className="text-xs">Sent message</p>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div
                    className="px-3 py-2 rounded-2xl rounded-bl-sm max-w-[70%]"
                    style={{
                      backgroundColor: themeConfig.receivedBubble,
                      color: themeConfig.textColor,
                    }}
                  >
                    <p className="text-xs">Received message</p>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
