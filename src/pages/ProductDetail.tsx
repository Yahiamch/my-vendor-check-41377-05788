import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ThumbsUp, ThumbsDown, ExternalLink, MessageCircle, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { commentSchema, validateAndSanitize } from "@/utils/validation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Product {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  additional_images: string[] | null;
  product_url: string;
  platform: string;
  price: number | null;
  upvotes: number;
  downvotes: number;
  user_id: string;
  categories: { name: string } | null;
  profiles: { username: string } | null;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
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
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'product' | 'comment', id: string } | null>(null);

  useEffect(() => {
    checkUserRole();
    fetchProduct();
    fetchComments();
  }, [id, navigate]);

  const checkUserRole = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setCurrentUserId(user.id);
      const { data: roles } = await db
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      
      setIsAdmin(roles?.some((r: any) => r.role === "admin") || false);
    }
  };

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
    setLoading(false);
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

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !id) return;

    // Validate comment content
    const commentResult = validateAndSanitize(commentSchema, newComment);
    if (!commentResult.success) {
      toast.error('error' in commentResult ? commentResult.error : 'Erreur de validation');
      return;
    }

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

      fetchComments();
      setNewComment("");
      toast.success("Commentaire ajouté");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setCommenting(false);
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;

    try {
      if (itemToDelete.type === 'product') {
        const { error } = await db.from("products").delete().eq("id", itemToDelete.id);
        if (error) throw error;
        toast.success("Produit supprimé");
        navigate("/");
      } else {
        const { error } = await db.from("comments").delete().eq("id", itemToDelete.id);
        if (error) throw error;
        toast.success("Commentaire supprimé");
        fetchComments();
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const canDeleteProduct = () => {
    return currentUserId && (product?.user_id === currentUserId || isAdmin);
  };

  const canDeleteComment = (comment: Comment) => {
    return currentUserId && (comment.user_id === currentUserId || isAdmin);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!product) return null;

  const allImages = [
    product.image_url,
    ...(product.additional_images || [])
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Détails du produit</h1>
          {canDeleteProduct() && (
            <Button
              variant="ghost"
              size="icon"
              className="ml-auto text-destructive"
              onClick={() => {
                setItemToDelete({ type: 'product', id: product.id });
                setDeleteDialogOpen(true);
              }}
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 p-4">
        <Card className="overflow-hidden border-border bg-card/80 backdrop-blur-sm">
          {allImages.length > 0 && (
            <div className="grid grid-cols-2 gap-2 p-2">
              {allImages.map((img, idx) => (
                <div key={idx} className={`relative ${idx === 0 && allImages.length === 1 ? 'col-span-2' : ''} ${idx === 0 && allImages.length > 1 ? 'col-span-2 h-64' : 'h-48'} bg-secondary rounded-lg overflow-hidden`}>
                  <img src={img as string} alt={`${product.title} ${idx + 1}`} className="h-full w-full object-cover" />
                </div>
              ))}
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
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="mb-1 text-sm font-semibold text-primary">
                        @{comment.profiles?.username || "Utilisateur"}
                      </p>
                      <p className="text-foreground">{comment.content}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {new Date(comment.created_at).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                    {canDeleteComment(comment) && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => {
                          setItemToDelete({ type: 'comment', id: comment.id });
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </main>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce {itemToDelete?.type === 'product' ? 'produit' : 'commentaire'} ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}