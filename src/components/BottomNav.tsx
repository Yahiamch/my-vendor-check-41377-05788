import { Home, CheckCircle2, Plus, User, Settings } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const location = useLocation();

  const links = [
    { to: "/", icon: Home, label: "Accueil" },
    { to: "/validation", icon: CheckCircle2, label: "Validation" },
    { to: "/add-product", icon: Plus, label: "Ajouter" },
    { to: "/profile", icon: User, label: "Profil" },
    { to: "/settings", icon: Settings, label: "Réglages" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-lg">
      <div className="mx-auto flex max-w-full items-center justify-around px-2 py-3">
        {links.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex flex-col items-center gap-1 transition-all duration-300 active:scale-90",
                isActive 
                  ? "text-primary scale-110" 
                  : "text-muted-foreground hover:text-foreground hover:scale-110"
              )}
            >
              <div className={cn(
                "p-2 rounded-xl transition-all duration-300",
                isActive && "bg-primary/10 shadow-glow",
                !isActive && "hover:bg-primary/5"
              )}>
                <Icon className={cn(
                  "h-5 w-5 transition-all duration-300",
                  isActive && "animate-bounce",
                  !isActive && "hover:scale-110"
                )} />
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-all duration-300",
                isActive && "font-bold"
              )}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
