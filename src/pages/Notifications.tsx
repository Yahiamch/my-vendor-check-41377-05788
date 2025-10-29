import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { BottomNav } from "@/components/BottomNav";
import { Card } from "@/components/ui/card";
import { Bell, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  created_at: string;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();

    const channel = supabase
      .channel("notifications-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, fetchNotifications)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchNotifications = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await db
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setNotifications(data);
    }
    setLoading(false);
  };

  const markAsRead = async (id: string) => {
    await db
      .from("notifications")
      .update({ read: true })
      .eq("id", id);
    
    fetchNotifications();
  };

  const deleteNotification = async (id: string) => {
    const { error } = await db
      .from("notifications")
      .delete()
      .eq("id", id);

    if (!error) {
      toast.success("Notification supprimée");
      fetchNotifications();
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    if (notification.link) {
      navigate(notification.link);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 backdrop-blur-sm">
            <Bell className="h-5 w-5 text-primary animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Notifications
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-3 p-4">
        {notifications.length === 0 ? (
          <Card className="p-12 text-center bg-card/50 backdrop-blur-xl border-border/50 shadow-lg animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl animate-pulse" />
              <Bell className="relative mx-auto h-12 w-12 text-muted-foreground mb-4" />
            </div>
            <p className="text-muted-foreground">Aucune notification pour le moment</p>
          </Card>
        ) : (
          notifications.map((notification, index) => (
            <Card
              key={notification.id}
              className={`group p-4 cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] border-border/50 backdrop-blur-xl animate-slide-up ${
                !notification.read ? "bg-primary/5 border-primary/20 shadow-primary/10" : "bg-card/50"
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="flex items-start gap-3">
                <div className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110 ${
                  !notification.read ? "bg-primary/20" : "bg-muted"
                }`}>
                  {!notification.read && (
                    <div className="absolute inset-0 rounded-full bg-primary/20 blur-md animate-pulse" />
                  )}
                  <Bell className={`relative h-5 w-5 transition-all duration-300 ${!notification.read ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground">{notification.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(notification.created_at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!notification.read && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        markAsRead(notification.id);
                      }}
                      className="h-8 w-8 hover:bg-primary/10 hover:text-primary transition-all duration-300 hover:scale-110"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notification.id);
                    }}
                    className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive transition-all duration-300 hover:scale-110"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </main>

      <BottomNav />
    </div>
  );
}
