import { useState, useEffect } from 'react';

export interface ChatTheme {
  chatBackground: string;
  sentBubble: string;
  receivedBubble: string;
  textColor: string;
}

export const CHAT_THEMES: Record<string, ChatTheme> = {
  'Cosmic Purple': {
    chatBackground: 'oklch(0.15 0.02 280)',
    sentBubble: 'oklch(0.55 0.25 290)',
    receivedBubble: 'oklch(0.25 0.03 280)',
    textColor: 'oklch(0.98 0.005 265)',
  },
  'Ocean Blue': {
    chatBackground: 'oklch(0.15 0.02 240)',
    sentBubble: 'oklch(0.60 0.22 250)',
    receivedBubble: 'oklch(0.25 0.03 240)',
    textColor: 'oklch(0.98 0.005 240)',
  },
  'Sunset Gradient': {
    chatBackground: 'oklch(0.15 0.02 30)',
    sentBubble: 'oklch(0.65 0.24 340)',
    receivedBubble: 'oklch(0.25 0.03 30)',
    textColor: 'oklch(0.98 0.005 30)',
  },
  'Forest Green': {
    chatBackground: 'oklch(0.15 0.02 150)',
    sentBubble: 'oklch(0.50 0.20 150)',
    receivedBubble: 'oklch(0.25 0.03 150)',
    textColor: 'oklch(0.98 0.005 150)',
  },
  'Neon Night': {
    chatBackground: 'oklch(0.10 0.01 265)',
    sentBubble: 'oklch(0.58 0.23 320)',
    receivedBubble: 'oklch(0.20 0.02 265)',
    textColor: 'oklch(0.98 0.005 265)',
  },
};

const THEME_STORAGE_KEY = 'chat-theme';

export function useChatTheme() {
  const [currentThemeName, setCurrentThemeName] = useState<string>('Cosmic Purple');

  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored && CHAT_THEMES[stored]) {
      setCurrentThemeName(stored);
    }
  }, []);

  const setTheme = (themeName: string) => {
    if (CHAT_THEMES[themeName]) {
      setCurrentThemeName(themeName);
      localStorage.setItem(THEME_STORAGE_KEY, themeName);
    }
  };

  return {
    theme: CHAT_THEMES[currentThemeName],
    currentThemeName,
    setTheme,
  };
}
