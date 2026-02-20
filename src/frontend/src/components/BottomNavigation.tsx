import { useNavigate, useRouterState } from '@tanstack/react-router';
import { Home, PlusSquare, MessageCircle, User, Globe } from 'lucide-react';

export default function BottomNavigation() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/upload', icon: PlusSquare, label: 'Upload' },
    { 
      path: '/reels', 
      icon: null, 
      label: 'Reels',
      customIcon: '/assets/generated/reels-icon.dim_32x32.png'
    },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border backdrop-blur-lg bg-opacity-90 z-40">
      <div className="mx-auto max-w-md">
        <div className="flex items-center justify-around px-2 py-3">
          {navItems.map((item) => {
            const isActive = currentPath === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate({ to: item.path })}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                  isActive
                    ? 'text-foreground gradient-text'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className={isActive ? 'gradient-icon' : ''}>
                  {Icon ? (
                    <Icon className="w-6 h-6" />
                  ) : (
                    <img 
                      src={item.customIcon} 
                      alt={item.label}
                      className="w-6 h-6"
                      style={isActive ? { filter: 'brightness(1.2)' } : {}}
                    />
                  )}
                </div>
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
