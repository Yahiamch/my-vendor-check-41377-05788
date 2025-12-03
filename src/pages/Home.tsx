import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { ProductCard } from "@/components/ProductCard";
import { CategoryCard } from "@/components/CategoryCard";
import { BottomNav } from "@/components/BottomNav";
import { AnnouncementDialog } from "@/components/AnnouncementDialog";
import { AdBanner } from "@/components/AdBanner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Bell, TrendingUp, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import logo from "@/assets/new-app-logo.png";

interface Product {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  product_url: string;
  platform: string;
  upvotes: number;
  downvotes: number;
  user_id: string;
  categories: { name: string } | null;
  created_at: string;
}

interface Category {
  id: string;
  name: string;
  icon: string | null;
  product_count: number;
}

interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ products: Product[]; profiles: Profile[] }>({ products: [], profiles: [] });
  const [feedType, setFeedType] = useState<"all" | "personalized">("all");
  const [followedUserIds, setFollowedUserIds] = useState<string[]>([]);
  const [preferredCategoryIds, setPreferredCategoryIds] = useState<string[]>([]);

  const fetchPersonalizationData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Get followed users
    const { data: follows } = await db
      .from("follows")
      .select("following_id")
      .eq("follower_id", user.id);
    
    if (follows) {
      setFollowedUserIds(follows.map((f: any) => f.following_id));
    }

    // Get preferred categories
    const { data: prefs } = await db
      .from("user_category_preferences")
      .select("category_id")
      .eq("user_id", user.id);
    
    if (prefs) {
      setPreferredCategoryIds(prefs.map((p: any) => p.category_id));
    }
  };

  const fetchProducts = async () => {
    const { data, error } = await db
      .from("products")
      .select(`
        *,
        categories (name)
      `)
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data) {
      setProducts(data);
    }
  };

  const fetchCategories = async () => {
    const { data, error } = await db
      .from("categories")
      .select("*")
      .order("product_count", { ascending: false })
      .limit(4);

    if (!error && data) {
      setCategories(data);
    }
  };

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories(), fetchPersonalizationData()]);

    const channel = supabase
      .channel("products-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, fetchProducts)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const searchWithDelay = setTimeout(async () => {
      if (searchQuery.trim()) {
        const searchProducts = products.filter((p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );

        const { data: profilesData } = await db
          .from("profiles")
          .select("id, username, avatar_url")
          .ilike("username", `%${searchQuery}%`)
          .limit(5);

        setSearchResults({ products: searchProducts, profiles: profilesData || [] });
      } else {
        setSearchResults({ products: [], profiles: [] });
      }
    }, 300);

    return () => clearTimeout(searchWithDelay);
  }, [searchQuery, products]);

  // Get filtered products based on feed type
  const getFilteredProducts = () => {
    if (feedType === "all" || (followedUserIds.length === 0 && preferredCategoryIds.length === 0)) {
      return searchQuery ? searchResults.products : products;
    }

    const filtered = products.filter(product => {
      const isFromFollowed = followedUserIds.includes(product.user_id);
      const isInPreferredCategory = product.categories && 
        preferredCategoryIds.some(catId => {
          const cat = categories.find(c => c.id === catId);
          return cat && cat.name === product.categories?.name;
        });
      return isFromFollowed || isInPreferredCategory;
    });

    return searchQuery 
      ? filtered.filter(p => 
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : filtered;
  };

  const displayProducts = getFilteredProducts();
  const hasPersonalization = followedUserIds.length > 0 || preferredCategoryIds.length > 0;

  return (
    <div className="min-h-screen bg-background pb-24 relative">
      <div className="fixed inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5 blur-3xl pointer-events-none" />
      <header className="sticky top-0 z-40 border-b border-border/50 bg-card/80 backdrop-blur-xl shadow-lg">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="relative flex items-center justify-center gap-3">
              <img src={logo} alt="My Vendors Logo" className="h-10 w-10 rounded-lg object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-20 blur-2xl animate-pulse" />
              <h1 className="relative text-2xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                My Vendors
              </h1>
            </div>
            <Link to="/notifications">
              <Button size="icon" variant="ghost" className="relative hover:scale-110 transition-all duration-300 group hover:bg-primary/10">
                <div className="absolute inset-0 bg-primary/10 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <Bell className="relative h-5 w-5 group-hover:rotate-12 transition-transform duration-300" />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-destructive animate-pulse group-hover:scale-125 transition-transform duration-300 shadow-glow" />
              </Button>
            </Link>
          </div>
          
          <div className="relative group" data-tutorial="search">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-lg blur-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10 group-focus-within:text-primary transition-colors duration-300" />
            <Input
              type="search"
              placeholder="Rechercher des produits ou des personnes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="relative pl-10 bg-secondary/50 backdrop-blur-sm border-border/50 focus:bg-card/80 focus:border-primary/50 focus:shadow-lg transition-all duration-300"
            />
            
            {searchQuery && (searchResults.products.length > 0 || searchResults.profiles.length > 0) && (
              <div className="absolute top-full mt-2 w-full bg-card/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl max-h-96 overflow-y-auto z-50 animate-scale-in">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl blur-xl" />
                {searchResults.profiles.length > 0 && (
                  <div className="relative p-2">
                    <p className="text-xs font-semibold text-muted-foreground px-2 py-1 uppercase tracking-wider">Profils</p>
                    {searchResults.profiles.map((profile) => (
                      <Link
                        key={profile.id}
                        to={`/profile/${profile.id}`}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-primary/10 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-lg group"
                        onClick={() => setSearchQuery("")}
                      >
                        {profile.avatar_url ? (
                          <img 
                            src={profile.avatar_url} 
                            alt={profile.username}
                            className="h-10 w-10 rounded-full object-cover border-2 border-primary/20 group-hover:border-primary/40 group-hover:scale-110 transition-all duration-300"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-sm font-bold text-primary-foreground group-hover:scale-110 transition-transform duration-300 shadow-lg">
                            {profile.username[0]?.toUpperCase()}
                          </div>
                        )}
                        <span className="text-sm font-medium group-hover:text-primary transition-colors duration-300">@{profile.username}</span>
                      </Link>
                    ))}
                  </div>
                )}
                
                {searchResults.products.length > 0 && (
                  <div className="relative p-2 border-t border-border/50">
                    <p className="text-xs font-semibold text-muted-foreground px-2 py-1 uppercase tracking-wider">Produits</p>
                    {searchResults.products.slice(0, 5).map((product) => (
                      <Link
                        key={product.id}
                        to={`/product/${product.id}`}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-primary/10 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-lg group"
                        onClick={() => setSearchQuery("")}
                      >
                        <div className="h-10 w-10 rounded-lg bg-secondary/50 backdrop-blur-sm flex items-center justify-center text-xl group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 shadow-md">
                          📦
                        </div>
                        <span className="text-sm font-medium group-hover:text-primary transition-colors duration-300">{product.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 p-4">
        {/* Ad Banner Section */}
        <section className="relative" data-tutorial="ad-banner">
          <AdBanner />
        </section>

        {/* Categories */}
        <section className="space-y-4" data-tutorial="categories">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Catégories</h2>
            <Link to="/categories">
              <Button variant="link" className="text-primary">
                Voir tout
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                id={category.id}
                name={category.name}
                icon={category.icon || "📦"}
                count={category.product_count}
              />
            ))}
          </div>
        </section>

        {/* Products Feed */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {feedType === "personalized" ? "Pour vous" : "Derniers produits"}
            </h2>
          </div>
          
          {hasPersonalization && (
            <Tabs value={feedType} onValueChange={(v) => setFeedType(v as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-card/50 backdrop-blur-sm">
                <TabsTrigger value="all" className="gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Tous
                </TabsTrigger>
                <TabsTrigger value="personalized" className="gap-2">
                  <Users className="h-4 w-4" />
                  Pour vous
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}

          {displayProducts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {feedType === "personalized" 
                ? "Aucun post de vos abonnements ou catégories préférées. Configurez vos préférences dans les paramètres."
                : "Aucun produit pour le moment"
              }
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {displayProducts.map((product, index) => (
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
                    onVoteUpdate={fetchProducts}
                    userId={product.user_id}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <AnnouncementDialog />
      <BottomNav />
    </div>
  );
}
