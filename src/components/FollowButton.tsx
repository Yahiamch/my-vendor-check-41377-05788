import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { Button } from "@/components/ui/button";
import { UserPlus, UserMinus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FollowButtonProps {
  targetUserId: string;
  onFollowChange?: () => void;
}

export function FollowButton({ targetUserId, onFollowChange }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    checkFollowStatus();
  }, [targetUserId]);

  const checkFollowStatus = async () => {
    const { data: { user } } = await db.auth.getUser();
    if (!user) return;

    const { data } = await db
      .from("follows")
      .select("id")
      .eq("follower_id", user.id)
      .eq("following_id", targetUserId)
      .single();

    setIsFollowing(!!data);
  };

  const handleFollow = async () => {
    const { data: { user } } = await db.auth.getUser();
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour suivre quelqu'un",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    if (isFollowing) {
      const { error } = await db
        .from("follows")
        .delete()
        .eq("follower_id", user.id)
        .eq("following_id", targetUserId);

      if (!error) {
        setIsFollowing(false);
        toast({ title: "Vous ne suivez plus cet utilisateur" });
        
        // Create notification
        await db.from("notifications").insert({
          user_id: targetUserId,
          type: "unfollow",
          title: "Nouvel abonné",
          message: "Quelqu'un ne vous suit plus",
        });
      }
    } else {
      const { error } = await db
        .from("follows")
        .insert({
          follower_id: user.id,
          following_id: targetUserId,
        });

      if (!error) {
        setIsFollowing(true);
        toast({ title: "Vous suivez maintenant cet utilisateur" });
        
        // Create notification
        await db.from("notifications").insert({
          user_id: targetUserId,
          type: "follow",
          title: "Nouvel abonné",
          message: "Quelqu'un vous suit maintenant",
          link: `/profile/${user.id}`,
        });
      }
    }

    setLoading(false);
    onFollowChange?.();
  };

  return (
    <Button
      onClick={handleFollow}
      disabled={loading}
      variant={isFollowing ? "outline" : "default"}
      size="sm"
      className="gap-2"
    >
      {isFollowing ? (
        <>
          <UserMinus className="h-4 w-4" />
          Ne plus suivre
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4" />
          Suivre
        </>
      )}
    </Button>
  );
}
