import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig, getSupabaseServiceRoleKey } from "@/lib/supabase/env";

let adminClient: ReturnType<typeof createClient> | undefined;
let adminResourceDraftClient: SupabaseClient<AdminResourceDraftDatabase> | undefined;

type AdminResourceDraftDatabase = {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      resources: {
        Row: {
          id: string;
          slug: string;
          title: string;
          summary: string;
          description: string;
          school_level_slug: string;
          category_slug: string;
          subject: string;
          access: string;
          format: string;
          resource_year: number | null;
          term: string | null;
          featured: boolean;
          cover_image_path: string | null;
          published: boolean;
          storage_path: string | null;
          source_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          summary?: string;
          description?: string;
          school_level_slug: string;
          category_slug: string;
          subject?: string;
          access?: string;
          format?: string;
          resource_year?: number | null;
          term?: string | null;
          featured?: boolean;
          cover_image_path?: string | null;
          published?: boolean;
          storage_path?: string | null;
          source_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          summary?: string;
          description?: string;
          school_level_slug?: string;
          category_slug?: string;
          subject?: string;
          access?: string;
          format?: string;
          resource_year?: number | null;
          term?: string | null;
          featured?: boolean;
          cover_image_path?: string | null;
          published?: boolean;
          storage_path?: string | null;
          source_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export function createAdminClient() {
  if (adminClient) {
    return adminClient;
  }

  const { url } = getSupabaseConfig();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  adminClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  return adminClient;
}

export function createAdminResourceDraftClient() {
  if (adminResourceDraftClient) {
    return adminResourceDraftClient;
  }

  const { url } = getSupabaseConfig();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  adminResourceDraftClient = createClient<AdminResourceDraftDatabase>(
    url,
    serviceRoleKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    }
  );

  return adminResourceDraftClient;
}
