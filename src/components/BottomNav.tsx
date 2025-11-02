import { Home, Compass, Plus, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const location = useLocation();

  const links = [
    { to: "/", icon: Home, label: "Accueil", tutorial: "" },
    { to: "/discover", icon: Compass, label: "Découvrir", tutorial: "" },
    { to: "/add-product", icon: Plus, label: "Ajouter", tutorial: "" },
    { to: "/profile", icon: User, label: "Profil", tutorial: "profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-card/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-full items-center justify-around px-4 py-3">
        {links.map(({ to, icon: Icon, label, tutorial }) => {
          const isActive = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              data-tutorial={tutorial}
              className={cn(
                "flex flex-col items-center gap-1.5 transition-all duration-300 ease-out group",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className={cn(
                "p-2.5 rounded-2xl transition-all duration-300 ease-out",
                isActive && "bg-primary/10 shadow-[0_0_20px_rgba(var(--primary),0.15)]",
                !isActive && "hover:bg-primary/5 group-hover:scale-105"
              )}>
                <Icon className={cn(
                  "h-5 w-5 transition-transform duration-300 ease-out",
                  !isActive && "group-hover:scale-110"
                )} />
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-all duration-300",
                isActive && "font-semibold"
              )}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
