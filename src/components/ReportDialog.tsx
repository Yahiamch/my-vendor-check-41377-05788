import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Flag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ReportDialogProps {
  reportedUserId?: string;
  reportedProductId?: string;
  trigger?: React.ReactNode;
}

const REPORT_REASONS = [
  { value: "scam", label: "Arnaque / Scam" },
  { value: "bad_quality", label: "Mauvaise qualité de produit" },
  { value: "spam", label: "Spam" },
  { value: "inappropriate", label: "Contenu inapproprié" },
  { value: "fake", label: "Faux produit / Contrefaçon" },
  { value: "other", label: "Autre" },
];

export function ReportDialog({ reportedUserId, reportedProductId, trigger }: ReportDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    const { data: { user } } = await db.auth.getUser();
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour signaler",
        variant: "destructive",
      });
      return;
    }

    if (!reason) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner une raison",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const reasonLabel = REPORT_REASONS.find((r) => r.value === reason)?.label || reason;
    const fullReason = details ? `${reasonLabel}: ${details}` : reasonLabel;

    const { error } = await db.from("reports").insert({
      reporter_id: user.id,
      reported_user_id: reportedUserId || null,
      reported_product_id: reportedProductId || null,
      reason: fullReason,
      status: "pending",
    });

    if (!error) {
      toast({
        title: "Signalement envoyé",
        description: "Merci, notre équipe va examiner ce signalement",
      });
      setOpen(false);
      setReason("");
      setDetails("");
    } else {
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer le signalement",
        variant: "destructive",
      });
    }

    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm" className="gap-2">
            <Flag className="h-4 w-4" />
            Signaler
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="bg-card/95 backdrop-blur-xl border-border/50">
        <DialogHeader>
          <DialogTitle>Signaler {reportedUserId ? "un utilisateur" : "un post"}</DialogTitle>
          <DialogDescription>
            Aidez-nous à maintenir une communauté saine en signalant les contenus problématiques.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <Label>Raison du signalement *</Label>
            <RadioGroup value={reason} onValueChange={setReason}>
              {REPORT_REASONS.map((r) => (
                <div key={r.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={r.value} id={r.value} />
                  <Label htmlFor={r.value} className="font-normal cursor-pointer">
                    {r.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="details">Détails (optionnel)</Label>
            <Textarea
              id="details"
              placeholder="Ajoutez des détails supplémentaires..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="bg-background/50"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={loading || !reason}>
            {loading ? "Envoi..." : "Envoyer"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
