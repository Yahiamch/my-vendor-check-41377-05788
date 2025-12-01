import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { navigateBack } from "@/utils/navigation";

export default function ComingSoon() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-card/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigateBack(navigate)}
            className="hover:bg-primary/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Free Coupons</h1>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-8 text-center animate-fade-in">
          {/* Animated Icon */}
          <div className="relative mx-auto w-32 h-32">
            <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent rounded-full blur-2xl opacity-50 animate-pulse" />
            <div className="relative flex items-center justify-center w-full h-full rounded-full bg-gradient-to-br from-primary to-accent shadow-2xl">
              <Sparkles className="h-16 w-16 text-primary-foreground animate-pulse" />
            </div>
          </div>

          {/* Title */}
          <div className="space-y-3">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
              Bientôt disponible !
            </h1>
            <p className="text-xl text-muted-foreground">
              Coming Soon
            </p>
          </div>

          {/* Description */}
          <div className="space-y-4 pt-4">
            <p className="text-base text-muted-foreground">
              Nous travaillons dur pour vous apporter les meilleurs coupons gratuits.
            </p>
            <p className="text-sm text-muted-foreground">
              Restez connecté pour ne rien manquer ! 🎁
            </p>
          </div>

          {/* Back Button */}
          <Button 
            onClick={() => navigate("/")}
            className="bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-lg hover:shadow-xl transition-all"
            size="lg"
          >
            Retour à l'accueil
          </Button>
        </div>
      </main>
    </div>
  );
}
