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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      billing_charges: {
        Row: {
          base_amount: number
          concept: string
          created_at: string
          due_date: string
          id: string
          late_fee_percent: number
          late_fee_waived_by: string | null
          notes: string | null
          payment_method: string | null
          period_month: string | null
          receipt_path: string | null
          status: string
          student_id: string
          updated_at: string
          uploaded_at: string | null
          verified_at: string | null
          verified_by: string | null
          waive_reason: string | null
        }
        ComputedFields: never
        Insert: {
          base_amount: number
          concept: string
          created_at?: string
          due_date: string
          id?: string
          late_fee_percent?: number
          late_fee_waived_by?: string | null
          notes?: string | null
          payment_method?: string | null
          period_month?: string | null
          receipt_path?: string | null
          status?: string
          student_id: string
          updated_at?: string
          uploaded_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
          waive_reason?: string | null
        }
        Update: {
          base_amount?: number
          concept?: string
          created_at?: string
          due_date?: string
          id?: string
          late_fee_percent?: number
          late_fee_waived_by?: string | null
          notes?: string | null
          payment_method?: string | null
          period_month?: string | null
          receipt_path?: string | null
          status?: string
          student_id?: string
          updated_at?: string
          uploaded_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
          waive_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "billing_charges_late_fee_waived_by_fkey"
            columns: ["late_fee_waived_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_charges_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_charges_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      class_sessions: {
        Row: {
          capacity: number
          created_at: string
          discipline: string
          end_time: string
          id: string
          is_virtual: boolean
          modality: string
          notes: string | null
          recurring_class_id: string | null
          room_id: string | null
          session_date: string
          show_in_public_grid: boolean
          start_time: string
          status: string
          teacher_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity: number
          created_at?: string
          discipline: string
          end_time: string
          id?: string
          is_virtual?: boolean
          modality: string
          notes?: string | null
          recurring_class_id?: string | null
          room_id?: string | null
          session_date: string
          show_in_public_grid?: boolean
          start_time: string
          status?: string
          teacher_id: string
          title: string
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          discipline?: string
          end_time?: string
          id?: string
          is_virtual?: boolean
          modality?: string
          notes?: string | null
          recurring_class_id?: string | null
          room_id?: string | null
          session_date?: string
          show_in_public_grid?: boolean
          start_time?: string
          status?: string
          teacher_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_sessions_recurring_class_id_fkey"
            columns: ["recurring_class_id"]
            isOneToOne: false
            referencedRelation: "recurring_classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_sessions_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_sessions_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          created_at: string
          ends_on: string | null
          id: string
          recurring_class_id: string
          starts_on: string
          status: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_on?: string | null
          id?: string
          recurring_class_id: string
          starts_on?: string
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_on?: string | null
          id?: string
          recurring_class_id?: string
          starts_on?: string
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_recurring_class_id_fkey"
            columns: ["recurring_class_id"]
            isOneToOne: false
            referencedRelation: "recurring_classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      makeup_credits: {
        Row: {
          created_at: string
          discipline: string
          expires_at: string | null
          id: string
          notes: string | null
          source_session_id: string | null
          status: string
          student_id: string
          teacher_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discipline: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          source_session_id?: string | null
          status?: string
          student_id: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          discipline?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          source_session_id?: string | null
          status?: string
          student_id?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "makeup_credits_source_session_id_fkey"
            columns: ["source_session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "makeup_credits_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "makeup_credits_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          phone: string | null
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      recurring_classes: {
        Row: {
          capacity: number
          created_at: string
          discipline: string
          end_time: string
          id: string
          is_active: boolean
          is_virtual: boolean
          modality: string
          room_id: string | null
          show_in_public_grid: boolean
          start_time: string
          teacher_id: string
          title: string
          updated_at: string
          valid_from: string
          valid_until: string | null
          weekday: number
        }
        ComputedFields: never
        Insert: {
          capacity: number
          created_at?: string
          discipline: string
          end_time: string
          id?: string
          is_active?: boolean
          is_virtual?: boolean
          modality: string
          room_id?: string | null
          show_in_public_grid?: boolean
          start_time: string
          teacher_id: string
          title: string
          updated_at?: string
          valid_from?: string
          valid_until?: string | null
          weekday: number
        }
        Update: {
          capacity?: number
          created_at?: string
          discipline?: string
          end_time?: string
          id?: string
          is_active?: boolean
          is_virtual?: boolean
          modality?: string
          room_id?: string | null
          show_in_public_grid?: boolean
          start_time?: string
          teacher_id?: string
          title?: string
          updated_at?: string
          valid_from?: string
          valid_until?: string | null
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "recurring_classes_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_classes_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      session_attendance: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          notified_at: string | null
          recorded_by: string | null
          session_id: string
          status: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          notified_at?: string | null
          recorded_by?: string | null
          session_id: string
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          notified_at?: string | null
          recorded_by?: string | null
          session_id?: string
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_attendance_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_attendance_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      session_bookings: {
        Row: {
          booking_type: string
          cancelled_at: string | null
          created_at: string
          id: string
          makeup_credit_id: string | null
          notes: string | null
          session_id: string
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          booking_type: string
          cancelled_at?: string | null
          created_at?: string
          id?: string
          makeup_credit_id?: string | null
          notes?: string | null
          session_id: string
          status?: string
          student_id: string
        }
        Update: {
          booking_type?: string
          cancelled_at?: string | null
          created_at?: string
          id?: string
          makeup_credit_id?: string | null
          notes?: string | null
          session_id?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_bookings_makeup_credit_id_fkey"
            columns: ["makeup_credit_id"]
            isOneToOne: false
            referencedRelation: "makeup_credits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_bookings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_bookings_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      studio_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "studio_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teachers: {
        Row: {
          color_token: string
          created_at: string
          disciplines: string[]
          display_name: string
          email: string | null
          id: string
          is_active: boolean
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          color_token?: string
          created_at?: string
          disciplines?: string[]
          display_name: string
          email?: string | null
          id?: string
          is_active?: boolean
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          color_token?: string
          created_at?: string
          disciplines?: string[]
          display_name?: string
          email?: string | null
          id?: string
          is_active?: boolean
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teachers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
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
      book_makeup_session: {
        Args: { p_makeup_credit_id: string; p_session_id: string }
        Returns: string
      }
      cancel_makeup_booking: {
        Args: { p_booking_id: string }
        Returns: boolean
      }
      check_room_conflict: {
        Args: {
          p_end_time: string
          p_exclude_session_id?: string
          p_room_id: string
          p_session_date: string
          p_start_time: string
        }
        Returns: {
          end_time: string
          session_id: string
          start_time: string
          teacher_name: string
          title: string
        }[]
      }
      generate_upcoming_sessions: {
        Args: { p_weeks?: number }
        Returns: number
      }
      get_available_makeup_sessions: {
        Args: { p_student_id?: string }
        Returns: {
          capacity: number
          discipline: string
          end_time: string
          is_virtual: boolean
          modality: string
          session_date: string
          session_id: string
          spots_left: number
          start_time: string
          teacher_id: string
          teacher_name: string
          title: string
        }[]
      }
      get_public_schedule: {
        Args: { p_week_start?: string }
        Returns: {
          absent_count: number
          availability_badge: string
          bookings_count: number
          capacity: number
          discipline: string
          end_time: string
          fixed_enrolled_count: number
          fixed_spots_left: number
          is_virtual: boolean
          modality: string
          punctual_spots_left: number
          recurring_class_id: string
          session_date: string
          session_id: string
          session_status: string
          slot_key: string
          start_time: string
          teacher_name: string
          title: string
          weekday: number
        }[]
      }
      notify_student_absence: {
        Args: { p_notes?: string; p_session_id: string; p_student_id?: string }
        Returns: Json
      }
      submit_payment_receipt: {
        Args: { p_charge_id: string; p_receipt_path: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
