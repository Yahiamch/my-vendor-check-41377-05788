// Admin session edge function: verifies admin password and issues a short-lived token,
// and proxies admin actions using the service role key.
// Includes rate limiting to prevent brute-force attacks.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// In-memory rate limiting store (resets on function cold start)
const loginAttempts = new Map<string, { count: number; resetAt: number; lockedUntil: number }>();

const MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes lockout after max attempts

function checkRateLimit(ip: string): { allowed: boolean; message?: string } {
  const now = Date.now();
  const attempts = loginAttempts.get(ip);
  
  if (!attempts) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW, lockedUntil: 0 });
    return { allowed: true };
  }
  
  if (attempts.lockedUntil > now) {
    const remainingMinutes = Math.ceil((attempts.lockedUntil - now) / 60000);
    return { allowed: false, message: `Trop de tentatives. Réessayez dans ${remainingMinutes} minutes.` };
  }
  
  if (attempts.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW, lockedUntil: 0 });
    return { allowed: true };
  }
  
  if (attempts.count >= MAX_ATTEMPTS) {
    attempts.lockedUntil = now + LOCKOUT_DURATION;
    return { allowed: false, message: `Trop de tentatives. Réessayez dans 15 minutes.` };
  }
  
  attempts.count++;
  return { allowed: true };
}

function recordFailedAttempt(ip: string): void {
  const attempts = loginAttempts.get(ip);
  if (attempts && attempts.count >= MAX_ATTEMPTS) {
    attempts.lockedUntil = Date.now() + LOCKOUT_DURATION;
  }
}

function json(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json', ...corsHeaders },
    ...init,
  });
}

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ADMIN_PASSWORD = Deno.env.get('ADMIN_PASSWORD')!;

