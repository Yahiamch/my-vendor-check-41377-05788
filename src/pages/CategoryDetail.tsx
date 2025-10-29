import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { ProductCard } from "@/components/ProductCard";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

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

export default function CategoryDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategoryAndProducts = async () => {
    if (!id) return;

    const [categoryRes, productsRes] = await Promise.all([
      db.from("categories").select("*").eq("id", id).single(),
      db
        .from("products")
        .select(`
          *,
          categories (name)
        `)
        .eq("category_id", id)
        .order("created_at", { ascending: false }),
    ]);

    if (!categoryRes.error && categoryRes.data) {
      setCategory(categoryRes.data);
    }

    if (!productsRes.error && productsRes.data) {
      setProducts(productsRes.data);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchCategoryAndProducts();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold">Catégorie introuvable</h1>
          <Button onClick={() => navigate(-1)}>Retour</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{category.icon || "📦"}</span>
            <h1 className="text-2xl font-bold">{category.name}</h1>
          </div>
          <div className="ml-auto rounded-full bg-primary/20 px-3 py-1 text-sm font-bold text-primary">
            {category.product_count} produit{category.product_count > 1 ? "s" : ""}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 p-4">
        {products.length === 0 ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <p className="text-muted-foreground">Aucun produit dans cette catégorie</p>
          </div>
        ) : (
          <div className="space-y-4">
            {products.map((product) => (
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
                onVoteUpdate={fetchCategoryAndProducts}
              />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
