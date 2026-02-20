import { Post } from '../backend';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, Share2, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface PostCardProps {
  post: Post;
  authorName?: string;
}

export default function PostCard({ post, authorName = 'User' }: PostCardProps) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(Math.floor(Math.random() * 500) + 10);

  const handleLike = () => {
    setLiked(!liked);
    setLikes(liked ? likes - 1 : likes + 1);
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  };

  return (
    <div className="bg-card rounded-xl overflow-hidden border border-border mb-4">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 gradient-border">
            <AvatarImage src="/assets/generated/avatar-placeholder.dim_128x128.png" />
            <AvatarFallback>{authorName[0]}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-sm">{authorName}</p>
            <p className="text-xs text-muted-foreground">{formatTimestamp(post.timestamp)}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </div>

      {/* Media */}
      {post.media && (
        <div className="relative w-full aspect-square bg-muted">
          <img
            src={post.media.getDirectURL()}
            alt="Post content"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Content */}
      {post.content && (
        <div className="px-4 py-3">
          <p className="text-sm leading-relaxed">{post.content}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 px-4 pb-4">
        <Button
          variant="ghost"
          size="sm"
          className={`gap-2 ${liked ? 'text-pink-500' : ''}`}
          onClick={handleLike}
        >
          <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
          <span className="text-sm font-medium">{likes}</span>
        </Button>
        <Button variant="ghost" size="sm" className="gap-2">
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">{Math.floor(Math.random() * 50)}</span>
        </Button>
        <Button variant="ghost" size="sm" className="gap-2">
          <Share2 className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
