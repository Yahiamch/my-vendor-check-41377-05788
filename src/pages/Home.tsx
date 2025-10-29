import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { ProductCard } from "@/components/ProductCard";
import { CategoryCard } from "@/components/CategoryCard";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Plus, Search, Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";

interface Product {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  product_url: string;
  platform: string;
  upvotes: number;
  downvotes: number;
  categories: { name: string } | null;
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
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ products: Product[]; profiles: Profile[] }>({ products: [], profiles: [] });

  const fetchProducts = async () => {
    const { data, error } = await db
      .from("products")
      .select(`
        *,
        categories (name)
      `)
      .order("created_at", { ascending: false })
      .limit(20);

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
    Promise.all([fetchProducts(), fetchCategories()]).finally(() => setLoading(false));

    const channel = supabase
      .channel("products-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, fetchProducts)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const searchProducts = products.filter((p) =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );

      const searchProfiles = async () => {
        const { data } = await db
          .from("profiles")
          .select("id, username, avatar_url")
          .ilike("username", `%${searchQuery}%`)
          .limit(5);

        setSearchResults({ products: searchProducts, profiles: data || [] });
      };

      searchProfiles();
    } else {
      setSearchResults({ products: [], profiles: [] });
    }
  }, [searchQuery, products]);

  const displayProducts = searchQuery ? searchResults.products : products;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-glow">
              My Vendors
            </h1>
            <Link to="/notifications">
              <Button size="icon" variant="ghost" className="relative hover:scale-110 transition-all duration-300 group">
                <Bell className="h-5 w-5 group-hover:rotate-12 transition-transform duration-300" />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-destructive animate-pulse group-hover:scale-125 transition-transform duration-300" />
              </Button>
            </Link>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Rechercher des produits ou des personnes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-secondary/50 border-border/50"
            />
            
            {searchQuery && (searchResults.products.length > 0 || searchResults.profiles.length > 0) && (
              <div className="absolute top-full mt-2 w-full bg-card border border-border rounded-lg shadow-lg max-h-96 overflow-y-auto z-50 animate-scale-in">
                {searchResults.profiles.length > 0 && (
                  <div className="p-2">
                    <p className="text-xs text-muted-foreground px-2 py-1">Profils</p>
                    {searchResults.profiles.map((profile) => (
                      <Link
                        key={profile.id}
                        to={`/profile/${profile.id}`}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-all duration-300 hover:scale-[1.02] group"
                        onClick={() => setSearchQuery("")}
                      >
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-sm font-semibold text-primary-foreground group-hover:scale-110 transition-transform duration-300">
                          {profile.username[0].toUpperCase()}
                        </div>
                        <span className="text-sm font-medium group-hover:text-primary transition-colors duration-300">@{profile.username}</span>
                      </Link>
                    ))}
                  </div>
                )}
                
                {searchResults.products.length > 0 && (
                  <div className="p-2 border-t border-border">
                    <p className="text-xs text-muted-foreground px-2 py-1">Produits</p>
                    {searchResults.products.slice(0, 5).map((product) => (
                      <Link
                        key={product.id}
                        to={`/product/${product.id}`}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-all duration-300 hover:scale-[1.02] group"
                        onClick={() => setSearchQuery("")}
                      >
                        <div className="h-8 w-8 rounded bg-secondary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          📦
                        </div>
                        <span className="text-sm group-hover:text-primary transition-colors duration-300">{product.title}</span>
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
        {/* Add Product Section */}
        <section>
          <Link to="/add-product">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/50 p-4 backdrop-blur-sm transition-all hover:bg-card hover:scale-[1.02] hover:shadow-lg duration-300 group">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary group-hover:scale-110 transition-transform duration-300">
                <Plus className="h-6 w-6 text-primary-foreground group-hover:rotate-90 transition-transform duration-300" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-primary group-hover:translate-x-1 transition-transform duration-300">Partager un lien de produit</h3>
                <p className="text-sm text-muted-foreground">Ajoutez un lien Taobao, CNFans...</p>
              </div>
            </div>
          </Link>
        </section>

        {/* Categories */}
        <section className="space-y-4">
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
          <h2 className="text-xl font-bold">Derniers produits</h2>
          <div className="space-y-4">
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
                />
              </div>
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
