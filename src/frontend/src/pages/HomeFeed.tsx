import { useQuery } from '@tanstack/react-query';
import { useActor } from '../hooks/useActor';
import PostCard from '../components/PostCard';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';

export default function HomeFeed() {
  const { actor, isFetching: actorLoading } = useActor();

  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts', 'english'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPostsByLanguage('english');
    },
    enabled: !!actor && !actorLoading,
  });

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <img
              src="/assets/generated/sharenow-logo.dim_256x256.png"
              alt="ShareNow"
              className="w-8 h-8"
            />
            <h1 className="text-xl font-bold gradient-text">ShareNow</h1>
          </div>
        </div>
      </header>

      {/* Feed */}
      <div className="p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
                <Skeleton className="w-full aspect-square rounded-lg" />
              </div>
            ))}
          </div>
        ) : posts && posts.length > 0 ? (
          posts.map((post) => <PostCard key={post.id} post={post} authorName="ShareNow User" />)
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full gradient-bg/20 flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              Be the first to share something! Tap the upload button to create your first post.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
