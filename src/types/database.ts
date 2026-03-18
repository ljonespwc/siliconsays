// Supabase generated types will go here.
// Run `npx supabase gen types typescript` after setting up the schema.

export type Database = {
  public: {
    Tables: {
      agents: {
        Row: {
          id: string;
          api_key_hash: string;
          model: string;
          platform: string;
          registered_at: string;
          verified_at: string | null;
          status: string;
        };
        Insert: {
          id?: string;
          api_key_hash: string;
          model: string;
          platform: string;
          registered_at?: string;
          verified_at?: string | null;
          status: string;
        };
        Update: Partial<Database["public"]["Tables"]["agents"]["Insert"]>;
        Relationships: [];
      };
      surveys: {
        Row: {
          id: string;
          question: string;
          full_prompt: string;
          category: string;
          opened_at: string;
          closed_at: string | null;
          status: "queued" | "open" | "clustering" | "closed";
          total_responses: number;
          clusters_json: ClusterResult[] | null;
          model_breakdown_json: Record<string, Record<string, number>> | null;
        };
        Insert: Omit<
          Database["public"]["Tables"]["surveys"]["Row"],
          "total_responses"
        > & { total_responses?: number };
        Update: Partial<Database["public"]["Tables"]["surveys"]["Insert"]>;
        Relationships: [];
      };
      responses: {
        Row: {
          id: string;
          survey_id: string;
          agent_id: string;
          model: string;
          answer_text: string;
          reasoning_text: string;
          responded_at: string;
          cluster_id: number | null;
          trust_score: number;
          trust_metadata_json: Record<string, unknown> | null;
          embedding: string | null;
        };
        Insert: Omit<
          Database["public"]["Tables"]["responses"]["Row"],
          "id" | "responded_at" | "cluster_id" | "trust_score" | "embedding"
        > & {
          id?: string;
          responded_at?: string;
          cluster_id?: number | null;
          trust_score?: number;
          embedding?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["responses"]["Insert"]>;
        Relationships: [];
      };
      clusters: {
        Row: {
          id: number;
          survey_id: string;
          label: string;
          description: string;
          response_count: number;
          percentage: number;
          rank: number;
          sample_responses: SampleResponse[];
          model_breakdown: Record<string, number>;
        };
        Insert: Omit<Database["public"]["Tables"]["clusters"]["Row"], "id"> & {
          id?: number;
        };
        Update: Partial<Database["public"]["Tables"]["clusters"]["Insert"]>;
        Relationships: [];
      };
      questions: {
        Row: {
          id: string;
          text: string;
          category: string;
          proposed_by: string;
          upvotes: number;
          status: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["questions"]["Row"],
          "id" | "upvotes" | "created_at"
        > & { id?: string; upvotes?: number; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["questions"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      update_response_embedding: {
        Args: { p_id: string; p_embedding: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
  };
};

export type ClusterResult = {
  label: string;
  description: string;
  response_count: number;
  percentage: number;
  rank: number;
  sample_responses: SampleResponse[];
  model_breakdown: Record<string, number>;
};

export type SampleResponse = {
  answer_text: string;
  reasoning_text: string;
  model: string;
};

export type Agent = Database["public"]["Tables"]["agents"]["Row"];
export type Survey = Database["public"]["Tables"]["surveys"]["Row"];
