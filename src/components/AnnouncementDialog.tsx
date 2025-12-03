import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Coins, ExternalLink } from "lucide-react";

export function AnnouncementDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hasSeenAnnouncement = localStorage.getItem("hasSeenAnnouncementV3");
    if (!hasSeenAnnouncement) {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem("hasSeenAnnouncementV3", "true");
    setOpen(false);
  };

  const handleDiscord = () => {
    window.open("https://discord.gg/WUkTzTWN23", "_blank");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-primary/20">
        <DialogHeader>
          <DialogTitle className="text-2xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            💰 Monétisation bientôt disponible !
          </DialogTitle>
          <DialogDescription className="space-y-4 pt-4">
            <p className="text-base font-medium">
              Un système de monétisation arrive bientôt pour vos posts !
            </p>
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-4 space-y-3 border border-primary/20">
              <p className="font-semibold flex items-center gap-2 text-foreground">
                <Coins className="h-4 w-4" />
                Gagnez de l'argent avec vos partages
              </p>
              <p className="text-sm text-muted-foreground">
                Bientôt vous pourrez monétiser vos liens et gagner des commissions sur chaque vente générée.
              </p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-4 space-y-3 border border-border">
              <p className="font-semibold flex items-center gap-2 text-foreground">
                <ExternalLink className="h-4 w-4" />
                Rejoignez notre Discord !
              </p>
              <p className="text-sm text-muted-foreground">
                Restez informé des nouveautés et soyez les premiers à profiter de la monétisation.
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
          </DialogDescription>
        </DialogHeader>
        <Button onClick={handleClose} className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90">
          J'ai compris
        </Button>
      </DialogContent>
    </Dialog>
  );
}
