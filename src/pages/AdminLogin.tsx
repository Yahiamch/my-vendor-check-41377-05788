import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Shield, Lock } from "lucide-react";
import logo from "@/assets/new-app-logo.png";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    checkIfAlreadyAdmin();
  }, []);

  const checkIfAlreadyAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);

      const hasAdminRole = roles?.some((r: any) => r.role === "admin");
      
      if (hasAdminRole) {
        navigate("/admin-panel");
        return;
      }
    }
    
    setIsCheckingAuth(false);
  };

  const handleAdminAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const ADMIN_PASSWORD = "Yahia59800@";
      const ADMIN_EMAIL = "admin@myvendors.app";

      if (password !== ADMIN_PASSWORD) {
        toast.error("Mot de passe incorrect");
        setLoading(false);
        return;
      }

      const { data: existingUser } = await supabase.auth.signInWithPassword({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      });

      if (existingUser.user) {
        toast.success("Accès administrateur accordé !");
        navigate("/admin-panel");
      }
    } catch (error: any) {
      if (error.message?.includes("Invalid login")) {
        try {
          const { error: signUpError } = await supabase.auth.signUp({
            email: "admin@myvendors.app",
            password: password,
            options: {
              data: {
                username: "admin",
              },
              emailRedirectTo: `${window.location.origin}/admin-panel`,
            },
          });

          if (signUpError) throw signUpError;

          toast.success("Compte admin créé ! Accès accordé.");
          navigate("/admin-panel");
        } catch (signUpErr: any) {
          toast.error(signUpErr.message || "Erreur lors de la création du compte admin");
        }
      } else {
        toast.error(error.message || "Une erreur est survenue");
      }
    } finally {
      setLoading(false);
    }
  };

  if (isCheckingAuth) {
    return null;
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-destructive/10 via-background to-destructive/5" />
      <div className="absolute top-20 left-20 w-96 h-96 bg-destructive/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-destructive/15 rounded-full blur-3xl animate-pulse delay-1000" />
      
      <Card className="relative z-10 w-full max-w-md border-border/50 bg-card/80 backdrop-blur-2xl shadow-2xl shadow-destructive/10 animate-scale-in transition-all duration-300 hover:shadow-destructive/20">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-6 flex h-32 w-32 items-center justify-center rounded-3xl bg-gradient-to-br from-destructive to-destructive/60 p-1 shadow-2xl">
            <div className="h-full w-full rounded-3xl bg-background p-4 flex items-center justify-center">
              <Shield className="h-16 w-16 text-destructive" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-destructive via-destructive/80 to-destructive bg-clip-text text-transparent animate-fade-in">
            Accès Administrateur
          </CardTitle>
          <CardDescription className="text-muted-foreground animate-fade-in delay-100">
            Entrez le mot de passe administrateur
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdminAccess} className="space-y-4">
            <div className="space-y-2 animate-slide-up">
              <Label htmlFor="password" className="text-sm font-medium flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Mot de passe
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Entrez le mot de passe admin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="transition-all duration-300 focus:scale-[1.02] focus:shadow-lg focus:shadow-destructive/10"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-destructive hover:bg-destructive/90 shadow-lg transition-all duration-300 hover:shadow-xl hover:shadow-destructive/30 hover:scale-[1.02] active:scale-95 animate-slide-up delay-100" 
              disabled={loading}
            >
              {loading ? "Vérification..." : "Accéder au panneau"}
            </Button>
          </form>
          <div className="mt-4 text-center animate-fade-in delay-200">
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="text-sm text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105 inline-block"
            >
              Retour à la connexion
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
