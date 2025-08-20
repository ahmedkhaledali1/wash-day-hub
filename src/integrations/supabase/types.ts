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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      companies: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          domain_identifier: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          state: string | null
          status: Database["public"]["Enums"]["company_status"]
          updated_at: string
          zip_code: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          domain_identifier?: string | null
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["company_status"]
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          domain_identifier?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["company_status"]
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      company_invites: {
        Row: {
          accepted_at: string | null
          company_id: string
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          metadata: Json | null
          token: string
        }
        Insert: {
          accepted_at?: string | null
          company_id: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          metadata?: Json | null
          token: string
        }
        Update: {
          accepted_at?: string | null
          company_id?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          metadata?: Json | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_invites_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_payment_methods: {
        Row: {
          company_id: string
          created_at: string
          display_order: number
          editable: boolean
          enabled: boolean
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          display_order?: number
          editable?: boolean
          enabled?: boolean
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          display_order?: number
          editable?: boolean
          enabled?: boolean
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_payment_methods_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_seed_history: {
        Row: {
          company_id: string | null
          id: string
          items_added: number | null
          last_seeded_at: string | null
          master_data_version: string | null
          services_added: number | null
        }
        Insert: {
          company_id?: string | null
          id?: string
          items_added?: number | null
          last_seeded_at?: string | null
          master_data_version?: string | null
          services_added?: number | null
        }
        Update: {
          company_id?: string | null
          id?: string
          items_added?: number | null
          last_seeded_at?: string | null
          master_data_version?: string | null
          services_added?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "company_seed_history_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_service_items: {
        Row: {
          active: boolean
          company_id: string
          created_at: string
          display_order: number
          icon: string | null
          id: string
          image_url: string | null
          name: string
          price: number
          service_id: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          company_id: string
          created_at?: string
          display_order?: number
          icon?: string | null
          id?: string
          image_url?: string | null
          name: string
          price: number
          service_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          company_id?: string
          created_at?: string
          display_order?: number
          icon?: string | null
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          service_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_service_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_service_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "company_services"
            referencedColumns: ["id"]
          },
        ]
      }
      company_services: {
        Row: {
          active: boolean
          company_id: string
          created_at: string
          display_order: number
          id: string
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          company_id: string
          created_at?: string
          display_order?: number
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          company_id?: string
          created_at?: string
          display_order?: number
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_services_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_subscriptions: {
        Row: {
          amount_paid: number
          auto_renew: boolean
          billing_period: string
          company_id: string
          created_at: string
          created_by: string | null
          end_date: string
          id: string
          plan_id: string
          start_date: string
          status: string
          updated_at: string
        }
        Insert: {
          amount_paid: number
          auto_renew?: boolean
          billing_period: string
          company_id: string
          created_at?: string
          created_by?: string | null
          end_date: string
          id?: string
          plan_id: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_paid?: number
          auto_renew?: boolean
          billing_period?: string
          company_id?: string
          created_at?: string
          created_by?: string | null
          end_date?: string
          id?: string
          plan_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_subscriptions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      master_service_categories: {
        Row: {
          active: boolean
          created_at: string | null
          display_order: number
          id: string
          name: string
          slug: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          active?: boolean
          created_at?: string | null
          display_order?: number
          id?: string
          name: string
          slug: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string | null
          display_order?: number
          id?: string
          name?: string
          slug?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "master_service_categories_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      master_service_items: {
        Row: {
          active: boolean
          category_id: string | null
          created_at: string | null
          display_order: number
          icon: string | null
          id: string
          name: string
          price: number
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          active?: boolean
          category_id?: string | null
          created_at?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          name: string
          price: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          active?: boolean
          category_id?: string | null
          created_at?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          name?: string
          price?: number
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "master_service_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "master_service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "master_service_items_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          changed_at: string | null
          changed_by: string
          id: string
          new_status: string
          new_sub_status: string | null
          notes: string | null
          order_id: string
          previous_status: string | null
          previous_sub_status: string | null
        }
        Insert: {
          changed_at?: string | null
          changed_by: string
          id?: string
          new_status: string
          new_sub_status?: string | null
          notes?: string | null
          order_id: string
          previous_status?: string | null
          previous_sub_status?: string | null
        }
        Update: {
          changed_at?: string | null
          changed_by?: string
          id?: string
          new_status?: string
          new_sub_status?: string | null
          notes?: string | null
          order_id?: string
          previous_status?: string | null
          previous_sub_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_statuses: {
        Row: {
          color: string
          company_id: string
          created_at: string | null
          display_order: number
          id: string
          is_system_default: boolean
          is_visible: boolean
          name: string
          slug: string
          updated_at: string | null
        }
        Insert: {
          color?: string
          company_id: string
          created_at?: string | null
          display_order?: number
          id?: string
          is_system_default?: boolean
          is_visible?: boolean
          name: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          color?: string
          company_id?: string
          created_at?: string | null
          display_order?: number
          id?: string
          is_system_default?: boolean
          is_visible?: boolean
          name?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_statuses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      order_sub_status_categories: {
        Row: {
          company_id: string
          created_at: string
          id: string
          is_active: boolean
          label: string
          updated_at: string
          value: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          updated_at?: string
          value: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          updated_at?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_sub_status_categories_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      order_sub_statuses: {
        Row: {
          category: string
          color: string
          company_id: string
          created_at: string | null
          display_order: number
          icon: string | null
          id: string
          is_system_default: boolean
          is_visible: boolean
          name: string
          slug: string
          updated_at: string | null
        }
        Insert: {
          category?: string
          color?: string
          company_id: string
          created_at?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          is_system_default?: boolean
          is_visible?: boolean
          name: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          color?: string
          company_id?: string
          created_at?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          is_system_default?: boolean
          is_visible?: boolean
          name?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_sub_statuses_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          adjustment_amount: number | null
          amount_received: number | null
          cancellation_attachments: string[] | null
          cancellation_reason: string | null
          company_id: string
          created_at: string
          customer_id: string | null
          delivery_date: string | null
          employee_id: string
          employee_notes: string | null
          id: string
          items: Json | null
          notes: string | null
          order_number: string
          payment_method: string | null
          payment_timing: string | null
          pickup_date: string | null
          pictures_urls: string[] | null
          qr_code_token: string
          ready_date: string | null
          status: string
          sub_status: string | null
          total_amount: number | null
          updated_at: string
        }
        Insert: {
          adjustment_amount?: number | null
          amount_received?: number | null
          cancellation_attachments?: string[] | null
          cancellation_reason?: string | null
          company_id: string
          created_at?: string
          customer_id?: string | null
          delivery_date?: string | null
          employee_id: string
          employee_notes?: string | null
          id?: string
          items?: Json | null
          notes?: string | null
          order_number: string
          payment_method?: string | null
          payment_timing?: string | null
          pickup_date?: string | null
          pictures_urls?: string[] | null
          qr_code_token: string
          ready_date?: string | null
          status?: string
          sub_status?: string | null
          total_amount?: number | null
          updated_at?: string
        }
        Update: {
          adjustment_amount?: number | null
          amount_received?: number | null
          cancellation_attachments?: string[] | null
          cancellation_reason?: string | null
          company_id?: string
          created_at?: string
          customer_id?: string | null
          delivery_date?: string | null
          employee_id?: string
          employee_notes?: string | null
          id?: string
          items?: Json | null
          notes?: string | null
          order_number?: string
          payment_method?: string | null
          payment_timing?: string | null
          pickup_date?: string | null
          pictures_urls?: string[] | null
          qr_code_token?: string
          ready_date?: string | null
          status?: string
          sub_status?: string | null
          total_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      phone_verifications: {
        Row: {
          company_id: string
          created_at: string
          expires_at: string
          id: string
          otp_code: string
          phone_number: string
          verified: boolean
        }
        Insert: {
          company_id: string
          created_at?: string
          expires_at: string
          id?: string
          otp_code: string
          phone_number: string
          verified?: boolean
        }
        Update: {
          company_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          otp_code?: string
          phone_number?: string
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "phone_verifications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          company_id: string | null
          created_at: string
          email: string
          first_name: string | null
          id: string
          is_active: boolean
          last_name: string | null
          phone: string | null
          phone_number: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          email: string
          first_name?: string | null
          id: string
          is_active?: boolean
          last_name?: string | null
          phone?: string | null
          phone_number?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          is_active?: boolean
          last_name?: string | null
          phone?: string | null
          phone_number?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_audit_log: {
        Row: {
          action_type: string
          company_id: string
          id: string
          new_values: Json | null
          notes: string | null
          old_values: Json | null
          performed_at: string
          performed_by: string
          subscription_id: string
        }
        Insert: {
          action_type: string
          company_id: string
          id?: string
          new_values?: Json | null
          notes?: string | null
          old_values?: Json | null
          performed_at?: string
          performed_by: string
          subscription_id: string
        }
        Update: {
          action_type?: string
          company_id?: string
          id?: string
          new_values?: Json | null
          notes?: string | null
          old_values?: Json | null
          performed_at?: string
          performed_by?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_audit_log_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_audit_log_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "company_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_payments: {
        Row: {
          amount: number
          billing_period: string
          company_id: string
          created_at: string
          id: string
          notes: string | null
          payment_date: string
          payment_method: string
          payment_period_end: string | null
          payment_period_start: string | null
          payment_proof_filename: string | null
          payment_proof_url: string | null
          recorded_by: string
          subscription_id: string
        }
        Insert: {
          amount: number
          billing_period: string
          company_id: string
          created_at?: string
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string
          payment_period_end?: string | null
          payment_period_start?: string | null
          payment_proof_filename?: string | null
          payment_proof_url?: string | null
          recorded_by: string
          subscription_id: string
        }
        Update: {
          amount?: number
          billing_period?: string
          company_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string
          payment_period_end?: string | null
          payment_period_start?: string | null
          payment_proof_filename?: string | null
          payment_proof_url?: string | null
          recorded_by?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_payments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "company_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plan_changes: {
        Row: {
          change_notes: string | null
          change_type: string
          changed_at: string
          changed_by: string
          id: string
          new_values: Json | null
          old_values: Json | null
          plan_id: string
        }
        Insert: {
          change_notes?: string | null
          change_type: string
          changed_at?: string
          changed_by: string
          id?: string
          new_values?: Json | null
          old_values?: Json | null
          plan_id: string
        }
        Update: {
          change_notes?: string | null
          change_type?: string
          changed_at?: string
          changed_by?: string
          id?: string
          new_values?: Json | null
          old_values?: Json | null
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_plan_changes_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          annual_price: number
          created_at: string
          description: string | null
          display_order: number
          features: Json
          id: string
          is_active: boolean
          max_customers: number | null
          max_orders: number | null
          monthly_price: number
          name: string
          updated_at: string
        }
        Insert: {
          annual_price: number
          created_at?: string
          description?: string | null
          display_order?: number
          features?: Json
          id?: string
          is_active?: boolean
          max_customers?: number | null
          max_orders?: number | null
          monthly_price: number
          name: string
          updated_at?: string
        }
        Update: {
          annual_price?: number
          created_at?: string
          description?: string | null
          display_order?: number
          features?: Json
          id?: string
          is_active?: boolean
          max_customers?: number | null
          max_orders?: number | null
          monthly_price?: number
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      subscription_upgrade_requests: {
        Row: {
          admin_notes: string | null
          company_id: string
          created_at: string
          current_plan_id: string
          id: string
          request_reason: string | null
          requested_at: string
          requested_billing_period: string
          requested_by: string
          requested_plan_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          company_id: string
          created_at?: string
          current_plan_id: string
          id?: string
          request_reason?: string | null
          requested_at?: string
          requested_billing_period: string
          requested_by: string
          requested_plan_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          company_id?: string
          created_at?: string
          current_plan_id?: string
          id?: string
          request_reason?: string | null
          requested_at?: string
          requested_billing_period?: string
          requested_by?: string
          requested_plan_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_upgrade_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_upgrade_requests_current_plan_id_fkey"
            columns: ["current_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_upgrade_requests_requested_plan_id_fkey"
            columns: ["requested_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_customer_profile: {
        Args: {
          p_company_id: string
          p_email: string
          p_first_name: string
          p_last_name: string
          p_phone_number: string
        }
        Returns: string
      }
      generate_order_number: {
        Args: { company_id: string }
        Returns: string
      }
      get_detailed_order_info: {
        Args: { order_id: string }
        Returns: {
          customer_info: Json
          detailed_items: Json
          employee_info: Json
          order_info: Json
          payment_details: Json
          timeline: Json
        }[]
      }
      get_plan_subscriber_count: {
        Args: { plan_id_param: string }
        Returns: {
          active_count: number
          expired_count: number
          suspended_count: number
          total_count: number
        }[]
      }
      get_user_company_id: {
        Args: { user_id: string }
        Returns: string
      }
      get_user_role: {
        Args: { user_id: string }
        Returns: Database["public"]["Enums"]["user_role"]
      }
      has_active_subscribers: {
        Args: { plan_id_param: string }
        Returns: boolean
      }
      is_super_admin: {
        Args: { user_id: string }
        Returns: boolean
      }
      seed_default_order_statuses: {
        Args: { company_id_param: string }
        Returns: undefined
      }
      update_expired_subscriptions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      company_status: "active" | "inactive" | "suspended"
      user_role: "super_admin" | "company_admin" | "employee" | "customer"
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
  public: {
    Enums: {
      company_status: ["active", "inactive", "suspended"],
      user_role: ["super_admin", "company_admin", "employee", "customer"],
    },
  },
} as const
