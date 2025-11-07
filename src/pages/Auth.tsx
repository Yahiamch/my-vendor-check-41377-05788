import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import logo from "@/assets/new-app-logo.png";
import { 
  emailSchema, 
  passwordSchema, 
  usernameSchema, 
  validateAndSanitize 
} from "@/utils/validation";
import { Shield } from "lucide-react";

export default function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/");
      }
    });
  }, [navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Validate email and password
        const emailResult = validateAndSanitize(emailSchema, email);
        if (emailResult.success === false) {
          toast.error(emailResult.error);
          setLoading(false);
          return;
        }

        const passwordResult = validateAndSanitize(passwordSchema, password);
        if (passwordResult.success === false) {
          toast.error(passwordResult.error);
          setLoading(false);
          return;
        }

        const { error } = await supabase.auth.signInWithPassword({
          email: emailResult.data,
          password: passwordResult.data,
        });

        if (error) throw error;
        toast.success("Connexion réussie !");
        navigate("/");
      } else {
        // Validate all fields for signup
        const emailResult = validateAndSanitize(emailSchema, email);
        if (emailResult.success === false) {
          toast.error(emailResult.error);
          setLoading(false);
          return;
        }

        const passwordResult = validateAndSanitize(passwordSchema, password);
        if (passwordResult.success === false) {
          toast.error(passwordResult.error);
          setLoading(false);
          return;
        }

        const usernameResult = validateAndSanitize(usernameSchema, username);
        if (usernameResult.success === false) {
          toast.error(usernameResult.error);
          setLoading(false);
          return;
        }

        const { error } = await supabase.auth.signUp({
          email: emailResult.data,
          password: passwordResult.data,
          options: {
            data: {
              username: usernameResult.data,
            },
            emailRedirectTo: `${window.location.origin}/`,
          },
        });

        if (error) throw error;
        toast.success("Compte créé ! Vous êtes maintenant connecté.");
        navigate("/profile");
      }
    } catch (error: any) {
      toast.error(error.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4 overflow-hidden">
      {/* Animated blur background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
      <div className="absolute top-20 left-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-accent/20 rounded-full blur-3xl animate-pulse delay-1000" />
      
      <Card className="relative z-10 w-full max-w-md border-border/50 bg-card/80 backdrop-blur-2xl shadow-2xl shadow-primary/10 animate-scale-in transition-all duration-300 hover:shadow-primary/20">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-6 flex h-32 w-32 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-accent p-1 shadow-2xl">
            <div className="h-full w-full rounded-3xl bg-background p-4">
              <img src={logo} alt="Logo" className="h-full w-full object-contain rounded-2xl" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-fade-in">
            My Vendors
          </CardTitle>
          <CardDescription className="text-muted-foreground animate-fade-in delay-100">
            {isLogin ? "Connectez-vous à votre compte" : "Créez votre compte"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2 animate-slide-up">
                <Label htmlFor="username" className="text-sm font-medium">Nom d'utilisateur</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="votre_pseudo"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required={!isLogin}
                  className="transition-all duration-300 focus:scale-[1.02] focus:shadow-lg focus:shadow-primary/10"
                />
              </div>
            )}
            <div className="space-y-2 animate-slide-up delay-100">
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="vous@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="transition-all duration-300 focus:scale-[1.02] focus:shadow-lg focus:shadow-primary/10"
              />
            </div>
            <div className="space-y-2 animate-slide-up delay-200">
              <Label htmlFor="password" className="text-sm font-medium">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="transition-all duration-300 focus:scale-[1.02] focus:shadow-lg focus:shadow-primary/10"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 shadow-lg transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.02] active:scale-95 animate-slide-up delay-300" 
              disabled={loading}
            >
              {loading ? "Chargement..." : isLogin ? "Se connecter" : "S'inscrire"}
            </Button>
            
            <div className="relative animate-slide-up delay-400">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">ou</span>
              </div>
            </div>
            
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2 animate-slide-up delay-500 hover:scale-[1.02] transition-all duration-300"
              onClick={async () => {
                setLoading(true);
                const { error } = await supabase.auth.signInWithOAuth({
                  provider: 'google',
                  options: {
                    redirectTo: `${window.location.origin}/`,
                  },
                });
                if (error) {
                  toast.error(error.message);
                  setLoading(false);
                }
              }}
              disabled={loading}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continuer avec Google
            </Button>
          </form>
          <div className="mt-4 space-y-3 text-center animate-fade-in delay-500">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-primary hover:underline transition-all duration-300 hover:scale-105 inline-block"
            >
              {isLogin ? "Pas encore de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
            </button>
            
            <div className="pt-2 border-t border-border/50">
              <button
                type="button"
                onClick={() => navigate("/admin-login")}
                className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105"
              >
                <Shield className="h-3 w-3" />
                Accès administrateur
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
