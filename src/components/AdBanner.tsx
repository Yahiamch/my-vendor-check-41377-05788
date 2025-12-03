import { Gift, Sparkles } from "lucide-react";

export function AdBanner() {
  return (
    <a href="https://bbdbuy.com/wap/#/pages/user/register?query=%7B%22inviter%22%3A%22T2JzaWRpYW4%3D%22%7D" target="_blank" rel="noopener noreferrer">
      <div className="relative group overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-primary/20 via-accent/20 to-primary/20 backdrop-blur-xl p-6 transition-all hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 duration-300 cursor-pointer">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 blur-2xl opacity-50 animate-pulse" />
        
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        
        {/* Content */}
        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent shadow-lg group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
            <Gift className="h-7 w-7 text-primary-foreground" />
          </div>
          
          <div className="flex-1">
            <h3 className="font-bold text-lg flex items-center gap-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent group-hover:translate-x-1 transition-transform duration-300">
              <Sparkles className="h-5 w-5 text-primary animate-pulse" />
              Free Coupons !
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              S'inscrire en cliquant ici
            </p>
          </div>
          
          <div className="text-4xl group-hover:scale-125 transition-transform duration-300">
            🎁
          </div>
        </div>
      </div>
    </a>
  );
}
