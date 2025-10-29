import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

interface CategoryCardProps {
  id: string;
  name: string;
  icon: string;
  count: number;
}

export function CategoryCard({ id, name, icon, count }: CategoryCardProps) {
  return (
    <Link to={`/category/${id}`}>
      <Card className="group relative overflow-hidden border-border bg-card/80 backdrop-blur-sm transition-all hover:scale-[1.08] hover:shadow-glow duration-300 active:scale-95">
        <div className="flex min-h-[140px] flex-col items-center justify-center gap-2 p-6">
          <div className="text-4xl transition-all duration-300 group-hover:scale-125 group-hover:rotate-12">{icon}</div>
          <h3 className="text-center font-semibold text-foreground group-hover:text-primary transition-colors duration-300">{name}</h3>
          <div className="absolute right-2 top-2 transition-all duration-300 group-hover:scale-110">
            <div className="rounded-full bg-primary/20 px-3 py-1 text-sm font-bold text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
              {count}
            </div>
          </div>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:h-2" />
      </Card>
    </Link>
  );
}
