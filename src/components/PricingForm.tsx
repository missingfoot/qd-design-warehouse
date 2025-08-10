import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { X, DollarSign } from 'lucide-react'

const pricingSchema = z.object({
  sell_currency: z.string().min(1, 'Currency is required'),
  outlet_price: z.number().min(0).nullable().optional(),
  sale_price: z.number().min(0).nullable().optional(),
  wholesale_60_price: z.number().min(0).nullable().optional(),
  trade_plus_50_price: z.number().min(0).nullable().optional(),
  trade_designer_40_price: z.number().min(0).nullable().optional(),
  discount_20_price: z.number().min(0).nullable().optional(),
  rrp_incl_vat: z.number().min(0).nullable().optional(),
})

type PricingFormData = z.infer<typeof pricingSchema>

interface PricingFormProps {
  productId: number
  productSku: string
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function PricingForm({ productId, productSku, isOpen, onClose, onSuccess }: PricingFormProps) {
  const queryClient = useQueryClient()

  const { data: existingPricing } = useQuery({
    queryKey: ['pricing', productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pricing_tiers')
        .select('*')
        .eq('product_id', productId)
        .single()
      
      if (error && error.code !== 'PGRST116') throw error
      return data
    },
    enabled: isOpen && !!productId,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PricingFormData>({
    resolver: zodResolver(pricingSchema),
  })

  useEffect(() => {
    if (existingPricing) {
      reset({
        sell_currency: existingPricing.sell_currency || 'GBP',
        outlet_price: existingPricing.outlet_price || null,
        sale_price: existingPricing.sale_price || null,
        wholesale_60_price: existingPricing.wholesale_60_price || null,
        trade_plus_50_price: existingPricing.trade_plus_50_price || null,
        trade_designer_40_price: existingPricing.trade_designer_40_price || null,
        discount_20_price: existingPricing.discount_20_price || null,
        rrp_incl_vat: existingPricing.rrp_incl_vat || null,
      })
    } else {
      reset({
        sell_currency: 'GBP',
        outlet_price: null,
        sale_price: null,
        wholesale_60_price: null,
        trade_plus_50_price: null,
        trade_designer_40_price: null,
        discount_20_price: null,
        rrp_incl_vat: null,
      })
    }
  }, [existingPricing, reset])

  const mutation = useMutation({
    mutationFn: async (data: PricingFormData) => {
      const cleanData = {
        product_id: productId,
        sell_currency: data.sell_currency,
        outlet_price: data.outlet_price || null,
        sale_price: data.sale_price || null,
        wholesale_60_price: data.wholesale_60_price || null,
        trade_plus_50_price: data.trade_plus_50_price || null,
        trade_designer_40_price: data.trade_designer_40_price || null,
        discount_20_price: data.discount_20_price || null,
        rrp_incl_vat: data.rrp_incl_vat || null,
        effective_date: new Date().toISOString().split('T')[0],
      }

      if (existingPricing) {
        const { error } = await supabase
          .from('pricing_tiers')
          .update(cleanData)
          .eq('id', existingPricing.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('pricing_tiers')
          .insert([cleanData])
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['pricing', productId] })
      onSuccess()
    },
  })

  const onSubmit = (data: PricingFormData) => {
    mutation.mutate(data)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <DollarSign className="h-5 w-5 mr-2" />
            Manage Pricing for {productSku}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Currency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Currency *
            </label>
            <select
              {...register('sell_currency')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="GBP">GBP (£)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="HKD">HKD (HK$)</option>
            </select>
            {errors.sell_currency && (
              <p className="text-red-600 text-sm mt-1">{errors.sell_currency.message}</p>
            )}
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Outlet Price
              </label>
              <input
                {...register('outlet_price', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sale Price
              </label>
              <input
                {...register('sale_price', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Wholesale (60%) ex VAT
              </label>
              <input
                {...register('wholesale_60_price', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trade Plus (50%) ex VAT
              </label>
              <input
                {...register('trade_plus_50_price', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trade Designer (40%) ex VAT
              </label>
              <input
                {...register('trade_designer_40_price', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Discount (20%) ex VAT
              </label>
              <input
                {...register('discount_20_price', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* RRP */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              RRP (including VAT)
            </label>
            <input
              {...register('rrp_incl_vat', { valueAsNumber: true })}
              type="number"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="0.00"
            />
          </div>

          {/* Error Display */}
          {mutation.error && (
            <div className="text-red-600 text-sm">
              Error: {mutation.error.message}
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || mutation.isPending}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting || mutation.isPending
                ? 'Saving...'
                : existingPricing
                ? 'Update Pricing'
                : 'Set Pricing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}