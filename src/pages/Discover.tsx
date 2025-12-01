import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { BottomNav } from "@/components/BottomNav";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Clock, Users } from "lucide-react";

interface Product {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  product_url: string;
  platform: string;
  upvotes: number;
  downvotes: number;
  created_at: string;
  categories: { name: string } | null;
  profiles: { username: string; followers_count: number } | null;
}

export default function Discover() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"trending" | "recent" | "influencers">("trending");

  useEffect(() => {
    fetchProducts();
  }, [filter]);

  const fetchProducts = async () => {
    setLoading(true);

    let query = db
      .from("products")
      .select(`
        *,
        categories (name),
        profiles!products_user_id_fkey (username, followers_count)
      `);

    if (filter === "trending") {
      query = query.order("upvotes", { ascending: false });
    } else if (filter === "recent") {
      query = query.order("created_at", { ascending: false });
    } else if (filter === "influencers") {
      // First get all influencers
      const { data: influencers } = await db
        .from("user_roles")
        .select("user_id")
        .eq("role", "influencer");
      
      if (influencers && influencers.length > 0) {
        const influencerIds = influencers.map(i => i.user_id);
        query = query.in("user_id", influencerIds).order("created_at", { ascending: false });
      } else {
        setProducts([]);
        setLoading(false);
        return;
      }
    }

    const { data } = await query.limit(50);

    if (data) {
      setProducts(data);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24 animate-fade-in">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/30 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Découvrir
          </h1>
        </div>
      </header>

      {/* Filters */}
      <div className="mx-auto max-w-4xl px-4 pt-6">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="trending" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Plus likés
            </TabsTrigger>
            <TabsTrigger value="recent" className="gap-2">
              <Clock className="h-4 w-4" />
              Récents
            </TabsTrigger>
            <TabsTrigger value="influencers" className="gap-2">
              <Users className="h-4 w-4" />
              Influenceurs
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Content */}
      <main className="mx-auto max-w-4xl space-y-3 px-4 pt-6">
        {products.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">Aucun post pour le moment</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {products.map((product, index) => (
              <div
                key={product.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ProductCard
                  id={product.id}
                  title={product.title}
                  description={product.description || undefined}
                  imageUrl={product.image_url || undefined}
                  productUrl={product.product_url}
                  platform={product.platform}
                  category={product.categories?.name}
                  upvotes={product.upvotes}
                  downvotes={product.downvotes}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
