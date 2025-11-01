import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserBadge } from "@/components/UserBadge";

interface User {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
}

interface Viewer {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  viewed_at: string;
}

export default function Followers() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [followers, setFollowers] = useState<User[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const [viewers, setViewers] = useState<Viewer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFollowData();
  }, [id]);

  const fetchFollowData = async () => {
    if (!id) return;

    try {
      // Fetch followers
      const { data: followersData, error: followersError } = await db
        .from("follows")
        .select(`
          follower_id,
          profiles!follows_follower_id_fkey (id, username, avatar_url, bio)
        `)
        .eq("following_id", id);

      if (followersError) console.error("Followers error:", followersError);

      // Fetch following
      const { data: followingData, error: followingError } = await db
        .from("follows")
        .select(`
          following_id,
          profiles!follows_following_id_fkey (id, username, avatar_url, bio)
        `)
        .eq("follower_id", id);

      if (followingError) console.error("Following error:", followingError);

      // Fetch profile viewers
      const { data: viewersData, error: viewersError } = await db
        .from("profile_views")
        .select(`
          created_at,
          viewer_id,
          profiles!profile_views_viewer_id_fkey (id, username, avatar_url, bio)
        `)
        .eq("profile_id", id)
        .order("created_at", { ascending: false });

      if (viewersError) console.error("Viewers error:", viewersError);

      if (followersData) {
        setFollowers(followersData.map((f: any) => f.profiles).filter(Boolean));
      }

      if (followingData) {
        setFollowing(followingData.map((f: any) => f.profiles).filter(Boolean));
      }

      if (viewersData) {
        setViewers(viewersData.map((v: any) => ({
          ...v.profiles,
          viewed_at: v.created_at
        })).filter((v: any) => v.id));
      }
    } catch (error) {
      console.error("Error fetching follow data:", error);
    } finally {
      setLoading(false);
    }
  };

  const UserCard = ({ user }: { user: User }) => (
    <div
      onClick={() => navigate(`/profile/${user.id}`)}
      className="flex items-center gap-3 p-3 rounded-lg bg-card/50 backdrop-blur-sm border border-border/50 hover:bg-card/80 transition-all cursor-pointer"
    >
      <Avatar className="h-12 w-12">
        <AvatarImage src={user.avatar_url || undefined} />
        <AvatarFallback>{user.username?.[0]?.toUpperCase() || "U"}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold truncate">{user.username}</p>
          <UserBadge userId={user.id} />
        </div>
        {user.bio && (
          <p className="text-sm text-muted-foreground truncate">{user.bio}</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-24 animate-fade-in">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/30 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-start gap-4 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="hover:bg-secondary/50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Abonnements</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6">
        <Tabs defaultValue="followers" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="followers">
              Abonnés ({followers.length})
            </TabsTrigger>
            <TabsTrigger value="following">
              Abonnements ({following.length})
            </TabsTrigger>
            <TabsTrigger value="viewers">
              Vues ({viewers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="followers" className="space-y-3 pt-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              </div>
            ) : followers.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                Aucun abonné pour le moment
              </div>
            ) : (
              followers.map((user) => <UserCard key={user.id} user={user} />)
            )}
          </TabsContent>

          <TabsContent value="following" className="space-y-3 pt-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              </div>
            ) : following.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                Aucun abonnement pour le moment
              </div>
            ) : (
              following.map((user) => <UserCard key={user.id} user={user} />)
            )}
          </TabsContent>

          <TabsContent value="viewers" className="space-y-3 pt-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              </div>
            ) : viewers.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                Aucune vue pour le moment
              </div>
            ) : (
              viewers.map((viewer) => <UserCard key={viewer.id} user={viewer} />)
            )}
          </TabsContent>
        </Tabs>
      </main>

      <BottomNav />
    </div>
  );
}
