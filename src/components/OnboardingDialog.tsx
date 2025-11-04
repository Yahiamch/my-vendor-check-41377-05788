import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ImageUpload";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { toast } from "sonner";
import { X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usernameSchema, bioSchema, productTitleSchema, urlSchema, validateAndSanitize } from "@/utils/validation";

interface OnboardingDialogProps {
  open: boolean;
  onComplete: () => void;
}

export function OnboardingDialog({ open, onComplete }: OnboardingDialogProps) {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [productTitle, setProductTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleStep1 = async () => {
    // Validate username
    const usernameResult = validateAndSanitize(usernameSchema, username);
    if (!usernameResult.success) {
      toast.error('error' in usernameResult ? usernameResult.error : 'Erreur de validation');
      return;
    }

    // Validate bio if provided
    if (bio) {
      const bioResult = validateAndSanitize(bioSchema, bio);
      if (!bioResult.success) {
        toast.error('error' in bioResult ? bioResult.error : 'Erreur de validation');
        return;
      }
    }

    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await db
      .from("profiles")
      .update({ username: usernameResult.data, bio: bio || null, avatar_url: avatarUrl })
      .eq("id", user.id);

    if (error) {
      toast.error("Erreur lors de la mise à jour du profil");
      setLoading(false);
      return;
    }

    // Create welcome notification
    await db.from("notifications").insert({
      user_id: user.id,
      type: "welcome",
      title: "Bienvenue sur My Vendors ! 🎉",
      message: "Votre compte a été créé avec succès. Commencez à partager vos liens préférés !"
    });

    setLoading(false);
    setStep(2);
  };

  const handleStep2 = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    if (productUrl && productTitle) {
      // Validate product inputs
      const titleResult = validateAndSanitize(productTitleSchema, productTitle);
      if (!titleResult.success) {
        toast.error('error' in titleResult ? titleResult.error : 'Erreur de validation');
        setLoading(false);
        return;
      }

      const urlResult = validateAndSanitize(urlSchema, productUrl);
      if (!urlResult.success) {
        toast.error('error' in urlResult ? urlResult.error : 'Erreur de validation');
        setLoading(false);
        return;
      }

      const { error } = await db.from("products").insert({
        user_id: user.id,
        product_url: urlResult.data,
        title: titleResult.data,
        platform: "Autre"
      });

      if (error) {
        toast.error("Erreur lors de l'ajout du produit");
        setLoading(false);
        return;
      }
    }

    await db
      .from("profiles")
      .update({ onboarding_completed: true })
      .eq("id", user.id);

    setLoading(false);
    toast.success("Profil configuré avec succès !");
    onComplete();
  };

  const skipStep2 = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await db
      .from("profiles")
      .update({ onboarding_completed: true })
      .eq("id", user.id);

    onComplete();
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md border-border bg-card/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            {step === 1 ? "Bienvenue sur My Vendors ! 🎉" : "Partagez votre premier lien"}
          </DialogTitle>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-4 animate-fade-in">
            <div className="space-y-2">
              <Label htmlFor="username">Nom d'utilisateur *</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="votre_pseudo"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Biographie</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Parlez-nous de vous..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Photo de profil</Label>
              <ImageUpload
                currentImage={avatarUrl}
                onImageUploaded={(url) => setAvatarUrl(url)}
              />
            </div>

            <Button
              className="w-full bg-primary hover:bg-primary/90 shadow-button transition-all hover:scale-[1.02]"
              onClick={handleStep1}
              disabled={loading}
            >
              Continuer
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-4"
              onClick={skipStep2}
            >
              <X className="h-4 w-4" />
            </Button>

            <div className="space-y-2">
              <Label htmlFor="productTitle">Titre du produit</Label>
              <Input
                id="productTitle"
                value={productTitle}
                onChange={(e) => setProductTitle(e.target.value)}
                placeholder="Nike Air Max 1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="productUrl">Lien du produit</Label>
              <Input
                id="productUrl"
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={skipStep2}
              >
                Passer
              </Button>
              <Button
                className="flex-1 bg-primary hover:bg-primary/90"
                onClick={handleStep2}
                disabled={loading || !productTitle || !productUrl}
              >
                Ajouter
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
