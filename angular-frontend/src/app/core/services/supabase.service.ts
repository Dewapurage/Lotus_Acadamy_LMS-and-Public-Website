import { Injectable, signal } from '@angular/core';
import { createClient, SupabaseClient, User as SupabaseUser, Session, RealtimeChannel } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

export interface StorageUploadResult {
  path: string;
  publicUrl?: string;
  error?: any;
}

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private client: SupabaseClient;
  private activeChannels: Map<string, RealtimeChannel> = new Map();

  // Reactive state signals
  readonly sessionSignal = signal<Session | null>(null);
  readonly userSignal = signal<SupabaseUser | null>(null);

  constructor() {
    this.client = createClient(environment.supabase.url, environment.supabase.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });

    // Hydrate session on launch
    this.client.auth.getSession().then(({ data }) => {
      this.sessionSignal.set(data.session);
      this.userSignal.set(data.session?.user ?? null);
    });

    // Stream auth transitions without overwriting a non-matching backend session token
    this.client.auth.onAuthStateChange((event, session) => {
      this.sessionSignal.set(session);
      this.userSignal.set(session?.user ?? null);
      if (session?.access_token && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        try {
          if (typeof window !== 'undefined' && window.localStorage) {
            const existingToken = localStorage.getItem('lotus_token') || '';
            const sessionEmail = (session.user?.email || '').trim().toLowerCase();
            if (!existingToken) {
              localStorage.setItem('lotus_token', session.access_token);
            } else if (existingToken.split('.').length === 3 && sessionEmail) {
              const payloadJson = atob(existingToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'));
              const payload = JSON.parse(payloadJson);
              if (String(payload?.email || '').trim().toLowerCase() === sessionEmail) {
                localStorage.setItem('lotus_token', session.access_token);
              }
            }
          }
        } catch (_) {}
      }
    });
  }

  // ==========================================
  // 1. SUPABASE CLIENT ACCESSOR
  // ==========================================
  get supabase(): SupabaseClient {
    return this.client;
  }

  // ==========================================
  // 2. CAPABILITY 2: SUPABASE AUTH
  // ==========================================
  async signInWithPassword(email: string, password: string) {
    const res = await this.client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });
    if (res.data.session?.access_token) {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem('lotus_token', res.data.session.access_token);
        }
      } catch (_) {}
    }
    return res;
  }

  async signUp(email: string, password: string, metadata: { name: string; role: string; phone?: string }) {
    return await this.client.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: metadata
      }
    });
  }

  async signOut() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('lotus_token');
      }
    } catch (_) {}
    return await this.client.auth.signOut();
  }

  async clearSessionOnly() {
    this.sessionSignal.set(null);
    this.userSignal.set(null);
    try {
      await this.client.auth.signOut();
    } catch (_) {}
  }

  async getAccessToken(): Promise<string | null> {
    const session = this.sessionSignal();
    if (session?.access_token) {
      return session.access_token;
    }
    const { data } = await this.client.auth.getSession();
    return data.session?.access_token ?? null;
  }

  // ==========================================
  // 3. CAPABILITY 3: FILE & MEDIA STORAGE
  // ==========================================
  async uploadFile(bucket: string, filePath: string, file: File | Blob): Promise<StorageUploadResult> {
    try {
      const { data, error } = await this.client.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) {
        console.error('Supabase storage upload error:', error);
        return { path: filePath, error };
      }

      const publicUrl = this.getPublicUrl(bucket, data.path);
      return { path: data.path, publicUrl };
    } catch (err) {
      console.error('Failed to upload file to Supabase:', err);
      return { path: filePath, error: err };
    }
  }

  getPublicUrl(bucket: string, filePath: string): string {
    const { data } = this.client.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  }

  async createSignedUrl(bucket: string, filePath: string, expiresInSeconds = 3600): Promise<string | null> {
    const { data, error } = await this.client.storage
      .from(bucket)
      .createSignedUrl(filePath, expiresInSeconds);
    if (error) {
      console.error('Error creating signed URL:', error);
      return null;
    }
    return data.signedUrl;
  }

  // ==========================================
  // 4. CAPABILITY 4: REALTIME UPDATES
  // ==========================================
  subscribeToTable(
    channelName: string,
    table: string,
    callback: (payload: any) => void,
    schema = 'public'
  ): RealtimeChannel {
    if (this.activeChannels.has(channelName)) {
      this.client.removeChannel(this.activeChannels.get(channelName)!);
    }

    const channel = this.client
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema, table },
        (payload) => callback(payload)
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[Supabase Realtime] Subscribed to ${table} on channel "${channelName}"`);
        }
      });

    this.activeChannels.set(channelName, channel);
    return channel;
  }

  listenToAnnouncements(callback: (announcement: any) => void): RealtimeChannel {
    return this.subscribeToTable('realtime_announcements', 'announcements', (payload) => {
      console.log('[Supabase Realtime] Announcement change received:', payload);
      callback(payload.new || payload);
    });
  }

  listenToNotifications(userId: string, callback: (notification: any) => void): RealtimeChannel {
    const channelName = `realtime_notifications_${userId}`;
    const channel = this.client
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => callback(payload.new)
      )
      .subscribe();

    this.activeChannels.set(channelName, channel);
    return channel;
  }

  unsubscribe(channelName: string) {
    const channel = this.activeChannels.get(channelName);
    if (channel) {
      this.client.removeChannel(channel);
      this.activeChannels.delete(channelName);
    }
  }

  // ==========================================
  // 5. CAPABILITY 1: POSTGRESQL DIRECT ACCESS (via RLS)
  // ==========================================
  from(tableName: string) {
    return this.client.from(tableName);
  }
}
