import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useActor } from '../hooks/useActor';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useNavigate } from '@tanstack/react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Settings, Grid, Bookmark, Shield } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EditProfileModal from '../components/EditProfileModal';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfileScreen() {
  const { actor, isFetching: actorLoading } = useActor();
  const { identity } = useInternetIdentity();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const navigate = useNavigate();

  // Get current user's principal
  const userPrincipal = identity?.getPrincipal();

  // Mock user data for display
  const mockUser = {
    name: 'ShareNow User',
    email: 'user@sharenow.app',
    bio: 'Sharing moments that matter ✨',
    languagePreference: 'english',
  };

  const { data: userPosts, isLoading } = useQuery({
    queryKey: ['userPosts', userPrincipal?.toString()],
    queryFn: async () => {
      if (!actor || !userPrincipal) return [];
      return actor.getAllPostsByAuthor(userPrincipal);
    },
    enabled: !!actor && !actorLoading && !!userPrincipal,
  });

  const stats = {
    posts: userPosts?.length || 0,
    followers: Math.floor(Math.random() * 1000) + 100,
    following: Math.floor(Math.random() * 500) + 50,
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-xl font-bold gradient-text">Profile</h1>
          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* Profile Info */}
        <div className="flex items-start gap-4">
          <Avatar className="w-20 h-20 gradient-border">
            <AvatarImage src="/assets/generated/avatar-placeholder.dim_128x128.png" />
            <AvatarFallback>{mockUser.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-1">{mockUser.name}</h2>
            <p className="text-sm text-muted-foreground mb-3">{mockUser.bio}</p>
            <div className="flex gap-4 text-sm">
              <div>
                <span className="font-bold">{stats.posts}</span>{' '}
                <span className="text-muted-foreground">posts</span>
              </div>
              <div>
                <span className="font-bold">{stats.followers}</span>{' '}
                <span className="text-muted-foreground">followers</span>
              </div>
              <div>
                <span className="font-bold">{stats.following}</span>{' '}
                <span className="text-muted-foreground">following</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={() => setEditModalOpen(true)}
            className="flex-1 gradient-bg"
          >
            Edit Profile
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => navigate({ to: '/privacy-settings' })}
          >
            <Shield className="w-4 h-4 mr-2" />
            Privacy
          </Button>
        </div>

        {/* Posts Grid */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-muted/50">
            <TabsTrigger value="posts" className="gap-2">
              <Grid className="w-4 h-4" />
              Posts
            </TabsTrigger>
            <TabsTrigger value="saved" className="gap-2">
              <Bookmark className="w-4 h-4" />
              Saved
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="mt-4">
            {isLoading ? (
              <div className="grid grid-cols-3 gap-1">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="aspect-square rounded-lg" />
                ))}
              </div>
            ) : userPosts && userPosts.length > 0 ? (
              <div className="grid grid-cols-3 gap-1">
                {userPosts.map((post) => (
                  <div
                    key={post.id}
                    className="aspect-square bg-muted rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                  >
                    {post.media ? (
                      <img
                        src={post.media.getDirectURL()}
                        alt="Post"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-2">
                        <p className="text-xs text-center line-clamp-4">{post.content}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-full gradient-bg/20 flex items-center justify-center mb-4">
                  <Grid className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                  Share your first post to see it here
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="saved" className="mt-4">
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full gradient-bg/20 flex items-center justify-center mb-4">
                <Bookmark className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No saved posts</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Save posts to view them later
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <EditProfileModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        currentName={mockUser.name}
        currentBio={mockUser.bio}
      />
    </div>
  );
}
