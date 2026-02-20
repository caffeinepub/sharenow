import { Outlet, useNavigate } from '@tanstack/react-router';
import BottomNavigation from './BottomNavigation';
import { Button } from '@/components/ui/button';
import { HelpCircle } from 'lucide-react';

export default function Layout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-md min-h-screen flex flex-col relative">
        <main className="flex-1 pb-20">
          <Outlet />
        </main>
        <BottomNavigation />
        
        {/* Floating Help Button */}
        <Button
          onClick={() => navigate({ to: '/help' })}
          size="icon"
          className="fixed bottom-24 right-4 w-14 h-14 rounded-full gradient-bg shadow-lg z-50 hover:scale-110 transition-transform"
          aria-label="Help & Support"
        >
          <img
            src="/assets/generated/help-icon.dim_32x32.png"
            alt="Help"
            className="w-6 h-6"
          />
        </Button>
      </div>
    </div>
  );
}
