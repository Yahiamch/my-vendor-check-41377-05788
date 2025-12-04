import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { BottomNav } from "@/components/BottomNav";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, Clock, Users, Filter, X } from "lucide-react";
import { AdBannerScript } from "@/components/AdBannerScript";

interface Product {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  product_url: string;
  platform: string;
  upvotes: number;
  downvotes: number;
  price: number | null;
  created_at: string;
  categories: { name: string } | null;
  profiles: { username: string; followers_count: number } | null;
}

const PLATFORMS = [
  "kakobuy", "mulebuy", "hipobuy", "eastmallbuy", "gtbuy", "oopbuy", "tigbuy",
  "rizzitgo", "pingubuy", "pantherbuy", "hoobuy", "cnfans", "acbuy", "ootdbuy",
  "allchinabuy", "ponybuy", "cssbuy", "orientdig", "bbdbuy", "npbuy", "joyagoo",
  "sugargoo", "lovegobuy", "superbuy", "basetao", "hubbuycn"
];

export default function Discover() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState<"trending" | "recent" | "influencers">("trending");
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc" | "popularity">("default");

  useEffect(() => {
    fetchProducts();
  }, [filter]);

  const fetchProducts = async () => {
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
      const { data: influencers } = await db
        .from("user_roles")
        .select("user_id")
        .eq("role", "influencer");
      
      if (influencers && influencers.length > 0) {
        const influencerIds = influencers.map((i: any) => i.user_id);
        query = query.in("user_id", influencerIds).order("created_at", { ascending: false });
      } else {
        setProducts([]);
        return;
      }
    }

    const { data } = await query.limit(100);
    if (data) setProducts(data);
  };

  const getFilteredProducts = () => {
    let filtered = [...products];

    // Price filter
    if (minPrice) {
      filtered = filtered.filter(p => p.price && p.price >= parseFloat(minPrice));
    }
    if (maxPrice) {
      filtered = filtered.filter(p => p.price && p.price <= parseFloat(maxPrice));
    }

    // Platform filter
    if (selectedPlatform !== "all") {
      filtered = filtered.filter(p => p.platform.toLowerCase() === selectedPlatform.toLowerCase());
    }

    // Sort
    if (sortBy === "price_asc") {
      filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === "price_desc") {
      filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === "popularity") {
      filtered.sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes));
    }

    return filtered;
  };

  const displayProducts = getFilteredProducts();
  const hasActiveFilters = minPrice || maxPrice || selectedPlatform !== "all" || sortBy !== "default";

  const clearFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setSelectedPlatform("all");
    setSortBy("default");
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/30 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Découvrir
          </h1>
          <Button
            variant={showFilters ? "default" : "outline"}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="h-4 w-4" />
            Filtres
            {hasActiveFilters && (
              <span className="ml-1 h-2 w-2 rounded-full bg-primary animate-pulse" />
            )}
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 pt-4 space-y-4">
        {/* Filter Tabs */}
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

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-card/50 backdrop-blur-sm rounded-xl p-4 border border-border/50 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Filtres avancés</h3>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-xs">
                  <X className="h-3 w-3" />
                  Effacer
                </Button>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Prix min (€)</label>
                <Input
                  type="number"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Prix max (€)</label>
                <Input
                  type="number"
                  placeholder="∞"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="h-9"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Plateforme</label>
              <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Toutes les plateformes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les plateformes</SelectItem>
                  {PLATFORMS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Trier par</label>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Par défaut</SelectItem>
                  <SelectItem value="price_asc">Prix croissant</SelectItem>
                  <SelectItem value="price_desc">Prix décroissant</SelectItem>
                  <SelectItem value="popularity">Popularité</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Ad Banner */}
        <AdBannerScript />
      </div>

      {/* Content */}
      <main className="mx-auto max-w-4xl space-y-3 px-4 pt-4">
        {displayProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground">Aucun produit trouvé</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {displayProducts.map((product) => (
              <ProductCard
                key={product.id}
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
            ))}
          </div>
        )}

        {/* Bottom Ad */}
        <div className="pt-4">
          <AdBannerScript />
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
