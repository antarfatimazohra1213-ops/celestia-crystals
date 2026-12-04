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
      admin_site_notifications: {
        Row: {
          created_at: string
          dedupe_key: string
          id: string
          kind: string
          link: string
          read_at: string | null
          title_ar: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key: string
          id?: string
          kind: string
          link?: string
          read_at?: string | null
          title_ar: string
          title_en: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          id?: string
          kind?: string
          link?: string
          read_at?: string | null
          title_ar?: string
          title_en?: string
        }
        Relationships: []
      }
      catalog_discounts: {
        Row: {
          active: boolean
          created_at: string
          detail_ar: string
          detail_en: string
          ends_at: string | null
          id: string
          package_id: string
          sale_price_dzd: number
          starts_at: string | null
          title_ar: string
          title_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          detail_ar?: string
          detail_en?: string
          ends_at?: string | null
          id?: string
          package_id: string
          sale_price_dzd: number
          starts_at?: string | null
          title_ar?: string
          title_en: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          detail_ar?: string
          detail_en?: string
          ends_at?: string | null
          id?: string
          package_id?: string
          sale_price_dzd?: number
          starts_at?: string | null
          title_ar?: string
          title_en?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_discounts_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "catalog_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_games: {
        Row: {
          available: boolean
          category: string
          created_at: string
          currency_ar: string
          currency_en: string
          description_ar: string
          description_en: string
          featured: boolean
          image: string
          name: string
          name_ar: string
          popular: boolean
          position: number
          slug: string
          tagline_ar: string
          tagline_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          category?: string
          created_at?: string
          currency_ar?: string
          currency_en?: string
          description_ar?: string
          description_en?: string
          featured?: boolean
          image?: string
          name: string
          name_ar?: string
          popular?: boolean
          position?: number
          slug: string
          tagline_ar?: string
          tagline_en?: string
          updated_at?: string
        }
        Update: {
          available?: boolean
          category?: string
          created_at?: string
          currency_ar?: string
          currency_en?: string
          description_ar?: string
          description_en?: string
          featured?: boolean
          image?: string
          name?: string
          name_ar?: string
          popular?: boolean
          position?: number
          slug?: string
          tagline_ar?: string
          tagline_en?: string
          updated_at?: string
        }
        Relationships: []
      }
      catalog_packages: {
        Row: {
          amount: number | null
          available: boolean
          created_at: string
          game_slug: string
          id: string
          name_ar: string | null
          name_en: string | null
          position: number
          price_dzd: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          available?: boolean
          created_at?: string
          game_slug: string
          id: string
          name_ar?: string | null
          name_en?: string | null
          position?: number
          price_dzd?: number | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          available?: boolean
          created_at?: string
          game_slug?: string
          id?: string
          name_ar?: string | null
          name_en?: string | null
          position?: number
          price_dzd?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_packages_game_slug_fkey"
            columns: ["game_slug"]
            isOneToOne: false
            referencedRelation: "catalog_games"
            referencedColumns: ["slug"]
          },
        ]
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
      customer_status_notifications: {
        Row: {
          created_at: string
          id: string
          order_id: string
          read_at: string | null
          status: Database["public"]["Enums"]["customer_order_status"]
          status_event_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          read_at?: string | null
          status: Database["public"]["Enums"]["customer_order_status"]
          status_event_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          read_at?: string | null
          status?: Database["public"]["Enums"]["customer_order_status"]
          status_event_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_status_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_status_notifications_status_event_id_fkey"
            columns: ["status_event_id"]
            isOneToOne: true
            referencedRelation: "customer_order_status_events"
            referencedColumns: ["id"]
          },
        ]
      }
      legacy_user_identities: {
        Row: {
          auth_user_id: string | null
          imported_at: string
          linked_at: string | null
          original_memberships: NonNullable<Json>
          original_user_id: string
          profile_fields: NonNullable<Json>
          verified_email: string
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          imported_at?: string
          linked_at?: string | null
          original_memberships?: NonNullable<Json>
          original_user_id: string
          profile_fields?: NonNullable<Json>
          verified_email: string
        }
        Update: {
          auth_user_id?: string | null
          imported_at?: string
          linked_at?: string | null
          original_memberships?: NonNullable<Json>
          original_user_id?: string
          profile_fields?: NonNullable<Json>
          verified_email?: string
        }
        Relationships: []
      }
      promotional_banner_images: {
        Row: {
          admin_user_id: string
          content_type: string
          created_at: string
          height: number | null
          id: string
          object_path: string | null
          size_bytes: number
          source_path: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          admin_user_id: string
          content_type: string
          created_at?: string
          height?: number | null
          id?: string
          object_path?: string | null
          size_bytes: number
          source_path: string
          width?: number | null
        }
        Update: {
          admin_user_id?: string
          content_type?: string
          created_at?: string
          height?: number | null
          id?: string
          object_path?: string | null
          size_bytes?: number
          source_path?: string
          width?: number | null
        }
        Relationships: []
      }
      promotional_banner_state: {
        Row: {
          id: number
          initialized_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          initialized_at?: string
        }
        Update: {
          id?: number
          initialized_at?: string
        }
        Relationships: []
      }
      promotional_banners: {
        Row: {
          active: boolean
          builtin_image: string | null
          created_at: string
          destination: string | null
          id: string
          image_id: string | null
          position: number
          title_ar: string
          title_en: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          builtin_image?: string | null
          created_at?: string
          destination?: string | null
          id?: string
          image_id?: string | null
          position?: number
          title_ar: string
          title_en: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          builtin_image?: string | null
          created_at?: string
          destination?: string | null
          id?: string
          image_id?: string | null
          position?: number
          title_ar?: string
          title_en?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotional_banners_image_id_fkey"
            columns: ["image_id"]
            isOneToOne: false
            referencedRelation: "promotional_banner_images"
            referencedColumns: ["id"]
          },
        ]
      }
      site_content: {
        Row: {
          key: string
          updated_at: string
          value_ar: string
          value_en: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value_ar?: string
          value_en?: string
          visible?: boolean
        }
        Update: {
          key?: string
          updated_at?: string
          value_ar?: string
          value_en?: string
          visible?: boolean
        }
        Relationships: []
      }
      store_admin_bindings: {
        Row: {
          claimed_at: string
          clerk_user_id: string
          singleton_id: number
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          clerk_user_id: string
          singleton_id?: number
        }
        Update: {
          claimed_at?: string
          clerk_user_id?: string
          singleton_id?: number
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
      store_settings: {
        Row: {
          catalog_seeded_at: string | null
          contact_email: string | null
          currency: string
          exchange_rates: NonNullable<Json>
          facebook_url: string | null
          id: number
          instagram_url: string | null
          max_qty: number
          messenger_url: string | null
          store_name: string
          updated_at: string
          updated_by: string | null
          whatsapp_display: string
          whatsapp_number: string
        }
        ComputedFields: never
        Insert: {
          catalog_seeded_at?: string | null
          contact_email?: string | null
          currency?: string
          exchange_rates?: NonNullable<Json>
          facebook_url?: string | null
          id?: number
          instagram_url?: string | null
          max_qty?: number
          messenger_url?: string | null
          store_name?: string
          updated_at?: string
          updated_by?: string | null
          whatsapp_display?: string
          whatsapp_number?: string
        }
        Update: {
          catalog_seeded_at?: string | null
          contact_email?: string | null
          currency?: string
          exchange_rates?: NonNullable<Json>
          facebook_url?: string | null
          id?: number
          instagram_url?: string | null
          max_qty?: number
          messenger_url?: string | null
          store_name?: string
          updated_at?: string
          updated_by?: string | null
          whatsapp_display?: string
          whatsapp_number?: string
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
      wallet_accounts: {
        Row: {
          balance_dzd: number
          clerk_user_id: string
          created_at: string
          customer_email: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance_dzd?: number
          clerk_user_id: string
          created_at?: string
          customer_email?: string | null
          id?: string
          updated_at?: string
        }
        Update: {
          balance_dzd?: number
          clerk_user_id?: string
          created_at?: string
          customer_email?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      wallet_notifications: {
        Row: {
          amount_dzd: number | null
          clerk_user_id: string
          created_at: string
          id: string
          read_at: string | null
          reference_id: string
          reference_label: string | null
          type: Database["public"]["Enums"]["wallet_notification_type"]
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          amount_dzd?: number | null
          clerk_user_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          reference_id: string
          reference_label?: string | null
          type: Database["public"]["Enums"]["wallet_notification_type"]
          wallet_id: string
        }
        Update: {
          amount_dzd?: number | null
          clerk_user_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          reference_id?: string
          reference_label?: string | null
          type?: Database["public"]["Enums"]["wallet_notification_type"]
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_notifications_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallet_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_order_payments: {
        Row: {
          admin_note: string | null
          amount_dzd: number
          clerk_user_id: string
          created_at: string
          id: string
          order_reference: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["wallet_order_payment_status"]
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount_dzd: number
          clerk_user_id: string
          created_at?: string
          id?: string
          order_reference: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["wallet_order_payment_status"]
          wallet_id: string
        }
        Update: {
          admin_note?: string | null
          amount_dzd?: number
          clerk_user_id?: string
          created_at?: string
          id?: string
          order_reference?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["wallet_order_payment_status"]
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_order_payments_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallet_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_payment_method_settings: {
        Row: {
          compliance_confirmed_at: string | null
          compliance_confirmed_by: string | null
          enabled: boolean
          instructions: string
          method: Database["public"]["Enums"]["wallet_payment_method"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          compliance_confirmed_at?: string | null
          compliance_confirmed_by?: string | null
          enabled?: boolean
          instructions?: string
          method: Database["public"]["Enums"]["wallet_payment_method"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          compliance_confirmed_at?: string | null
          compliance_confirmed_by?: string | null
          enabled?: boolean
          instructions?: string
          method?: Database["public"]["Enums"]["wallet_payment_method"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      wallet_refunds: {
        Row: {
          admin_note: string | null
          amount_dzd: number
          clerk_user_id: string
          created_at: string
          id: string
          order_reference: string
          reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["wallet_refund_status"]
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount_dzd: number
          clerk_user_id: string
          created_at?: string
          id?: string
          order_reference: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["wallet_refund_status"]
          wallet_id: string
        }
        Update: {
          admin_note?: string | null
          amount_dzd?: number
          clerk_user_id?: string
          created_at?: string
          id?: string
          order_reference?: string
          reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["wallet_refund_status"]
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_refunds_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallet_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_top_ups: {
        Row: {
          admin_note: string | null
          amount_dzd: number
          clerk_user_id: string
          created_at: string
          credited_amount_dzd: number | null
          id: string
          method: Database["public"]["Enums"]["wallet_payment_method"]
          payment_reference: string | null
          proof_data: string | null
          proof_mime_type: string | null
          proof_sha256: string | null
          request_reference: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["wallet_top_up_status"]
          submitted_at: string | null
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount_dzd: number
          clerk_user_id: string
          created_at?: string
          credited_amount_dzd?: number | null
          id?: string
          method: Database["public"]["Enums"]["wallet_payment_method"]
          payment_reference?: string | null
          proof_data?: string | null
          proof_mime_type?: string | null
          proof_sha256?: string | null
          request_reference?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["wallet_top_up_status"]
          submitted_at?: string | null
          wallet_id: string
        }
        Update: {
          admin_note?: string | null
          amount_dzd?: number
          clerk_user_id?: string
          created_at?: string
          credited_amount_dzd?: number | null
          id?: string
          method?: Database["public"]["Enums"]["wallet_payment_method"]
          payment_reference?: string | null
          proof_data?: string | null
          proof_mime_type?: string | null
          proof_sha256?: string | null
          request_reference?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["wallet_top_up_status"]
          submitted_at?: string | null
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_top_ups_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallet_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          actor_clerk_user_id: string | null
          amount_dzd: number
          balance_after_dzd: number
          clerk_user_id: string
          created_at: string
          direction: Database["public"]["Enums"]["wallet_transaction_direction"]
          id: string
          idempotency_key: string
          kind: Database["public"]["Enums"]["wallet_transaction_kind"]
          memo: string | null
          payment_method:
            | Database["public"]["Enums"]["wallet_payment_method"]
            | null
          reference_id: string
          reference_label: string | null
          reference_type: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          actor_clerk_user_id?: string | null
          amount_dzd: number
          balance_after_dzd: number
          clerk_user_id: string
          created_at?: string
          direction: Database["public"]["Enums"]["wallet_transaction_direction"]
          id?: string
          idempotency_key: string
          kind: Database["public"]["Enums"]["wallet_transaction_kind"]
          memo?: string | null
          payment_method?:
            | Database["public"]["Enums"]["wallet_payment_method"]
            | null
          reference_id: string
          reference_label?: string | null
          reference_type: string
          wallet_id: string
        }
        Update: {
          actor_clerk_user_id?: string | null
          amount_dzd?: number
          balance_after_dzd?: number
          clerk_user_id?: string
          created_at?: string
          direction?: Database["public"]["Enums"]["wallet_transaction_direction"]
          id?: string
          idempotency_key?: string
          kind?: Database["public"]["Enums"]["wallet_transaction_kind"]
          memo?: string | null
          payment_method?:
            | Database["public"]["Enums"]["wallet_payment_method"]
            | null
          reference_id?: string
          reference_label?: string | null
          reference_type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallet_accounts"
            referencedColumns: ["id"]
          },
        ]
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
      wallet_notification_type:
        | "top_up_approved"
        | "top_up_rejected"
        | "refund_credited"
        | "order_payment_approved"
        | "order_payment_rejected"
      wallet_order_payment_status: "pending" | "approved" | "rejected"
      wallet_payment_method: "baridimob" | "ccp" | "binance"
      wallet_refund_status: "pending" | "credited" | "rejected"
      wallet_top_up_status:
        | "awaiting_proof"
        | "pending"
        | "approved"
        | "rejected"
      wallet_transaction_direction: "credit" | "debit"
      wallet_transaction_kind: "top_up" | "refund" | "order_payment"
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
      wallet_notification_type: [
        "top_up_approved",
        "top_up_rejected",
        "refund_credited",
        "order_payment_approved",
        "order_payment_rejected",
      ],
      wallet_order_payment_status: ["pending", "approved", "rejected"],
      wallet_payment_method: ["baridimob", "ccp", "binance"],
      wallet_refund_status: ["pending", "credited", "rejected"],
      wallet_top_up_status: [
        "awaiting_proof",
        "pending",
        "approved",
        "rejected",
      ],
      wallet_transaction_direction: ["credit", "debit"],
      wallet_transaction_kind: ["top_up", "refund", "order_payment"],
    },
  },
} as const
