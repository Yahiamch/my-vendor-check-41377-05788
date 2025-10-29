import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ThumbsUp, ThumbsDown, ExternalLink, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface Product {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  product_url: string;
  platform: string;
  price: number | null;
  upvotes: number;
  downvotes: number;
  categories: { name: string } | null;
  profiles: { username: string } | null;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  profiles: { username: string } | null;
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;

      const { data, error } = await db
        .from("products")
        .select(`
          *,
          categories (name),
          profiles (username)
        `)
        .eq("id", id)
        .single();

      if (!error && data) {
        setProduct(data);
      } else {
        toast.error("Produit non trouvé");
        navigate("/");
      }
    };

    const fetchComments = async () => {
      if (!id) return;

      const { data } = await db
        .from("comments")
        .select(`
          *,
          profiles (username)
        `)
        .eq("product_id", id)
        .order("created_at", { ascending: false });

      if (data) {
        setComments(data);
      }
    };

    Promise.all([fetchProduct(), fetchComments()]).finally(() => setLoading(false));
  }, [id, navigate]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !id) return;

    setCommenting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté");
        return;
      }

      const { error } = await db.from("comments").insert({
        user_id: user.id,
        product_id: id,
        content: newComment,
      });

      if (error) throw error;

      // Refetch comments
      const { data } = await db
        .from("comments")
        .select(`
          *,
          profiles (username)
        `)
        .eq("product_id", id)
        .order("created_at", { ascending: false });

      if (data) {
        setComments(data);
      }

      setNewComment("");
      toast.success("Commentaire ajouté");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setCommenting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Détails du produit</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 p-4">
        <Card className="overflow-hidden border-border bg-card/80 backdrop-blur-sm">
          {product.image_url && (
            <div className="relative h-64 w-full bg-secondary">
              <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" />
            </div>
          )}
          <div className="space-y-4 p-6">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-bold">{product.title}</h2>
              {product.categories && (
                <Badge variant="secondary">{product.categories.name}</Badge>
              )}
            </div>
            {product.description && (
              <p className="text-muted-foreground">{product.description}</p>
            )}
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{product.platform}</Badge>
              {product.price && (
                <Badge variant="outline">{product.price} €</Badge>
              )}
            </div>
            {product.profiles && (
              <p className="text-sm text-muted-foreground">
                Partagé par @{product.profiles.username}
              </p>
            )}
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2" asChild>
                <a href={product.product_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  Voir le produit
                </a>
              </Button>
            </div>
            <div className="flex gap-4 border-t border-border pt-4">
              <div className="flex items-center gap-2">
                <ThumbsUp className="h-5 w-5 text-primary" />
                <span className="font-semibold">{product.upvotes}</span>
              </div>
              <div className="flex items-center gap-2">
                <ThumbsDown className="h-5 w-5 text-destructive" />
                <span className="font-semibold">{product.downvotes}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="border-border bg-card/80 p-6 backdrop-blur-sm">
          <h3 className="mb-4 flex items-center gap-2 text-xl font-bold">
            <MessageCircle className="h-5 w-5" />
            Commentaires ({comments.length})
          </h3>

          <form onSubmit={handleComment} className="mb-6 flex gap-2">
            <Input
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Ajouter un commentaire..."
              disabled={commenting}
            />
            <Button type="submit" size="icon" disabled={commenting || !newComment.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>

          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-center text-muted-foreground">Aucun commentaire pour l'instant</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="rounded-lg border border-border bg-secondary/50 p-4">
                  <p className="mb-1 text-sm font-semibold text-primary">
                    @{comment.profiles?.username || "Utilisateur"}
                  </p>
                  <p className="text-foreground">{comment.content}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {new Date(comment.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
