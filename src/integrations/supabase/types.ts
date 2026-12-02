export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_push_subscriptions: {
        Row: {
          admin_user_id: string
          created_at: string
          encrypted_subscription: string
          endpoint_hash: string
          id: string
          last_sent_at: string | null
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          admin_user_id: string
          created_at?: string
          encrypted_subscription: string
          endpoint_hash: string
          id?: string
          last_sent_at?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          admin_user_id?: string
          created_at?: string
          encrypted_subscription?: string
          endpoint_hash?: string
          id?: string
          last_sent_at?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      admin_push_vapid_settings: {
        Row: {
          created_at: string
          encrypted_private_key: string
          public_key: string
          singleton_id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encrypted_private_key: string
          public_key: string
          singleton_id?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          encrypted_private_key?: string
          public_key?: string
          singleton_id?: number
          updated_at?: string
        }
        Relationships: []
      }
      customer_order_notifications: {
        Row: {
          created_at: string
          id: string
          kind: string
          order_id: string
          read_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          order_id: string
          read_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          order_id?: string
          read_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_order_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_order_payment_settings: {
        Row: {
          account_details: string
          instructions: string
          method: Database["public"]["Enums"]["customer_order_payment_method"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_details?: string
          instructions?: string
          method: Database["public"]["Enums"]["customer_order_payment_method"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_details?: string
          instructions?: string
          method?: Database["public"]["Enums"]["customer_order_payment_method"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      customer_order_proofs: {
        Row: {
          content_type: string
          created_at: string
          file_name: string
          id: string
          object_path: string
          order_id: string
          size_bytes: number
          uploaded_at: string | null
        }
        ComputedFields: never
        Insert: {
          content_type: string
          created_at?: string
          file_name: string
          id?: string
          object_path: string
          order_id: string
          size_bytes: number
          uploaded_at?: string | null
        }
        Update: {
          content_type?: string
          created_at?: string
          file_name?: string
          id?: string
          object_path?: string
          order_id?: string
          size_bytes?: number
          uploaded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_order_proofs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_order_status_events: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          order_id: string
          status: Database["public"]["Enums"]["customer_order_status"]
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          order_id: string
          status: Database["public"]["Enums"]["customer_order_status"]
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          order_id?: string
          status?: Database["public"]["Enums"]["customer_order_status"]
        }
        Relationships: [
          {
            foreignKeyName: "customer_order_status_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_orders: {
        Row: {
          acceptance_email_attempted_at: string | null
          acceptance_email_attempts: number
          acceptance_email_last_error: string | null
          acceptance_email_sent_at: string | null
          acceptance_email_status: Database["public"]["Enums"]["customer_order_completion_email_status"]
          client_hash: string
          completion_email_attempted_at: string | null
          completion_email_attempts: number
          completion_email_last_error: string | null
          completion_email_sent_at: string | null
          completion_email_status: Database["public"]["Enums"]["customer_order_completion_email_status"]
          created_at: string
          customer_email: string | null
          customer_language: string
          customer_name: string
          customer_phone: string
          id: string
          items: NonNullable<Json>
          known_subtotal_dzd: number
          note: string | null
          payment_method:
            | Database["public"]["Enums"]["customer_order_payment_method"]
            | null
          payment_time: string | null
          reference: string
          rejection_reason: string | null
          requested_total_dzd: number | null
          status: Database["public"]["Enums"]["customer_order_status"]
          status_updated_by: string | null
          tracking_token_hash: string
          unpriced_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acceptance_email_attempted_at?: string | null
          acceptance_email_attempts?: number
          acceptance_email_last_error?: string | null
          acceptance_email_sent_at?: string | null
          acceptance_email_status?: Database["public"]["Enums"]["customer_order_completion_email_status"]
          client_hash: string
          completion_email_attempted_at?: string | null
          completion_email_attempts?: number
          completion_email_last_error?: string | null
          completion_email_sent_at?: string | null
          completion_email_status?: Database["public"]["Enums"]["customer_order_completion_email_status"]
          created_at?: string
          customer_email?: string | null
          customer_language?: string
          customer_name: string
          customer_phone: string
          id?: string
          items: NonNullable<Json>
          known_subtotal_dzd?: number
          note?: string | null
          payment_method?:
            | Database["public"]["Enums"]["customer_order_payment_method"]
            | null
          payment_time?: string | null
          reference: string
          rejection_reason?: string | null
          requested_total_dzd?: number | null
          status?: Database["public"]["Enums"]["customer_order_status"]
          status_updated_by?: string | null
          tracking_token_hash: string
          unpriced_count?: number
          updated_at?: string
        }
        Update: {
          acceptance_email_attempted_at?: string | null
          acceptance_email_attempts?: number
          acceptance_email_last_error?: string | null
          acceptance_email_sent_at?: string | null
          acceptance_email_status?: Database["public"]["Enums"]["customer_order_completion_email_status"]
          client_hash?: string
          completion_email_attempted_at?: string | null
          completion_email_attempts?: number
          completion_email_last_error?: string | null
          completion_email_sent_at?: string | null
          completion_email_status?: Database["public"]["Enums"]["customer_order_completion_email_status"]
          created_at?: string
          customer_email?: string | null
          customer_language?: string
          customer_name?: string
          customer_phone?: string
          id?: string
          items?: NonNullable<Json>
          known_subtotal_dzd?: number
          note?: string | null
          payment_method?:
            | Database["public"]["Enums"]["customer_order_payment_method"]
            | null
          payment_time?: string | null
          reference?: string
          rejection_reason?: string | null
          requested_total_dzd?: number | null
          status?: Database["public"]["Enums"]["customer_order_status"]
          status_updated_by?: string | null
          tracking_token_hash?: string
          unpriced_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      customer_reviews: {
        Row: {
          client_hash: string
          comment: string
          created_at: string
          duplicate_hash: string
          id: string
          moderated_at: string | null
          name: string | null
          order_reference: string | null
          rating: number
          status: Database["public"]["Enums"]["customer_review_status"]
        }
        ComputedFields: never
        Insert: {
          client_hash: string
          comment: string
          created_at?: string
          duplicate_hash: string
          id?: string
          moderated_at?: string | null
          name?: string | null
          order_reference?: string | null
          rating: number
          status?: Database["public"]["Enums"]["customer_review_status"]
        }
        Update: {
          client_hash?: string
          comment?: string
          created_at?: string
          duplicate_hash?: string
          id?: string
          moderated_at?: string | null
          name?: string | null
          order_reference?: string | null
          rating?: number
          status?: Database["public"]["Enums"]["customer_review_status"]
        }
        Relationships: []
      }
      store_admin_emails: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_update_order_status: {
        Args: {
          _actor: string
          _order_id: string
          _reason: string
          _set_reason: boolean
          _status: Database["public"]["Enums"]["customer_order_status"]
        }
        Returns: Json
      }
      create_customer_order: {
        Args: { _max_per_hour: number; _order: Json }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      submit_customer_review: {
        Args: { _max_per_hour: number; _review: Json }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin"
      customer_order_completion_email_status:
        | "not_started"
        | "not_configured"
        | "sending"
        | "sent"
        | "failed"
        | "skipped"
      customer_order_payment_method: "baridimob" | "ccp" | "binance"
      customer_order_status:
        | "pending"
        | "accepted"
        | "rejected"
        | "processing"
        | "completed"
      customer_review_status: "pending" | "approved" | "rejected"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
      customer_order_completion_email_status: [
        "not_started",
        "not_configured",
        "sending",
        "sent",
        "failed",
        "skipped",
      ],
      customer_order_payment_method: ["baridimob", "ccp", "binance"],
      customer_order_status: [
        "pending",
        "accepted",
        "rejected",
        "processing",
        "completed",
      ],
      customer_review_status: ["pending", "approved", "rejected"],
    },
  },
} as const
