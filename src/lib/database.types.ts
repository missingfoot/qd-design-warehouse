export interface Database {
  public: {
    Tables: {
      suppliers: {
        Row: {
          id: number
          name: string
          contact_info: string | null
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          contact_info?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          contact_info?: string | null
          created_at?: string
        }
      }
      customers: {
        Row: {
          id: number
          name: string
          contact_info: string | null
          customer_type: 'retail' | 'wholesale' | 'trade' | 'designer'
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          contact_info?: string | null
          customer_type?: 'retail' | 'wholesale' | 'trade' | 'designer'
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          contact_info?: string | null
          customer_type?: 'retail' | 'wholesale' | 'trade' | 'designer'
          created_at?: string
        }
      }
      collections: {
        Row: {
          id: number
          name: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          description?: string | null
          created_at?: string
        }
      }
      products: {
        Row: {
          id: number
          sku: string
          image_code: string | null
          description: string | null
          collection_id: number | null
          material: string | null
          colour: string | null
          colour_inside: string | null
          hardware: string | null
          origin: string | null
          circa: string | null
          height: number | null
          width: number | null
          depth: number | null
          cbm_per_pc: number | null
          uom: string | null
          subcollection: string | null
          long_description: string | null
          created_at: string
        }
        Insert: {
          id?: number
          sku: string
          image_code?: string | null
          description?: string | null
          collection_id?: number | null
          material?: string | null
          colour?: string | null
          colour_inside?: string | null
          hardware?: string | null
          origin?: string | null
          circa?: string | null
          height?: number | null
          width?: number | null
          depth?: number | null
          cbm_per_pc?: number | null
          uom?: string | null
          subcollection?: string | null
          long_description?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          sku?: string
          image_code?: string | null
          description?: string | null
          collection_id?: number | null
          material?: string | null
          colour?: string | null
          colour_inside?: string | null
          hardware?: string | null
          origin?: string | null
          circa?: string | null
          height?: number | null
          width?: number | null
          depth?: number | null
          cbm_per_pc?: number | null
          uom?: string | null
          subcollection?: string | null
          long_description?: string | null
          created_at?: string
        }
      }
      purchase_orders: {
        Row: {
          id: number
          po_number: string
          supplier_id: number | null
          order_date: string | null
          status: 'pending' | 'confirmed' | 'received' | 'cancelled'
          buy_currency: string | null
          total_amount: number | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: number
          po_number: string
          supplier_id?: number | null
          order_date?: string | null
          status?: 'pending' | 'confirmed' | 'received' | 'cancelled'
          buy_currency?: string | null
          total_amount?: number | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          po_number?: string
          supplier_id?: number | null
          order_date?: string | null
          status?: 'pending' | 'confirmed' | 'received' | 'cancelled'
          buy_currency?: string | null
          total_amount?: number | null
          notes?: string | null
          created_at?: string
        }
      }
      inventory: {
        Row: {
          id: number
          product_id: number | null
          po_id: number | null
          qty_ordered: number | null
          qty_received: number | null
          stock_count: number | null
          stock_count_date: string | null
          buy_unit_price: number | null
          buy_unit_price_gbp: number | null
          hardware_cost_rmb: number | null
          hardware_cost_gbp: number | null
          shipping_cost_allocation: number | null
          inventory_status: string | null
          location: string | null
          shipment_code: string | null
          priority: string | null
          action_flag_1: string | null
          action_flag_2: string | null
          created_at: string
        }
        Insert: {
          id?: number
          product_id?: number | null
          po_id?: number | null
          qty_ordered?: number | null
          qty_received?: number | null
          stock_count?: number | null
          stock_count_date?: string | null
          buy_unit_price?: number | null
          buy_unit_price_gbp?: number | null
          hardware_cost_rmb?: number | null
          hardware_cost_gbp?: number | null
          shipping_cost_allocation?: number | null
          inventory_status?: string | null
          location?: string | null
          shipment_code?: string | null
          priority?: string | null
          action_flag_1?: string | null
          action_flag_2?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          product_id?: number | null
          po_id?: number | null
          qty_ordered?: number | null
          qty_received?: number | null
          stock_count?: number | null
          stock_count_date?: string | null
          buy_unit_price?: number | null
          buy_unit_price_gbp?: number | null
          hardware_cost_rmb?: number | null
          hardware_cost_gbp?: number | null
          shipping_cost_allocation?: number | null
          inventory_status?: string | null
          location?: string | null
          shipment_code?: string | null
          priority?: string | null
          action_flag_1?: string | null
          action_flag_2?: string | null
          created_at?: string
        }
      }
      document_types: {
        Row: {
          id: number
          code: string
          name: string
          description: string | null
        }
        Insert: {
          id?: number
          code: string
          name: string
          description?: string | null
        }
        Update: {
          id?: number
          code?: string
          name?: string
          description?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}