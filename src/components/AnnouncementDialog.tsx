import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Share2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export function AnnouncementDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hasSeenAnnouncement = localStorage.getItem("hasSeenAnnouncement");
    if (!hasSeenAnnouncement) {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem("hasSeenAnnouncement", "true");
    setOpen(false);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "My Vendors",
        text: "Découvre My Vendors - La nouvelle app pour partager tes trouvailles shopping !",
        url: window.location.origin,
      });
    } else {
      navigator.clipboard.writeText(window.location.origin);
      toast.success("Lien copié dans le presse-papier !");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-primary/20">
        <DialogHeader>
          <DialogTitle className="text-2xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            🎉 Nouvelle Version Bientôt !
          </DialogTitle>
          <DialogDescription className="space-y-4 pt-4">
            <p className="text-base">
              Une toute nouvelle version de My Vendors arrive bientôt avec plein de nouvelles fonctionnalités !
            </p>
            <div className="bg-primary/10 rounded-lg p-4 space-y-2">
              <p className="font-semibold flex items-center gap-2">
                <ExternalLink className="h-4 w-4" />
                Rejoignez notre Discord !
              </p>
              <p className="text-sm text-muted-foreground">
                Restez informé des nouveautés et participez à la communauté.
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              En attendant, partagez l'app avec vos amis pour ne rien manquer !
            </p>
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <Button
            onClick={handleShare}
            className="flex-1 gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
          >
            <Share2 className="h-4 w-4" />
            Partager l'app
          </Button>
          <Button onClick={handleClose} variant="outline" className="flex-1">
            J'ai compris
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
