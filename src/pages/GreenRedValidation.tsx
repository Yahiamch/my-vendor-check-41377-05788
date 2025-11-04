import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, ThumbsUp, ThumbsDown } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { urlSchema, validateAndSanitize } from "@/utils/validation";
import { z } from "zod";

interface Validation {
  id: string;
  product_url: string;
  question: string;
  green_votes: number;
  red_votes: number;
  profiles: { username: string } | null;
  created_at: string;
}

export default function GreenRedValidation() {
  const navigate = useNavigate();
  const [validations, setValidations] = useState<Validation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    productUrl: "",
    question: "",
  });

  useEffect(() => {
    fetchValidations();
  }, []);

  const fetchValidations = async () => {
    const { data } = await db
      .from("green_red_validations")
      .select(`
        *,
        profiles (username)
      `)
      .order("created_at", { ascending: false });

    if (data) {
      setValidations(data);
    }
    setLoading(false);
  };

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

      // Validate URL
      const urlResult = validateAndSanitize(urlSchema, formData.productUrl);
      if (!urlResult.success) {
        toast.error('error' in urlResult ? urlResult.error : 'Erreur de validation');
        setLoading(false);
        return;
      }

      // Validate question
      const questionSchema = z.string().trim().min(10, { message: "La question doit contenir au moins 10 caractères" }).max(500, { message: "La question doit contenir moins de 500 caractères" });
      const questionResult = validateAndSanitize(questionSchema, formData.question);
      if (!questionResult.success) {
        toast.error('error' in questionResult ? questionResult.error : 'Erreur de validation');
        setLoading(false);
        return;
      }

      const { error } = await db.from("green_red_validations").insert({
        user_id: user.id,
        product_url: formData.productUrl,
        question: formData.question,
      });

      if (error) throw error;

      toast.success("Validation créée !");
      setFormData({ productUrl: "", question: "" });
      setShowForm(false);
      fetchValidations();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (validationId: string, voteType: "green" | "red") => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté");
        return;
      }

      const { error } = await db.from("validation_votes").upsert({
        user_id: user.id,
        validation_id: validationId,
        vote_type: voteType,
      });

      if (error) throw error;
      toast.success(voteType === "green" ? "Vote Green !" : "Vote Red !");
      fetchValidations();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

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
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold">Validation Communauté</h1>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? "Annuler" : "Nouveau"}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 p-4">
        {showForm && (
          <Card className="border-border bg-card/80 p-6 backdrop-blur-sm">
            <h2 className="mb-4 text-xl font-bold">Demander une validation</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="productUrl">URL du produit</Label>
                <Input
                  id="productUrl"
                  type="url"
                  required
                  value={formData.productUrl}
                  onChange={(e) => setFormData({ ...formData, productUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="question">Question</Label>
                <Textarea
                  id="question"
                  required
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="Cet achat est-ce green ou red? Validation."
                  rows={3}
                />
              </div>
              <Button type="submit" className="w-full">
                Créer la validation
              </Button>
            </form>
          </Card>
        )}

        <div className="space-y-4">
          {validations.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Aucune validation pour l'instant</p>
            </Card>
          ) : (
            validations.map((validation) => {
              const total = validation.green_votes + validation.red_votes;
              const greenPercent = total > 0 ? (validation.green_votes / total) * 100 : 0;
              const redPercent = total > 0 ? (validation.red_votes / total) * 100 : 0;

              return (
                <Card key={validation.id} className="border-border bg-card/80 p-6 backdrop-blur-sm">
                  <div className="mb-4">
                    <p className="mb-2 text-sm font-semibold text-primary">
                      @{validation.profiles?.username || "Utilisateur"}
                    </p>
                    <h3 className="mb-2 text-lg font-bold">{validation.question}</h3>
                    <a
                      href={validation.product_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-muted-foreground hover:underline"
                    >
                      {validation.product_url}
                    </a>
                  </div>

                  <div className="mb-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-primary">Green: {greenPercent.toFixed(0)}%</span>
                      <span className="text-destructive">Red: {redPercent.toFixed(0)}%</span>
                    </div>
                    <div className="flex h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="bg-primary transition-all"
                        style={{ width: `${greenPercent}%` }}
                      />
                      <div
                        className="bg-destructive transition-all"
                        style={{ width: `${redPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="default"
                      className="flex-1 gap-2"
                      onClick={() => handleVote(validation.id, "green")}
                    >
                      <ThumbsUp className="h-4 w-4" />
                      Green ({validation.green_votes})
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1 gap-2"
                      onClick={() => handleVote(validation.id, "red")}
                    >
                      <ThumbsDown className="h-4 w-4" />
                      Red ({validation.red_votes})
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
