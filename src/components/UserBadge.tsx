import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
const db = supabase as any;
import { Badge } from "@/components/ui/badge";
import { Shield, Star } from "lucide-react";

interface UserBadgeProps {
  userId: string;
}

export function UserBadge({ userId }: UserBadgeProps) {
  const [roles, setRoles] = useState<string[]>([]);

  useEffect(() => {
    fetchRoles();
  }, [userId]);

  const fetchRoles = async () => {
    const { data } = await db
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);

    if (data) {
      setRoles(data.map((r: any) => r.role));
    }
  };

  return (
    <>
      {roles.includes("admin") && (
        <Badge variant="destructive" className="gap-1 bg-red-500/20 text-red-500 border-red-500/50">
          <Shield className="h-3 w-3" />
          Admin
        </Badge>
      )}
      {roles.includes("moderator") && (
        <Badge variant="secondary" className="gap-1 bg-blue-500/20 text-blue-500 border-blue-500/50">
          <Shield className="h-3 w-3" />
          Modérateur
        </Badge>
      )}
      {roles.includes("influencer") && (
        <Badge variant="default" className="gap-1 bg-purple-500/20 text-purple-500 border-purple-500/50">
          <Star className="h-3 w-3" />
          Influenceur
        </Badge>
      )}
    </>
  );
}
