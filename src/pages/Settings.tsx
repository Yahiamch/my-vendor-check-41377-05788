import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Moon, Sun, Bell, Lock, User, LogOut, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { navigateBack } from "@/utils/navigation";

export default function Settings() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<any>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Déconnexion réussie");
    navigate("/auth");
  };

  const handleUpdateEmail = async () => {
    if (!newEmail) {
      toast.error("Veuillez entrer un email");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Email mis à jour ! Vérifiez votre boîte mail.");
      setNewEmail("");
    }
    setLoading(false);
  };

  const handleUpdatePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Mot de passe mis à jour !");
      setNewPassword("");
    }
    setLoading(false);
  };

  const handleDeleteAccount = async () => {
    if (confirm("Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.")) {
      // Note: Account deletion requires admin API call or custom edge function
      toast.error("Fonctionnalité bientôt disponible");
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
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
          <h1 className="text-2xl font-bold">Paramètres</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 p-4">
        {/* Account Settings */}
        <Card className="bg-card/50 backdrop-blur-sm border-border p-6 space-y-6">
          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Gestion du compte</h2>
          </div>
          <Separator />
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email actuel</Label>
              <Input 
                id="email" 
                value={user?.email || ""} 
                disabled 
                className="bg-secondary/30"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="newEmail">Nouvel email</Label>
              <Input 
                id="newEmail" 
                type="email"
                placeholder="nouveau@email.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
              <Button 
                onClick={handleUpdateEmail} 
                disabled={loading}
                variant="secondary"
                className="w-full"
              >
                Modifier l'email
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">Nouveau mot de passe</Label>
              <Input 
                id="newPassword" 
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button 
                onClick={handleUpdatePassword} 
                disabled={loading}
                variant="secondary"
                className="w-full"
              >
                Modifier le mot de passe
              </Button>
            </div>

            <div className="pt-4">
              <Button 
                onClick={handleDeleteAccount}
                variant="destructive"
                className="w-full gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Supprimer mon compte
              </Button>
            </div>
          </div>
        </Card>

        {/* Display Preferences */}
        <Card className="bg-card/50 backdrop-blur-sm border-border p-6 space-y-6">
          <div className="flex items-center gap-3">
            {theme === "dark" ? (
              <Moon className="h-5 w-5 text-primary" />
            ) : (
              <Sun className="h-5 w-5 text-primary" />
            )}
            <h2 className="text-lg font-semibold">Préférences d'affichage</h2>
          </div>
          <Separator />
          
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="theme-toggle" className="text-base font-medium">
                Mode {theme === "dark" ? "sombre" : "clair"}
              </Label>
              <p className="text-sm text-muted-foreground">
                Basculer entre les thèmes
              </p>
            </div>
            <Switch
              id="theme-toggle"
              checked={theme === "dark"}
              onCheckedChange={toggleTheme}
            />
          </div>
        </Card>

        {/* Notifications */}
        <Card className="bg-card/50 backdrop-blur-sm border-border p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Notifications</h2>
          </div>
          <Separator />
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Votes sur mes produits</Label>
                <p className="text-sm text-muted-foreground">
                  Être notifié des likes
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Nouveaux commentaires</Label>
                <p className="text-sm text-muted-foreground">
                  Être notifié des commentaires
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Nouveaux abonnés</Label>
                <p className="text-sm text-muted-foreground">
                  Être notifié des follows
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </Card>

        {/* Privacy */}
        <Card className="bg-card/50 backdrop-blur-sm border-border p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Lock className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Confidentialité</h2>
          </div>
          <Separator />
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Profil privé</Label>
                <p className="text-sm text-muted-foreground">
                  Masquer votre profil aux non-abonnés
                </p>
              </div>
              <Switch />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Masquer les vues</Label>
                <p className="text-sm text-muted-foreground">
                  Cacher le nombre de vues sur votre profil
                </p>
              </div>
              <Switch />
            </div>
          </div>
        </Card>

        {/* Logout */}
        <Card className="bg-card/50 backdrop-blur-sm border-border p-6">
          <Button 
            onClick={handleLogout}
            variant="outline"
            className="w-full gap-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
          >
            <LogOut className="h-4 w-4" />
            Se déconnecter
          </Button>
        </Card>

        {/* Legal & Info */}
        <Card className="bg-card/50 backdrop-blur-sm border-border p-6 space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Légal</h3>
          <button className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-left">
            Conditions d'utilisation
          </button>
          <Separator />
          <button className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-left">
            Politique de confidentialité
          </button>
          <Separator />
          <button className="text-sm text-muted-foreground hover:text-primary transition-colors w-full text-left">
            Mentions légales
          </button>
          <Separator />
          <div className="text-center text-sm text-muted-foreground pt-4">
            <p>My Vendors - Version terminée</p>
            <p className="mt-1">© 2025 Tous droits réservés</p>
          </div>
        </Card>
      </main>

      <BottomNav />
    </div>
  );
}
