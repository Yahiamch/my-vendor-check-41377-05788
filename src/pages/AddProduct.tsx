import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Sparkles } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { productTitleSchema, productDescriptionSchema, urlSchema, validateAndSanitize } from "@/utils/validation";
import { navigateBack } from "@/utils/navigation";
import { AdBannerScript } from "@/components/AdBannerScript";

interface Category {
  id: string;
  name: string;
}

const PLATFORMS = [
  "kakobuy", "mulebuy", "hipobuy", "eastmallbuy", "gtbuy", "oopbuy",
  "tigbuy", "rizzitgo", "pingubuy", "pantherbuy", "hoobuy", "cnfans",
  "acbuy", "ootdbuy", "allchinabuy", "ponybuy", "cssbuy", "orientdig",
  "bbdbuy", "npbuy", "joyagoo", "sugargoo", "lovegobuy", "superbuy",
  "basetao", "hubbuycn", "Taobao", "1688", "Weidian", "Yupoo",
  "Pandabuy", "Wegobuy", "DHgate", "AliExpress", "Tmall", "JD.com", "Autre"
];

export default function AddProduct() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    productUrl: "",
    platform: "",
    categoryId: "",
    price: "",
    imageUrl: "",
  });
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await db.from("categories").select("*").order("name");
      if (data) setCategories(data);
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté");
        navigate("/auth");
        return;
      }

      // Validate inputs
      const titleResult = validateAndSanitize(productTitleSchema, formData.title);
      if (!titleResult.success) {
        toast.error('error' in titleResult ? titleResult.error : 'Erreur de validation');
        setLoading(false);
        return;
      }

      if (formData.description) {
        const descResult = validateAndSanitize(productDescriptionSchema, formData.description);
        if (!descResult.success) {
          toast.error('error' in descResult ? descResult.error : 'Erreur de validation');
          setLoading(false);
          return;
        }
      }

      const urlResult = validateAndSanitize(urlSchema, formData.productUrl);
      if (!urlResult.success) {
        toast.error('error' in urlResult ? urlResult.error : 'Erreur de validation');
        setLoading(false);
        return;
      }

      if (formData.price && (parseFloat(formData.price) < 0 || parseFloat(formData.price) > 999999)) {
        toast.error("Le prix doit être entre 0 et 999999€");
        setLoading(false);
        return;
      }

      const { error } = await db.from("products").insert({
        user_id: user.id,
        title: formData.title,
        description: formData.description || null,
        product_url: formData.productUrl,
        platform: formData.platform,
        category_id: formData.categoryId || null,
        price: formData.price ? parseFloat(formData.price) : null,
        image_url: formData.imageUrl || null,
        additional_images: additionalImages.filter(Boolean),
      });

      if (error) throw error;

      toast.success("Produit ajouté avec succès !");
      navigate("/");
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de l'ajout");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigateBack(navigate)}
            className="hover:bg-primary/10 transition-colors duration-300"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            Ajouter un produit
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4 pb-24">
        <Card className="border-border bg-card/80 backdrop-blur-lg shadow-lg hover:shadow-xl transition-all">
          <div className="p-6 space-y-8">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-foreground">Informations du produit</h2>
              <p className="text-sm text-muted-foreground">
                Partagez votre trouvaille avec la communauté
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Image Upload */}
              <div className="space-y-2">
                <Label>Image principale du produit *</Label>
                <ImageUpload
                  currentImage={formData.imageUrl}
                  onImageUploaded={(url) => setFormData({ ...formData, imageUrl: url })}
                />
              </div>

              {/* Additional Images */}
              <div className="space-y-2">
                <Label>Images supplémentaires (max 10)</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((index) => (
                    <ImageUpload
                      key={index}
                      currentImage={additionalImages[index] || ""}
                      onImageUploaded={(url) => {
                        const newImages = [...additionalImages];
                        if (url) {
                          newImages[index] = url;
                        } else {
                          newImages.splice(index, 1);
                        }
                        setAdditionalImages(newImages);
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Titre *</Label>
                <Input
                  id="title"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ex: Nike Air Jordan 1 Retro High..."
                  className="bg-background/50 backdrop-blur-sm border-border focus:border-primary transition-colors"
                />
              </div>

              {/* URL */}
              <div className="space-y-2">
                <Label htmlFor="productUrl">Lien du produit *</Label>
                <Input
                  id="productUrl"
                  type="url"
                  required
                  value={formData.productUrl}
                  onChange={(e) => setFormData({ ...formData, productUrl: e.target.value })}
                  placeholder="https://..."
                  className="bg-background/50 backdrop-blur-sm border-border focus:border-primary transition-colors"
                />
              </div>

              {/* Platform Select */}
              <div className="space-y-2">
                <Label htmlFor="platform">Plateforme *</Label>
                <Select 
                  value={formData.platform} 
                  onValueChange={(value) => setFormData({ ...formData, platform: value })}
                  required
                >
                  <SelectTrigger className="bg-background/50 backdrop-blur-sm border-border">
                    <SelectValue placeholder="Sélectionner une plateforme" />
                  </SelectTrigger>
                  <SelectContent className="bg-card/95 backdrop-blur-xl border-border">
                    {PLATFORMS.map((platform) => (
                      <SelectItem 
                        key={platform} 
                        value={platform}
                        className="hover:bg-primary/10 focus:bg-primary/10"
                      >
                        {platform}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">Catégorie</Label>
                <Select 
                  value={formData.categoryId} 
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                >
                  <SelectTrigger className="bg-background/50 backdrop-blur-sm border-border">
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent className="bg-card/95 backdrop-blur-xl border-border">
                    {categories.map((cat) => (
                      <SelectItem 
                        key={cat.id} 
                        value={cat.id}
                        className="hover:bg-primary/10 focus:bg-primary/10"
                      >
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price */}
              <div className="space-y-2">
                <Label htmlFor="price">Prix (optionnel)</Label>
                <div className="relative">
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="29.99"
                    className="bg-background/50 backdrop-blur-sm border-border focus:border-primary transition-colors pr-8"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">€</span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description & Avis</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Partagez votre avis sur ce produit, sa qualité, le délai de livraison..."
                  rows={5}
                  className="bg-background/50 backdrop-blur-sm border-border focus:border-primary transition-colors resize-none"
                />
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all disabled:opacity-50" 
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    <span>Ajout en cours...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    <span>Publier le produit</span>
                  </div>
                )}
              </Button>
            </form>
          </div>
        </Card>

        {/* Ad Banner */}
        <AdBannerScript />
      </main>
    </div>
  );
}
