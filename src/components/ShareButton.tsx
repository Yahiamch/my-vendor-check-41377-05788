import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Share2, Link2, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ShareButtonProps {
  url: string;
  title: string;
  text?: string;
}

export function ShareButton({ url, title, text }: ShareButtonProps) {
  const { toast } = useToast();
  const fullUrl = `${window.location.origin}${url}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(fullUrl);
    toast({
      title: "Lien copié !",
      description: "Le lien a été copié dans le presse-papier",
    });
  };

  const shareViaWhatsApp = () => {
    const message = `${title}${text ? ` - ${text}` : ""}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message + " " + fullUrl)}`;
    window.open(whatsappUrl, "_blank");
  };

  const shareViaNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: text || title,
          url: fullUrl,
        });
      } catch (error) {
        console.log("Share cancelled");
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-card/95 backdrop-blur-xl border-border/50">
        <DropdownMenuItem onClick={copyToClipboard} className="gap-2 cursor-pointer">
          <Link2 className="h-4 w-4" />
          Copier le lien
        </DropdownMenuItem>
        <DropdownMenuItem onClick={shareViaWhatsApp} className="gap-2 cursor-pointer">
          <MessageCircle className="h-4 w-4" />
          Partager sur WhatsApp
        </DropdownMenuItem>
        {navigator.share && (
          <DropdownMenuItem onClick={shareViaNative} className="gap-2 cursor-pointer">
            <Share2 className="h-4 w-4" />
            Partager...
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
