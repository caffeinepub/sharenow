import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { languages } from '../data/languages';
import { useNavigate } from '@tanstack/react-router';

export default function LanguageSelectionScreen() {
  const navigate = useNavigate();
  const [selectedLanguage, setSelectedLanguage] = useState('english');

  const handleSave = () => {
    // In a real app, this would save to backend
    navigate({ to: '/' });
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-xl font-bold gradient-text">Select Language</h1>
          <Button onClick={handleSave} className="gradient-bg" size="sm">
            Save
          </Button>
        </div>
      </header>

      <div className="p-4">
        <p className="text-sm text-muted-foreground mb-6">
          Choose your preferred language for the app interface
        </p>

        <div className="space-y-2">
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => setSelectedLanguage(language.code)}
              className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                selectedLanguage === language.code
                  ? 'border-transparent gradient-border bg-accent/50'
                  : 'border-border bg-card hover:bg-accent/30'
              }`}
            >
              <div className="flex flex-col items-start">
                <span className="font-semibold text-base">{language.name}</span>
                <span className="text-lg mt-1">{language.nativeName}</span>
              </div>
              {selectedLanguage === language.code && (
                <div className="w-6 h-6 rounded-full gradient-bg flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="mt-8 p-4 bg-accent/30 rounded-xl border border-border">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Note:</span> Changing the language will
            update the app interface. Content from other users will still appear in their original
            language.
          </p>
        </div>
      </div>
    </div>
  );
}
