import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Home, Search, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      {/* Animated blur circles */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse delay-1000" />
      
      <div className="relative z-10 text-center px-4 animate-fade-in">
        <div className="mb-8 inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20 shadow-lg transition-all duration-500 hover:scale-110 hover:shadow-2xl hover:shadow-primary/20">
          <Search className="w-12 h-12 text-primary animate-pulse" />
        </div>
        
        <h1 className="mb-4 text-7xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-slide-up">
          404
        </h1>
        
        <p className="mb-2 text-2xl font-semibold text-foreground animate-slide-up delay-100">
          Page introuvable
        </p>
        
        <p className="mb-8 text-muted-foreground max-w-md mx-auto animate-slide-up delay-200">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up delay-300">
          <Button 
            asChild 
            size="lg"
            className="group relative overflow-hidden backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/30"
          >
            <Link to="/">
              <Home className="mr-2 h-5 w-5 transition-transform group-hover:-translate-y-1" />
              Retour à l'accueil
            </Link>
          </Button>
          
          <Button 
            asChild 
            variant="outline" 
            size="lg"
            className="group backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:bg-primary/5"
            onClick={() => window.history.back()}
          >
            <button>
              <ArrowLeft className="mr-2 h-5 w-5 transition-transform group-hover:-translate-x-1" />
              Page précédente
            </button>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
