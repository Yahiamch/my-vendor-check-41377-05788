import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, Settings, Share2 } from "lucide-react";
import { toast } from "sonner";
import { ProductCard } from "@/components/ProductCard";
import { EditProfileDialog } from "@/components/EditProfileDialog";
import { OnboardingDialog } from "@/components/OnboardingDialog";
import { useTheme } from "@/contexts/ThemeContext";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Moon, Sun } from "lucide-react";

interface Profile {
  username: string;
  bio: string | null;
  avatar_url: string | null;
  onboarding_completed: boolean;
}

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
  is_repost?: boolean;
  repost_date?: string;
}

export default function Profile() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Déconnexion réussie");
    navigate("/auth");
  };

  const handleProfileUpdated = () => {
    fetchProfile();
  };

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }

    const { data: profileData } = await db
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileData) {
      setProfile(profileData);
      if (!profileData.onboarding_completed) {
        setShowOnboarding(true);
      }
    }

    // Fetch user's own products
    const { data: ownProducts } = await db
      .from("products")
      .select(`
        *,
        categories (name)
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    // Fetch user's reposts
    const { data: repostsData } = await db
      .from("reposts")
      .select(`
        created_at,
        original_product_id,
        products!reposts_original_product_id_fkey (
          id,
          title,
          description,
          image_url,
          product_url,
          platform,
          upvotes,
          downvotes,
          categories (name)
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    // Combine and sort by date
    const allProducts = [
      ...(ownProducts || []),
      ...(repostsData?.map(r => ({
        ...r.products,
        is_repost: true,
        repost_date: r.created_at
      })) || [])
    ].sort((a, b) => {
      const dateA = a.is_repost ? new Date(a.repost_date).getTime() : new Date(a.created_at).getTime();
      const dateB = b.is_repost ? new Date(b.repost_date).getTime() : new Date(b.created_at).getTime();
      return dateB - dateA;
    });

    const productsData = allProducts;

    if (productsData) {
      setProducts(productsData);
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
    <div className="min-h-screen bg-background pb-24 animate-fade-in">
      {/* Header with Share icon */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/30 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-end px-4 py-4">
          <Button 
            variant="ghost" 
            size="icon"
            className="hover:bg-secondary/50 hover:scale-110 transition-all duration-300"
          >
            <Share2 className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-6">
        {/* Profile Section */}
        <div className="flex flex-col items-center space-y-4 animate-slide-up">
          {/* Avatar with gradient border */}
          <div className="relative group">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-primary blur-md opacity-50 animate-glow group-hover:opacity-80 transition-opacity duration-300" />
            <Avatar className="relative h-24 w-24 border-4 border-background shadow-glow group-hover:scale-105 transition-transform duration-300">
              <AvatarImage src={profile?.avatar_url || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-3xl text-primary-foreground">
                {profile?.username?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Username */}
          <div className="text-center">
            <h2 className="text-2xl font-bold">{profile?.username || "Utilisateur"}</h2>
            <p className="text-sm text-muted-foreground">@{profile?.username?.toLowerCase() || "user"}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 w-full max-w-sm">
            <Button 
              variant="secondary"
              className="flex-1 bg-secondary/80 hover:bg-secondary border border-border backdrop-blur-sm transition-all hover:scale-[1.05] hover:shadow-lg duration-300"
              onClick={() => setEditDialogOpen(true)}
            >
              Modifier
            </Button>
            <Button 
              variant="secondary"
              className="flex-1 bg-secondary/80 hover:bg-secondary border border-border backdrop-blur-sm transition-all hover:scale-[1.05] hover:shadow-lg duration-300"
              onClick={() => setShowSettings(!showSettings)}
            >
              {showSettings ? "Profil" : "Paramètres"}
            </Button>
          </div>

          {/* Premium Button */}
          <Button 
            className="w-full max-w-sm bg-primary hover:bg-primary/90 shadow-button transition-all hover:shadow-[0_8px_40px_hsl(240_100%_60%/0.6)] hover:scale-[1.05] duration-300 group"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
            Se déconnecter
          </Button>

          {/* Bio */}
          {profile?.bio && (
            <p className="text-center text-sm text-muted-foreground max-w-sm px-4">
              {profile.bio}
            </p>
          )}

          {/* Stats */}
          <div className="flex gap-8 pt-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{products.length}</p>
              <p className="text-xs text-muted-foreground">Liens</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">0</p>
              <p className="text-xs text-muted-foreground">Abonnés</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">0</p>
              <p className="text-xs text-muted-foreground">Abonnements</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">0</p>
              <p className="text-xs text-muted-foreground">Vues</p>
            </div>
          </div>
        </div>

        {/* Settings Section */}
        {showSettings ? (
          <section className="space-y-4 pt-6 animate-fade-in">
            <h3 className="text-xl font-bold px-1">Paramètres</h3>
            
            {/* Appearance */}
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 space-y-4">
              <h4 className="font-semibold">Apparence</h4>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {theme === "dark" ? (
                    <Moon className="h-5 w-5 text-primary" />
                  ) : (
                    <Sun className="h-5 w-5 text-primary" />
                  )}
                  <div>
                    <Label htmlFor="theme-toggle" className="text-base font-medium">
                      Mode {theme === "dark" ? "sombre" : "clair"}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Basculer entre les thèmes
                    </p>
                  </div>
                </div>
                <Switch
                  id="theme-toggle"
                  checked={theme === "dark"}
                  onCheckedChange={toggleTheme}
                />
              </div>
            </div>

            {/* Account */}
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 space-y-4">
              <h4 className="font-semibold">Compte</h4>
              <Button
                variant="destructive"
                className="w-full gap-2"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                Se déconnecter
              </Button>
            </div>

            {/* Legal */}
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 space-y-3">
              <h4 className="font-semibold">Légal</h4>
              <button className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-left">
                Conditions d'utilisation
              </button>
              <Separator />
              <button className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-left">
                Politique de confidentialité
              </button>
              <Separator />
              <button className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-left">
                Mentions légales
              </button>
            </div>

            {/* App Info */}
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6">
              <div className="text-center text-sm text-muted-foreground">
                <p>My Vendors v1.0</p>
                <p className="mt-1">© 2025 Tous droits réservés</p>
              </div>
            </div>
          </section>
        ) : (
          /* Products Section */
          <section className="space-y-4 pt-6">
          <h3 className="text-xl font-bold px-1">Mes liens partagés</h3>
          {products.length === 0 ? (
            <Card className="p-12 text-center bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-muted-foreground">Aucun lien partagé pour le moment</p>
            </Card>
          ) : (
            <div className="space-y-3">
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
                    isRepost={product.is_repost}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
        )}
      </main>

      <OnboardingDialog
        open={showOnboarding}
        onComplete={() => {
          setShowOnboarding(false);
          fetchProfile();
        }}
      />

      <EditProfileDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        profile={{
          username: profile?.username || "",
          bio: profile?.bio || null,
          avatar_url: profile?.avatar_url || null,
        }}
        onProfileUpdated={handleProfileUpdated}
      />

      <BottomNav />
    </div>
  );
}
