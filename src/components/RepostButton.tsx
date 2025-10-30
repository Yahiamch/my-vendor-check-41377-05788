import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { Button } from "@/components/ui/button";
import { Repeat2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface RepostButtonProps {
  productId: string;
  productOwnerId: string;
}

export function RepostButton({ productId, productOwnerId }: RepostButtonProps) {
  const [isReposted, setIsReposted] = useState(false);
  const [repostCount, setRepostCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    checkRepostStatus();
    fetchRepostCount();
  }, [productId]);

  const checkRepostStatus = async () => {
    const { data: { user } } = await db.auth.getUser();
    if (!user) return;

    const { data } = await db
      .from("reposts")
      .select("id")
      .eq("user_id", user.id)
      .eq("original_product_id", productId)
      .single();

    setIsReposted(!!data);
  };

  const fetchRepostCount = async () => {
    const { count } = await db
      .from("reposts")
      .select("*", { count: "exact", head: true })
      .eq("original_product_id", productId);

    setRepostCount(count || 0);
  };

  const handleRepost = async () => {
    const { data: { user } } = await db.auth.getUser();
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour reposter",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    if (isReposted) {
      const { error } = await db
        .from("reposts")
        .delete()
        .eq("user_id", user.id)
        .eq("original_product_id", productId);

      if (!error) {
        setIsReposted(false);
        setRepostCount((prev) => prev - 1);
        toast({ title: "Repost annulé" });
      }
    } else {
      const { error } = await db
        .from("reposts")
        .insert({
          user_id: user.id,
          original_product_id: productId,
        });

      if (!error) {
        setIsReposted(true);
        setRepostCount((prev) => prev + 1);
        toast({ title: "Post reposté !" });
        
        // Create notification
        await db.from("notifications").insert({
          user_id: productOwnerId,
          type: "repost",
          title: "Nouveau repost",
          message: "Quelqu'un a reposté votre publication",
          link: `/product/${productId}`,
        });
      }
    }

    setLoading(false);
  };

  return (
    <Button
      onClick={handleRepost}
      disabled={loading}
      variant="ghost"
      size="sm"
      className={`gap-2 ${isReposted ? "text-primary" : ""}`}
    >
      <Repeat2 className={`h-4 w-4 ${isReposted ? "fill-current" : ""}`} />
      {repostCount > 0 && <span className="text-sm">{repostCount}</span>}
    </Button>
  );
}
