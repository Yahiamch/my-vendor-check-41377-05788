import { ThumbsUp, ThumbsDown, MessageCircle, ExternalLink, Flag } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { toast } from "sonner";
import { Link } from "react-router-dom";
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
  isRepost?: boolean;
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
  isRepost = false,
}: ProductCardProps) {
  const [isVoting, setIsVoting] = useState(false);
  const [currentVote, setCurrentVote] = useState(userVote);
  const [localUpvotes, setLocalUpvotes] = useState(upvotes);
  const [localDownvotes, setLocalDownvotes] = useState(downvotes);

  const handleVote = async (voteType: "up" | "down") => {
    setIsVoting(true);
    
    // Optimistically update UI
    const previousVote = currentVote;
    const previousUpvotes = localUpvotes;
    const previousDownvotes = localDownvotes;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté pour voter");
        setIsVoting(false);
        return;
      }

      if (currentVote === voteType) {
        // Remove vote - update UI first
        setCurrentVote(null);
        if (voteType === "up") setLocalUpvotes(prev => prev - 1);
        else setLocalDownvotes(prev => prev - 1);
        
        const { error } = await db.from("votes").delete().match({ user_id: user.id, product_id: id });
        if (error) throw error;
      } else {
        // Update UI first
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
        
        // Then save to DB
        const { error } = await db.from("votes").upsert({
          user_id: user.id,
          product_id: id,
          vote_type: voteType,
        });
        
        if (error) throw error;
      }

      onVoteUpdate?.();
    } catch (error) {
      // Revert optimistic update on error
      setCurrentVote(previousVote);
      setLocalUpvotes(previousUpvotes);
      setLocalDownvotes(previousDownvotes);
      toast.error("Erreur lors du vote");
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <Card className="overflow-hidden border-border bg-card backdrop-blur-sm transition-all hover:shadow-glow group hover:scale-[1.02] duration-300 flex flex-col h-full">
      <Link to={`/product/${id}`} className="flex flex-col flex-1">
        {imageUrl && (
          <div className="relative h-40 w-full overflow-hidden bg-secondary flex-shrink-0">
            <img src={imageUrl} alt={title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        )}
        <div className="p-3 flex-1 flex flex-col">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-300 flex-1">{title}</h3>
          </div>
          {description && (
            <p className="mb-2 line-clamp-1 text-xs text-muted-foreground">{description}</p>
          )}
          <div className="mb-2 flex items-center gap-1 flex-wrap">
            {isRepost && (
              <Badge 
                variant="default" 
                className="text-xs font-semibold bg-yellow-500/20 text-yellow-500 border-yellow-500/50 shadow-sm group-hover:shadow-glow transition-all duration-300"
              >
                ♻️ Republié
              </Badge>
            )}
            <Badge 
              variant="default" 
              className="text-xs font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground border-0 shadow-sm group-hover:shadow-glow transition-all duration-300"
            >
              {platform}
            </Badge>
            {category && (
              <Badge variant="secondary" className="text-xs shrink-0 group-hover:scale-110 transition-transform duration-300">
                {category}
              </Badge>
            )}
          </div>
        </div>
      </Link>
      <div className="flex items-center justify-between border-t border-border p-2 gap-2">
        <div className="flex gap-1 flex-shrink-0">
          <Button
            size="sm"
            variant={currentVote === "up" ? "default" : "outline"}
            onClick={() => handleVote("up")}
            disabled={isVoting}
            className="gap-1 h-8 px-2 hover:scale-110 active:scale-95 transition-all duration-300 group/btn"
          >
            <ThumbsUp className="h-3.5 w-3.5 group-hover/btn:rotate-12 transition-transform duration-300" />
            <span className="text-xs font-medium">{localUpvotes}</span>
          </Button>
          <Button
            size="sm"
            variant={currentVote === "down" ? "destructive" : "outline"}
            onClick={() => handleVote("down")}
            disabled={isVoting}
            className="gap-1 h-8 px-2 hover:scale-110 active:scale-95 transition-all duration-300 group/btn"
          >
            <ThumbsDown className="h-3.5 w-3.5 group-hover/btn:rotate-12 transition-transform duration-300" />
            <span className="text-xs font-medium">{localDownvotes}</span>
          </Button>
        </div>
        <div className="flex gap-0.5 items-center flex-shrink-0">
          <Link to={`/product/${id}`}>
            <Button size="sm" variant="ghost" className="gap-1 h-8 px-2 hover:scale-110 active:scale-95 transition-all duration-300 group/btn">
              <MessageCircle className="h-3.5 w-3.5 group-hover/btn:scale-125 transition-transform duration-300" />
              {commentsCount > 0 && <span className="text-xs">{commentsCount}</span>}
            </Button>
          </Link>
          <ReportDialog 
            reportedProductId={id}
            trigger={
              <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:scale-110 active:scale-95 transition-all duration-300 group/btn">
                <Flag className="h-3.5 w-3.5 group-hover/btn:scale-125 transition-transform duration-300" />
              </Button>
            }
          />
          <Button size="sm" variant="ghost" asChild className="h-8 w-8 p-0 hover:scale-110 active:scale-95 transition-all duration-300 group/btn">
            <a href={productUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-300" />
            </a>
          </Button>
        </div>
      </div>
    </Card>
  );
}
