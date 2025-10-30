import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shield, Key, Users, Flag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface Report {
  id: string;
  reason: string;
  status: string;
  created_at: string;
  reporter_id: string;
  reported_user_id: string | null;
  reported_product_id: string | null;
}

export default function Admin() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<Report[]>([]);
  const [moderatorEmail, setModeratorEmail] = useState("");
  const [influencerEmail, setInfluencerEmail] = useState("");

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    const { data: { user } } = await db.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }

    // Check if user is admin
    const { data: roles } = await db
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    const hasAdminRole = roles?.some((r: any) => r.role === "admin");
    
    if (!hasAdminRole) {
      toast.error("Accès refusé - Administrateurs uniquement");
      navigate("/");
      return;
    }

    setIsAdmin(true);
    fetchReports();
    setLoading(false);
  };

  const fetchReports = async () => {
    const { data } = await db
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      setReports(data);
    }
  };

  const generateModeratorKey = async () => {
    const { data: { user } } = await db.auth.getUser();
    if (!user) return;

    const key = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    const { error } = await db.from("moderator_keys").insert({
      key,
      created_by: user.id,
    });

    if (!error) {
      toast.success(`Clé créée: ${key}`);
    } else {
      toast.error("Erreur lors de la création de la clé");
    }
  };

  const addRole = async (email: string, role: "moderator" | "influencer") => {
    if (!email) {
      toast.error("Email requis");
      return;
    }

    // Find user by email
    const { data: profile } = await db
      .from("profiles")
      .select("id")
      .ilike("username", email)
      .single();

    if (!profile) {
      toast.error("Utilisateur non trouvé");
      return;
    }

    const { error } = await db.from("user_roles").insert({
      user_id: profile.id,
      role,
    });

    if (!error) {
      toast.success(`Rôle ${role} ajouté avec succès`);
      if (role === "moderator") setModeratorEmail("");
      else setInfluencerEmail("");
    } else {
      toast.error("Erreur lors de l'ajout du rôle");
    }
  };

  const resolveReport = async (reportId: string, action: "resolved" | "dismissed") => {
    const { data: { user } } = await db.auth.getUser();
    
    const { error } = await db
      .from("reports")
      .update({
        status: action,
        resolved_at: new Date().toISOString(),
        resolved_by: user?.id,
      })
      .eq("id", reportId);

    if (!error) {
      toast.success("Signalement traité");
      fetchReports();
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;

    // This would need a server-side function to properly delete a user
    toast.error("Fonction non implémentée - Nécessite une fonction serveur");
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) return;

    const { error } = await db
      .from("products")
      .delete()
      .eq("id", productId);

    if (!error) {
      toast.success("Produit supprimé");
      fetchReports();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/30 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <Shield className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">Administration</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4">
        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="reports" className="gap-2">
              <Flag className="h-4 w-4" />
              Signalements
            </TabsTrigger>
            <TabsTrigger value="moderators" className="gap-2">
              <Key className="h-4 w-4" />
              Modérateurs
            </TabsTrigger>
            <TabsTrigger value="influencers" className="gap-2">
              <Users className="h-4 w-4" />
              Influenceurs
            </TabsTrigger>
          </TabsList>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-3 pt-4">
            {reports.length === 0 ? (
              <Card className="p-12 text-center bg-card/50 backdrop-blur-sm border-border/50">
                <p className="text-muted-foreground">Aucun signalement</p>
              </Card>
            ) : (
              reports.map((report) => (
                <Card key={report.id} className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <Badge variant={report.status === "pending" ? "destructive" : "secondary"}>
                          {report.status}
                        </Badge>
                        <p className="text-sm font-semibold">{report.reason}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(report.created_at).toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                    </div>

                    {report.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => resolveReport(report.id, "resolved")}
                        >
                          Résoudre
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => resolveReport(report.id, "dismissed")}
                        >
                          Ignorer
                        </Button>
                        {report.reported_product_id && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteProduct(report.reported_product_id!)}
                            className="gap-2"
                          >
                            <Trash2 className="h-4 w-4" />
                            Supprimer le post
                          </Button>
                        )}
                        {report.reported_user_id && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteUser(report.reported_user_id!)}
                            className="gap-2"
                          >
                            <Trash2 className="h-4 w-4" />
                            Supprimer l'utilisateur
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Moderators Tab */}
          <TabsContent value="moderators" className="space-y-4 pt-4">
            <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Créer une clé modérateur</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Génère une clé unique pour permettre à quelqu'un de devenir modérateur
                  </p>
                  <Button onClick={generateModeratorKey} className="gap-2">
                    <Key className="h-4 w-4" />
                    Générer une clé
                  </Button>
                </div>

                <div className="border-t border-border/50 pt-4">
                  <h3 className="text-lg font-semibold mb-2">Ajouter un modérateur directement</h3>
                  <div className="space-y-2">
                    <Label>Username de l'utilisateur</Label>
                    <div className="flex gap-2">
                      <Input
                        value={moderatorEmail}
                        onChange={(e) => setModeratorEmail(e.target.value)}
                        placeholder="username"
                      />
                      <Button onClick={() => addRole(moderatorEmail, "moderator")}>
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Influencers Tab */}
          <TabsContent value="influencers" className="space-y-4 pt-4">
            <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/50">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Désigner un influenceur</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Ajoutez le badge influenceur à un utilisateur
                  </p>
                  <div className="space-y-2">
                    <Label>Username de l'utilisateur</Label>
                    <div className="flex gap-2">
                      <Input
                        value={influencerEmail}
                        onChange={(e) => setInfluencerEmail(e.target.value)}
                        placeholder="username"
                      />
                      <Button onClick={() => addRole(influencerEmail, "influencer")}>
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <BottomNav />
    </div>
  );
}
