import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Shield, Key, Users, Flag, Trash2, UserX, Eye, Ban } from "lucide-react";
import { toast } from "sonner";

interface BannedUser {
  id: string;
  user_id: string;
  banned_at: string;
  reason: string | null;
  profiles: { username: string; avatar_url: string | null } | null;
}

interface Report {
  id: string;
  reason: string;
  status: string;
  created_at: string;
  reporter_id: string;
  reported_user_id: string | null;
  reported_product_id: string | null;
}

interface UserData {
  id: string;
  email?: string;
  profiles?: { username: string; avatar_url: string | null };
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<UserData[]>([]);
  const [moderatorEmail, setModeratorEmail] = useState("");
  const [influencerEmail, setInfluencerEmail] = useState("");
  const [banUsername, setBanUsername] = useState("");
  const [bannedUsers, setBannedUsers] = useState<BannedUser[]>([]);

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    const token = sessionStorage.getItem("admin_token");
    if (!token) {
      navigate("/admin-login");
      return;
    }

    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "verify", token },
    });

    if (error || !data?.ok) {
      toast.error("Accès refusé - Administrateurs uniquement");
      sessionStorage.removeItem("admin_token");
      navigate("/admin-login");
      return;
    }

    setIsAdmin(true);
    await Promise.all([fetchReports(), fetchUsers(), fetchBannedUsers()]);
    setLoading(false);
  };

  const fetchBannedUsers = async () => {
    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "list_banned", token },
    });

    if (!error && data?.banned) {
      setBannedUsers(data.banned);
    }
  };

  const banUser = async (username: string) => {
    if (!username) {
      toast.error("Username requis");
      return;
    }

    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "ban_user", token, username },
    });

    if (!error && data?.ok) {
      toast.success("Utilisateur banni");
      setBanUsername("");
      fetchBannedUsers();
    } else {
      toast.error(data?.message || "Erreur lors du bannissement");
    }
  };

  const unbanUser = async (id: string) => {
    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "unban_user", token, oderId: id },
    });

    if (!error && data?.ok) {
      toast.success("Utilisateur débanni");
      fetchBannedUsers();
    } else {
      toast.error("Erreur lors du débannissement");
    }
  };

  const fetchReports = async () => {
    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "list_reports", token },
    });

    if (!error && data?.reports) {
      setReports(data.reports);
    } else {
      setReports([]);
    }
  };

  const fetchUsers = async () => {
    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "list_users", token },
    });

    if (!error && data?.users) {
      setUsers(data.users);
    } else {
      setUsers([]);
    }
  };

  const addRole = async (username: string, role: "moderator" | "influencer") => {
    if (!username) {
      toast.error("Username requis");
      return;
    }

    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "add_role", token, username, role },
    });

    if (!error && data?.ok) {
      toast.success(`Rôle ${role} ajouté avec succès`);
      if (role === "moderator") setModeratorEmail("");
      else setInfluencerEmail("");
    } else {
      toast.error(data?.message || "Erreur lors de l'ajout du rôle");
    }
  };

  const resolveReport = async (reportId: string, action: "resolved" | "dismissed") => {
    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "resolve_report", token, reportId, status: action },
    });

    if (!error && data?.ok) {
      toast.success("Signalement traité");
      fetchReports();
    } else {
      toast.error("Erreur lors du traitement");
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) return;

    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "delete_product", token, productId },
    });

    if (!error && data?.ok) {
      toast.success("Produit supprimé");
      fetchReports();
    } else {
      toast.error("Erreur lors de la suppression");
    }
  };

  const deleteComment = async (commentId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce commentaire ?")) return;

    const token = sessionStorage.getItem("admin_token");
    const { data, error } = await supabase.functions.invoke("admin-session", {
      body: { action: "delete_comment", token, commentId },
    });

    if (!error && data?.ok) {
      toast.success("Commentaire supprimé");
    } else {
      toast.error("Erreur lors de la suppression");
    }
  };

  // Removed loading screen for instant display

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/95 backdrop-blur-xl shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-destructive to-destructive/60 shadow-lg">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-destructive to-destructive/60 bg-clip-text text-transparent">
            Panneau Admin
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4 space-y-6">
        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="reports" className="gap-1 text-xs px-2">
              <Flag className="h-3 w-3" />
              Signalements
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-1 text-xs px-2">
              <Eye className="h-3 w-3" />
              Utilisateurs
            </TabsTrigger>
            <TabsTrigger value="ban" className="gap-1 text-xs px-2">
              <Ban className="h-3 w-3" />
              Bannis
            </TabsTrigger>
            <TabsTrigger value="moderators" className="gap-1 text-xs px-2">
              <Key className="h-3 w-3" />
              Modos
            </TabsTrigger>
            <TabsTrigger value="influencers" className="gap-1 text-xs px-2">
              <Users className="h-3 w-3" />
              Influenceurs
            </TabsTrigger>
          </TabsList>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-3 pt-4">
            {reports.length === 0 ? (
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">Aucun signalement</p>
                </CardContent>
              </Card>
            ) : (
              reports.map((report) => (
                <Card key={report.id} className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardContent className="p-4 space-y-3">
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
                      <div className="flex flex-wrap gap-2">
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
                            Supprimer le produit
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Ban Tab */}
          <TabsContent value="ban" className="space-y-4 pt-4">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ban className="h-5 w-5 text-destructive" />
                  Bannir un utilisateur
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Username de l'utilisateur à bannir</Label>
                  <div className="flex gap-2">
                    <Input
                      value={banUsername}
                      onChange={(e) => setBanUsername(e.target.value)}
                      placeholder="username"
                    />
                    <Button 
                      variant="destructive"
                      onClick={() => banUser(banUsername)}
                    >
                      Bannir
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Utilisateurs bannis ({bannedUsers.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {bannedUsers.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">Aucun utilisateur banni</p>
                ) : (
                  bannedUsers.map((banned) => (
                    <div
                      key={banned.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-destructive/30 bg-destructive/5"
                    >
                      <div className="flex items-center gap-3">
                        {banned.profiles?.avatar_url ? (
                          <img
                            src={banned.profiles.avatar_url}
                            alt={banned.profiles.username}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-destructive/20 flex items-center justify-center">
                            {banned.profiles?.username[0]?.toUpperCase() || "?"}
                          </div>
                        )}
                        <div>
                          <p className="font-medium">@{banned.profiles?.username || "Inconnu"}</p>
                          <p className="text-xs text-muted-foreground">
                            Banni le {new Date(banned.banned_at).toLocaleDateString("fr-FR")}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => unbanUser(banned.id)}
                      >
                        Débannir
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-3 pt-4">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Tous les utilisateurs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-background/50"
                  >
                    <div className="flex items-center gap-3">
                      {user.profiles?.avatar_url ? (
                        <img
                          src={user.profiles.avatar_url}
                          alt={user.profiles.username}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                          {user.profiles?.username[0]?.toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-medium">@{user.profiles?.username}</p>
                        <p className="text-xs text-muted-foreground">ID: {user.id.slice(0, 8)}...</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Moderators Tab */}
          <TabsContent value="moderators" className="space-y-4 pt-4">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Ajouter un modérateur</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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
              </CardContent>
            </Card>
          </TabsContent>

          {/* Influencers Tab */}
          <TabsContent value="influencers" className="space-y-4 pt-4">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Désigner un influenceur</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <BottomNav />
    </div>
  );
}
