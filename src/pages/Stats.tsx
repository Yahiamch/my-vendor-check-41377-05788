import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { BottomNav } from "@/components/BottomNav";
import { Card } from "@/components/ui/card";
import { ArrowLeft, TrendingUp, Eye, ThumbsUp, ThumbsDown, MessageSquare, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { navigateBack } from "@/utils/navigation";

interface ProductStats {
  id: string;
  title: string;
  image_url: string | null;
  upvotes: number;
  downvotes: number;
  created_at: string;
  comments_count: number;
  reposts_count: number;
}

interface GlobalStats {
  totalPosts: number;
  totalUpvotes: number;
  totalDownvotes: number;
  totalComments: number;
  totalReposts: number;
  engagementRate: number;
}

export default function Stats() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<ProductStats[]>([]);
  const [globalStats, setGlobalStats] = useState<GlobalStats>({
    totalPosts: 0,
    totalUpvotes: 0,
    totalDownvotes: 0,
    totalComments: 0,
    totalReposts: 0,
    engagementRate: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }

    // Fetch user's products
    const { data: productsData } = await (supabase as any)
      .from("products")
      .select("id, title, image_url, upvotes, downvotes, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (productsData) {
      // Fetch comments and reposts counts for each product
      const productsWithStats = await Promise.all(
        productsData.map(async (product: any) => {
          const { count: commentsCount } = await (supabase as any)
            .from("comments")
            .select("*", { count: "exact", head: true })
            .eq("product_id", product.id);

          const { count: repostsCount } = await (supabase as any)
            .from("reposts")
            .select("*", { count: "exact", head: true })
            .eq("original_product_id", product.id);

          return {
            ...product,
            comments_count: commentsCount || 0,
            reposts_count: repostsCount || 0,
          };
        })
      );

      setProducts(productsWithStats);

      // Calculate global stats
      const totalUpvotes = productsWithStats.reduce((acc, p) => acc + (p.upvotes || 0), 0);
      const totalDownvotes = productsWithStats.reduce((acc, p) => acc + (p.downvotes || 0), 0);
      const totalComments = productsWithStats.reduce((acc, p) => acc + p.comments_count, 0);
      const totalReposts = productsWithStats.reduce((acc, p) => acc + p.reposts_count, 0);
      const totalEngagement = totalUpvotes + totalComments + totalReposts;
      const engagementRate = productsWithStats.length > 0 
        ? Math.round((totalEngagement / productsWithStats.length) * 100) / 100 
        : 0;

      setGlobalStats({
        totalPosts: productsWithStats.length,
        totalUpvotes,
        totalDownvotes,
        totalComments,
        totalReposts,
        engagementRate,
      });
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigateBack(navigate)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Statistiques</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-6">
        {/* Global Stats */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Vue d'ensemble
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-2xl font-bold text-primary">{globalStats.totalPosts}</p>
              <p className="text-xs text-muted-foreground">Posts</p>
            </Card>
            <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-2xl font-bold text-green-500">{globalStats.totalUpvotes}</p>
              <p className="text-xs text-muted-foreground">J'aime</p>
            </Card>
            <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-2xl font-bold text-red-500">{globalStats.totalDownvotes}</p>
              <p className="text-xs text-muted-foreground">Je n'aime pas</p>
            </Card>
            <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-2xl font-bold text-blue-500">{globalStats.totalComments}</p>
              <p className="text-xs text-muted-foreground">Commentaires</p>
            </Card>
            <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-2xl font-bold text-purple-500">{globalStats.totalReposts}</p>
              <p className="text-xs text-muted-foreground">Reposts</p>
            </Card>
            <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-2xl font-bold text-accent">{globalStats.engagementRate}</p>
              <p className="text-xs text-muted-foreground">Engagement/post</p>
            </Card>
          </div>
        </section>

        {/* Per Post Stats */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Performance par post</h2>
          {products.length === 0 ? (
            <Card className="p-8 text-center bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-muted-foreground">Aucun post pour le moment</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <Card 
                  key={product.id} 
                  className="p-4 bg-card/50 backdrop-blur-sm border-border/50 cursor-pointer hover:bg-card/80 transition-colors"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="flex gap-3">
                    {product.image_url && (
                      <img 
                        src={product.image_url} 
                        alt={product.title}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{product.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {new Date(product.created_at).toLocaleDateString('fr-FR')}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm">
                        <span className="flex items-center gap-1 text-green-500">
                          <ThumbsUp className="h-3 w-3" />
                          {product.upvotes || 0}
                        </span>
                        <span className="flex items-center gap-1 text-red-500">
                          <ThumbsDown className="h-3 w-3" />
                          {product.downvotes || 0}
                        </span>
                        <span className="flex items-center gap-1 text-blue-500">
                          <MessageSquare className="h-3 w-3" />
                          {product.comments_count}
                        </span>
                        <span className="flex items-center gap-1 text-purple-500">
                          <Repeat className="h-3 w-3" />
                          {product.reposts_count}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
