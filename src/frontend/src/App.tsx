import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import HomeFeed from './pages/HomeFeed';
import UploadScreen from './pages/UploadScreen';
import ChatScreen from './pages/ChatScreen';
import ProfileScreen from './pages/ProfileScreen';
import LanguageSelectionScreen from './pages/LanguageSelectionScreen';
import ReelsScreen from './pages/ReelsScreen';
import ConversationScreen from './pages/ConversationScreen';
import GroupChatDetailsScreen from './pages/GroupChatDetailsScreen';
import PrivacySettingsScreen from './pages/PrivacySettingsScreen';
import CallScreen from './pages/CallScreen';
import ChatThemesScreen from './pages/ChatThemesScreen';
import HelpCenterScreen from './pages/HelpCenterScreen';
import SupportChatScreen from './pages/SupportChatScreen';
import Layout from './components/Layout';

const queryClient = new QueryClient();

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomeFeed,
});

const uploadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/upload',
  component: UploadScreen,
});

const chatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/chat',
  component: ChatScreen,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: ProfileScreen,
});

const languageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/language',
  component: LanguageSelectionScreen,
});

const reelsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reels',
  component: ReelsScreen,
});

const conversationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/conversation/$chatId',
  component: ConversationScreen,
});

const groupDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/group/$chatId',
  component: GroupChatDetailsScreen,
});

const privacySettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/privacy-settings',
  component: PrivacySettingsScreen,
});

const callRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/call/$callId',
  component: CallScreen,
});

const chatThemesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/chat-themes',
  component: ChatThemesScreen,
});

const helpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/help',
  component: HelpCenterScreen,
});

const supportChatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/support-chat',
  component: SupportChatScreen,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  uploadRoute,
  chatRoute,
  profileRoute,
  languageRoute,
  reelsRoute,
  conversationRoute,
  groupDetailsRoute,
  privacySettingsRoute,
  callRoute,
  chatThemesRoute,
  helpRoute,
  supportChatRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} forcedTheme="dark">
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
