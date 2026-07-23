export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      order_items: {
        Row: {
          created_at: string
          estimated_unit_price: number | null
          final_unit_price: number | null
          id: string
          name: string
          notes: string | null
          order_id: string
          quantity: number
          status: Database["public"]["Enums"]["item_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          estimated_unit_price?: number | null
          final_unit_price?: number | null
          id?: string
          name: string
          notes?: string | null
          order_id: string
          quantity: number
          status?: Database["public"]["Enums"]["item_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          estimated_unit_price?: number | null
          final_unit_price?: number | null
          id?: string
          name?: string
          notes?: string | null
          order_id?: string
          quantity?: number
          status?: Database["public"]["Enums"]["item_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          delivered_at: string | null
          id: string
          payment_confirmed_at: string | null
          payment_rejection_reason: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          requester_id: string
          session_id: string
          status: Database["public"]["Enums"]["order_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          delivered_at?: string | null
          id?: string
          payment_confirmed_at?: string | null
          payment_rejection_reason?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          requester_id: string
          session_id: string
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          id?: string
          payment_confirmed_at?: string | null
          payment_rejection_reason?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          requester_id?: string
          session_id?: string
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "titip_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_accounts: {
        Row: {
          account_holder_name: string
          account_number: string
          created_at: string
          id: string
          is_default: boolean
          provider: string
          updated_at: string
          user_id: string
        }
        Insert: {
          account_holder_name: string
          account_number: string
          created_at?: string
          id?: string
          is_default?: boolean
          provider: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_holder_name?: string
          account_number?: string
          created_at?: string
          id?: string
          is_default?: boolean
          provider?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_proofs: {
        Row: {
          id: string
          is_active: boolean
          mime_type: string
          order_id: string
          rejected_at: string | null
          size_bytes: number
          storage_path: string
          submitted_at: string | null
          uploader_id: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          id?: string
          is_active?: boolean
          mime_type: string
          order_id: string
          rejected_at?: string | null
          size_bytes: number
          storage_path: string
          submitted_at?: string | null
          uploader_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          id?: string
          is_active?: boolean
          mime_type?: string
          order_id?: string
          rejected_at?: string | null
          size_bytes?: number
          storage_path?: string
          submitted_at?: string | null
          uploader_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_proofs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_proofs_uploader_id_fkey"
            columns: ["uploader_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_proofs_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      session_participants: {
        Row: {
          id: string
          joined_at: string
          role: string
          session_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          role: string
          session_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_participants_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "titip_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      titip_sessions: {
        Row: {
          buyer_id: string
          cancelled_at: string | null
          closed_at: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          destination: string
          estimated_departure_at: string | null
          id: string
          order_deadline: string
          payment_account_holder_snapshot: string
          payment_account_number_snapshot: string
          payment_provider_snapshot: string
          shopping_started_at: string | null
          status: Database["public"]["Enums"]["session_status"]
          updated_at: string
        }
        Insert: {
          buyer_id: string
          cancelled_at?: string | null
          closed_at?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          destination: string
          estimated_departure_at?: string | null
          id?: string
          order_deadline: string
          payment_account_holder_snapshot: string
          payment_account_number_snapshot: string
          payment_provider_snapshot: string
          shopping_started_at?: string | null
          status?: Database["public"]["Enums"]["session_status"]
          updated_at?: string
        }
        Update: {
          buyer_id?: string
          cancelled_at?: string | null
          closed_at?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          destination?: string
          estimated_departure_at?: string | null
          id?: string
          order_deadline?: string
          payment_account_holder_snapshot?: string
          payment_account_number_snapshot?: string
          payment_provider_snapshot?: string
          shopping_started_at?: string | null
          status?: Database["public"]["Enums"]["session_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "titip_sessions_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_titip_session: {
        Args: { p_session_id: string }
        Returns: boolean
      }
      can_delete_payment_proof_object: {
        Args: { p_object_name: string }
        Returns: boolean
      }
      can_read_titip_order: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      can_read_payment_proof_object: {
        Args: { p_object_name: string }
        Returns: boolean
      }
      can_upload_payment_proof_object: {
        Args: { p_object_name: string }
        Returns: boolean
      }
      can_view_workflow_profile: {
        Args: { p_profile_id: string }
        Returns: boolean
      }
      cancel_titip_order: {
        Args: { p_order_id: string }
        Returns: undefined
      }
      create_titip_session: {
        Args: {
          p_description: string | null
          p_destination: string
          p_estimated_departure_at: string | null
          p_order_deadline: string
          p_payment_account_holder: string | null
          p_payment_account_id: string | null
          p_payment_account_number: string | null
          p_payment_provider: string | null
        }
        Returns: string
      }
      current_titip_user_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      discard_payment_proof: {
        Args: { p_proof_id: string }
        Returns: undefined
      }
      finalize_payment_proof: {
        Args: { p_proof_id: string }
        Returns: undefined
      }
      get_payment_proof_summary: {
        Args: { p_order_id: string }
        Returns: {
          mime_type: string
          proof_id: string
          rejected_at: string | null
          size_bytes: number
          submitted_at: string
          verified_at: string | null
        }[]
      }
      prepare_payment_proof: {
        Args: {
          p_mime_type: string
          p_order_id: string
          p_size_bytes: number
        }
        Returns: {
          object_path: string
          proof_id: string
        }[]
      }
      review_payment_proof: {
        Args: {
          p_decision: string
          p_order_id: string
          p_rejection_reason: string | null
        }
        Returns: undefined
      }
      transition_titip_session: {
        Args: {
          p_session_id: string
          p_target_status: Database["public"]["Enums"]["session_status"]
        }
        Returns: undefined
      }
      update_titip_item: {
        Args: {
          p_final_unit_price: number | null
          p_item_id: string
          p_target_status: Database["public"]["Enums"]["item_status"]
        }
        Returns: undefined
      }
      upsert_titip_order: {
        Args: { p_items: Json; p_session_id: string }
        Returns: string
      }
    }
    Enums: {
      item_status:
        | "REQUESTED"
        | "PURCHASED"
        | "UNAVAILABLE"
        | "DELIVERED"
        | "CANCELLED"
      order_status:
        | "REQUESTED"
        | "PARTIALLY_PURCHASED"
        | "PURCHASED"
        | "UNAVAILABLE"
        | "DELIVERED"
        | "CANCELLED"
      payment_status: "UNPAID" | "PROOF_SUBMITTED" | "PROOF_REJECTED" | "PAID"
      session_status: "OPEN" | "CLOSED" | "SHOPPING" | "COMPLETED" | "CANCELLED"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      item_status: [
        "REQUESTED",
        "PURCHASED",
        "UNAVAILABLE",
        "DELIVERED",
        "CANCELLED",
      ],
      order_status: [
        "REQUESTED",
        "PARTIALLY_PURCHASED",
        "PURCHASED",
        "UNAVAILABLE",
        "DELIVERED",
        "CANCELLED",
      ],
      payment_status: ["UNPAID", "PROOF_SUBMITTED", "PROOF_REJECTED", "PAID"],
      session_status: ["OPEN", "CLOSED", "SHOPPING", "COMPLETED", "CANCELLED"],
    },
  },
} as const

