import { ThumbsUp, ThumbsDown, MessageCircle, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { RepostButton } from "./RepostButton";
import { ShareButton } from "./ShareButton";
import { ReportDialog } from "./ReportDialog";

interface ProductCardProps {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  productUrl: string;
  platform: string;
  category?: string;
  upvotes: number;
  downvotes: number;
  userVote?: "up" | "down" | null;
  commentsCount?: number;
  onVoteUpdate?: () => void;
  userId?: string;
}

export function ProductCard({
  id,
  title,
  description,
  imageUrl,
  productUrl,
  platform,
  category,
  upvotes,
  downvotes,
  userVote,
  commentsCount = 0,
  onVoteUpdate,
  userId,
}: ProductCardProps) {
  const [isVoting, setIsVoting] = useState(false);
  const [currentVote, setCurrentVote] = useState(userVote);
  const [localUpvotes, setLocalUpvotes] = useState(upvotes);
  const [localDownvotes, setLocalDownvotes] = useState(downvotes);

  const handleVote = async (voteType: "up" | "down") => {
    setIsVoting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté pour voter");
        return;
      }

      if (currentVote === voteType) {
        // Remove vote
        await db.from("votes").delete().match({ user_id: user.id, product_id: id });
        setCurrentVote(null);
        if (voteType === "up") setLocalUpvotes(prev => prev - 1);
        else setLocalDownvotes(prev => prev - 1);
      } else {
        // Add or update vote
        await db.from("votes").upsert({
          user_id: user.id,
          product_id: id,
          vote_type: voteType,
        });

        if (currentVote) {
          // Switching vote
          if (voteType === "up") {
            setLocalUpvotes(prev => prev + 1);
            setLocalDownvotes(prev => prev - 1);
          } else {
            setLocalDownvotes(prev => prev + 1);
            setLocalUpvotes(prev => prev - 1);
          }
        } else {
          // New vote
          if (voteType === "up") setLocalUpvotes(prev => prev + 1);
          else setLocalDownvotes(prev => prev + 1);
        }
        setCurrentVote(voteType);
      }

      onVoteUpdate?.();
    } catch (error) {
      toast.error("Erreur lors du vote");
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <Card className="overflow-hidden border-border bg-card backdrop-blur-sm transition-all hover:shadow-glow group hover:scale-[1.02] duration-300">
      <Link to={`/product/${id}`}>
        {imageUrl && (
          <div className="relative h-48 w-full overflow-hidden bg-secondary">
            <img src={imageUrl} alt={title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        )}
        <div className="p-4">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">{title}</h3>
            {category && (
              <Badge variant="secondary" className="shrink-0 group-hover:scale-110 transition-transform duration-300">
                {category}
              </Badge>
            )}
          </div>
          {description && (
            <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{description}</p>
          )}
          <div className="mb-3 flex items-center gap-2">
            <Badge 
              variant="default" 
              className="text-xs font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground border-0 shadow-sm group-hover:shadow-glow transition-all duration-300"
            >
              {platform}
            </Badge>
          </div>
        </div>
      </Link>
      <div className="flex items-center justify-between border-t border-border p-4">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={currentVote === "up" ? "default" : "outline"}
            onClick={() => handleVote("up")}
            disabled={isVoting}
            className="gap-1 hover:scale-110 active:scale-95 transition-all duration-200 group/btn"
          >
            <ThumbsUp className="h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
            <span>{localUpvotes}</span>
          </Button>
          <Button
            size="sm"
            variant={currentVote === "down" ? "destructive" : "outline"}
            onClick={() => handleVote("down")}
            disabled={isVoting}
            className="gap-1 hover:scale-110 active:scale-95 transition-all duration-200 group/btn"
          >
            <ThumbsDown className="h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
            <span>{localDownvotes}</span>
          </Button>
        </div>
        <div className="flex gap-1">
          {userId && <RepostButton productId={id} productOwnerId={userId} />}
          <Link to={`/product/${id}`}>
            <Button size="sm" variant="ghost" className="gap-1 hover:scale-110 active:scale-95 transition-all duration-200 group/btn">
              <MessageCircle className="h-4 w-4 group-hover/btn:scale-125 transition-transform duration-300" />
              <span>{commentsCount}</span>
            </Button>
          </Link>
          <ShareButton url={`/product/${id}`} title={title} text={description} />
          <ReportDialog reportedProductId={id} />
          <Button size="sm" variant="ghost" asChild className="hover:scale-110 active:scale-95 transition-all duration-200 group/btn">
            <a href={productUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-300" />
            </a>
          </Button>
        </div>
      </div>
    </Card>
  );
}