if (!SUPABASE_URL || !SERVICE_KEY || !ADMIN_PASSWORD) {
  console.error('Missing required env vars for admin-session function');
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

// Simple HMAC-based token (base64url(payload).base64url(hmac)) valid for a few hours
async function hmac(data: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  const bytes = new Uint8Array(sig);
  let base64 = btoa(String.fromCharCode(...bytes));
  base64 = base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return base64;
}

function b64url(input: string): string {
  let base64 = btoa(input);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromB64url(input: string): string {
  input = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = input.length % 4;
  if (pad) input += '='.repeat(4 - pad);
  return atob(input);
}

async function signToken(payload: Record<string, unknown>) {
  const payloadStr = JSON.stringify(payload);
  const payloadB64 = b64url(payloadStr);
  const signature = await hmac(payloadB64, ADMIN_PASSWORD);
  return `${payloadB64}.${signature}`;
}

async function verifyToken(token: string): Promise<{ ok: boolean; payload?: any }> {
  if (!token || token.indexOf('.') === -1) return { ok: false };
  const [payloadB64, sig] = token.split('.');
  const expectedSig = await hmac(payloadB64, ADMIN_PASSWORD);
  if (sig !== expectedSig) return { ok: false };
  try {
    const payloadStr = fromB64url(payloadB64);
    const payload = JSON.parse(payloadStr);
    if (!payload || typeof payload.exp !== 'number') return { ok: false };
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) return { ok: false };
    return { ok: true, payload };
  } catch (_) {
    return { ok: false };
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action as string | undefined;

    // Get client IP for rate limiting
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                     req.headers.get('x-real-ip') || 
                     'unknown';

    if (action === 'login') {
      // Check rate limit before processing login
      const rateCheck = checkRateLimit(clientIP);
      if (!rateCheck.allowed) {
        console.log(`Rate limited IP: ${clientIP}`);
        return json({ ok: false, error: rateCheck.message }, { status: 429 });
      }

      const password = body.password as string | undefined;
      if (!password) return json({ ok: false, error: 'Password manquant' }, { status: 400 });
      
      if (password !== ADMIN_PASSWORD) {
        recordFailedAttempt(clientIP);
        console.log(`Failed login attempt from IP: ${clientIP}`);
        return json({ ok: false, error: 'Mot de passe invalide' }, { status: 401 });
      }
      
      const iat = Math.floor(Date.now() / 1000);
      // Reduced token lifetime to 30 minutes (from 6 hours)
      const exp = iat + 60 * 30;
      const token = await signToken({ iat, exp, scope: 'admin' });
      console.log(`Successful admin login from IP: ${clientIP}`);
      return json({ ok: true, token });
    }

    if (action === 'verify') {
      const token = body.token as string | undefined;
      const check = await verifyToken(token || '');
      return json({ ok: check.ok });
    }

    // All actions below require a valid token
    const token = body.token as string | undefined;
    const check = await verifyToken(token || '');
    if (!check.ok) return json({ ok: false, message: 'Unauthorized' }, { status: 401 });

    if (action === 'list_reports') {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      return json({ ok: true, reports: data });
    }

    if (action === 'list_users') {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      const users = (data || []).map((p: any) => ({ id: p.id, profiles: { username: p.username, avatar_url: p.avatar_url } }));
      return json({ ok: true, users });
    }

    if (action === 'add_role') {
      const { username, role } = body as { username?: string; role?: 'moderator' | 'influencer' };
      if (!username || !role) return json({ ok: false, message: 'Paramètres manquants' }, { status: 400 });
      const { data: profile, error: pErr } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .single();
      if (pErr || !profile) return json({ ok: false, message: 'Utilisateur non trouvé' }, { status: 404 });
      const { error } = await supabase.from('user_roles').upsert({ user_id: profile.id, role }, { onConflict: 'user_id,role' });
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      
      // Send notification to the user (WITHOUT exposing admin password)
      let notificationMessage = '';
      let notificationTitle = '';
      
      if (role === 'moderator') {
        notificationTitle = '🛡️ Vous êtes maintenant modérateur !';
        notificationMessage = 'Félicitations ! Vous avez été promu modérateur. Vous pouvez maintenant accéder au panneau d\'administration.';
      } else if (role === 'influencer') {
        notificationTitle = '⭐ Vous êtes maintenant influenceur !';
        notificationMessage = 'Félicitations ! Vous avez été promu influenceur. Votre badge est maintenant visible sur votre profil.';
      }
      
      await supabase.from('notifications').insert({
        user_id: profile.id,
        type: 'role_assigned',
        title: notificationTitle,
        message: notificationMessage,
        link: role === 'moderator' ? '/admin-login' : '/profile'
      });
      
      return json({ ok: true });
    }

    if (action === 'resolve_report') {
      const { reportId, status } = body as { reportId?: string; status?: 'resolved' | 'dismissed' };
      if (!reportId || !status) return json({ ok: false, message: 'Paramètres manquants' }, { status: 400 });
      const { error } = await supabase
        .from('reports')
        .update({ status, resolved_at: new Date().toISOString() })
        .eq('id', reportId);
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      return json({ ok: true });
    }

    if (action === 'delete_product') {
      const { productId } = body as { productId?: string };
      if (!productId) return json({ ok: false, message: 'Paramètres manquants' }, { status: 400 });
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      return json({ ok: true });
    }

    if (action === 'delete_comment') {
      const { commentId } = body as { commentId?: string };
      if (!commentId) return json({ ok: false, message: 'Paramètres manquants' }, { status: 400 });
      const { error } = await supabase.from('comments').delete().eq('id', commentId);
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      return json({ ok: true });
    }

    if (action === 'ban_user') {
      const { username, reason } = body as { username?: string; reason?: string };
      if (!username) return json({ ok: false, message: 'Username requis' }, { status: 400 });
      
      const { data: profile, error: pErr } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .single();
      
      if (pErr || !profile) return json({ ok: false, message: 'Utilisateur non trouvé' }, { status: 404 });
      
      const { error } = await supabase.from('banned_users').insert({
        user_id: profile.id,
        reason: reason || 'Banni par un administrateur'
      });
      
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      
      // Delete all user's products
      await supabase.from('products').delete().eq('user_id', profile.id);
      
      return json({ ok: true });
    }

    if (action === 'list_banned') {
      const { data, error } = await supabase
        .from('banned_users')
        .select('*, profiles:user_id(username, avatar_url)')
        .order('banned_at', { ascending: false });
      
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      return json({ ok: true, banned: data });
    }

    if (action === 'unban_user') {
      const { oderId } = body as { oderId?: string };
      if (!oderId) return json({ ok: false, message: 'ID requis' }, { status: 400 });
      
      const { error } = await supabase.from('banned_users').delete().eq('id', oderId);
      if (error) return json({ ok: false, message: error.message }, { status: 500 });
      return json({ ok: true });
    }

    return json({ ok: false, message: 'Action inconnue' }, { status: 400 });
  } catch (e) {
    console.error('admin-session error', e);
    return json({ ok: false, message: 'Server error' }, { status: 500 });
  }
});
