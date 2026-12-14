/** Generated from the Supabase schema (supabase/migrations), trimmed to the tables this site uses */
export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      admins: {
        Row: { created_at: string; user_id: string };
        Insert: { created_at?: string; user_id: string };
        Update: { created_at?: string; user_id?: string };
        Relationships: [];
      };
      jobs: {
        Row: {
          apply_url: string | null;
          closes_on: string | null;
          company: string | null;
          created_at: string;
          description_html: string;
          employment_type: string;
          id: number;
          location: string;
          published_at: string | null;
          salary: string | null;
          sector: string | null;
          slug: string;
          status: string;
          summary: string;
          title: string;
          updated_at: string;
          work_mode: string;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["jobs"]["Row"], "id" | "slug" | "title">> & {
          slug: string;
          title: string;
        };
        Update: Partial<Omit<Database["public"]["Tables"]["jobs"]["Row"], "id">>;
        Relationships: [];
      };
      messages: {
        Row: {
          created_at: string;
          email: string;
          id: number;
          message: string;
          name: string;
          status: string;
          subject: string;
        };
        Insert: { email: string; message: string; name: string; subject?: string };
        Update: { status?: string };
        Relationships: [];
      };
      posts: {
        Row: {
          category: string;
          content_html: string;
          cover_image_alt: string;
          cover_image_url: string | null;
          created_at: string;
          excerpt: string;
          id: number;
          path: string;
          published_at: string | null;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          status: string;
          title: string;
          updated_at: string;
          wordpress_id: number | null;
        };
        Insert: Partial<Omit<Database["public"]["Tables"]["posts"]["Row"], "id" | "slug" | "title" | "path">> & {
          slug: string;
          title: string;
          path: string;
        };
        Update: Partial<Omit<Database["public"]["Tables"]["posts"]["Row"], "id">>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type PostRow = Database["public"]["Tables"]["posts"]["Row"];
export type JobRow = Database["public"]["Tables"]["jobs"]["Row"];
export type MessageRow = Database["public"]["Tables"]["messages"]["Row"];
