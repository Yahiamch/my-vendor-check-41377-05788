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
    const hasSeenAnnouncement = localStorage.getItem("hasSeenAnnouncementV2");
    if (!hasSeenAnnouncement) {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem("hasSeenAnnouncementV2", "true");
    setOpen(false);
  };

  const handleDiscord = () => {
    window.open("https://discord.gg/WUkTzTWN23", "_blank");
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
            ✨ My Vendors - Version terminée
          </DialogTitle>
          <DialogDescription className="space-y-4 pt-4">
            <p className="text-base font-medium">
              Bienvenue dans My Vendors - La version finale est maintenant disponible !
            </p>
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-4 space-y-3 border border-primary/20">
              <p className="font-semibold flex items-center gap-2 text-foreground">
                <ExternalLink className="h-4 w-4" />
                Rejoignez notre Discord !
              </p>
              <p className="text-sm text-muted-foreground">
                Restez informé des nouveautés, donnez votre feedback et participez à la communauté.
              </p>
              <Button
                onClick={handleDiscord}
                variant="outline"
                className="w-full gap-2 border-primary/30 hover:bg-primary/10"
              >
                <ExternalLink className="h-4 w-4" />
                Ouvrir Discord
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Partagez l'app avec vos amis et profitez des nouvelles fonctionnalités !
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
