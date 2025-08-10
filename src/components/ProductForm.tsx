import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { X, Package, Ruler, Palette, DollarSign, FileText } from 'lucide-react'
import ProductImages from './ProductImages'

const productSchema = z.object({
  // Basic Info
  sku: z.string().min(1, 'SKU is required'),
  description: z.string().min(1, 'Description is required'),
  image_code: z.string().optional(),
  collection_id: z.number().nullable().optional(),
  subcollection: z.string().optional(),
  long_description: z.string().optional(),
  
  // Physical Properties
  material: z.string().optional(),
  colour: z.string().optional(),
  colour_inside: z.string().optional(),
  hardware: z.string().optional(),
  origin: z.string().optional(),
  circa: z.string().optional(),
  
  // Dimensions
  height: z.number().min(0).nullable().optional(),
  width: z.number().min(0).nullable().optional(),
  depth: z.number().min(0).nullable().optional(),
  cbm_per_pc: z.number().min(0).nullable().optional(),
  uom: z.string().optional(),
  
  // Pricing
  sell_currency: z.string().optional(),
  outlet_price: z.number().min(0).nullable().optional(),
  sale_price: z.number().min(0).nullable().optional(),
  wholesale_60_price: z.number().min(0).nullable().optional(),
  trade_plus_50_price: z.number().min(0).nullable().optional(),
  trade_designer_40_price: z.number().min(0).nullable().optional(),
  discount_20_price: z.number().min(0).nullable().optional(),
  rrp_incl_vat: z.number().min(0).nullable().optional(),
})

type ProductFormData = z.infer<typeof productSchema>

interface ProductFormProps {
  product?: any
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function ProductForm({ product, isOpen, onClose, onSuccess }: ProductFormProps) {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('basic')
  
  const { data: collections } = useQuery({
    queryKey: ['collections'],
    queryFn: async () => {
      const { data, error } = await supabase.from('collections').select('*')
      if (error) throw error
      return data
    },
  })

  const { data: existingPricing } = useQuery({
    queryKey: ['pricing', product?.id],
    queryFn: async () => {
      if (!product?.id) return null
      const { data, error } = await supabase
        .from('pricing_tiers')
        .select('*')
        .eq('product_id', product.id)
        .single()
      
      if (error && error.code !== 'PGRST116') throw error
      return data
    },
    enabled: !!product?.id && isOpen,
  })

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
  })

  // Watch the image_code field for real-time image preview
  const watchedImageCode = watch('image_code')

  useEffect(() => {
    if (product) {
      reset({
        // Basic Info
        sku: product.sku || '',
        description: product.description || '',
        image_code: product.image_code || '',
        collection_id: product.collection_id || null,
        subcollection: product.subcollection || '',
        long_description: product.long_description || '',
        
        // Physical Properties
        material: product.material || '',
        colour: product.colour || '',
        colour_inside: product.colour_inside || '',
        hardware: product.hardware || '',
        origin: product.origin || '',
        circa: product.circa || '',
        
        // Dimensions
        height: product.height || null,
        width: product.width || null,
        depth: product.depth || null,
        cbm_per_pc: product.cbm_per_pc || null,
        uom: product.uom || '1',
        
        // Pricing
        sell_currency: existingPricing?.sell_currency || 'GBP',
        outlet_price: existingPricing?.outlet_price || null,
        sale_price: existingPricing?.sale_price || null,
        wholesale_60_price: existingPricing?.wholesale_60_price || null,
        trade_plus_50_price: existingPricing?.trade_plus_50_price || null,
        trade_designer_40_price: existingPricing?.trade_designer_40_price || null,
        discount_20_price: existingPricing?.discount_20_price || null,
        rrp_incl_vat: existingPricing?.rrp_incl_vat || null,
      })
    } else {
      reset({
        // Basic Info
        sku: '',
        description: '',
        image_code: '',
        collection_id: null,
        subcollection: '',
        long_description: '',
        
        // Physical Properties
        material: '',
        colour: '',
        colour_inside: '',
        hardware: '',
        origin: '',
        circa: '',
        
        // Dimensions
        height: null,
        width: null,
        depth: null,
        cbm_per_pc: null,
        uom: '1',
        
        // Pricing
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
  }, [product, existingPricing, reset])

  const mutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      // Split product data from pricing data
      const productData = {
        sku: data.sku,
        description: data.description,
        image_code: data.image_code || null,
        collection_id: data.collection_id || null,
        subcollection: data.subcollection || null,
        long_description: data.long_description || null,
        material: data.material || null,
        colour: data.colour || null,
        colour_inside: data.colour_inside || null,
        hardware: data.hardware || null,
        origin: data.origin || null,
        circa: data.circa || null,
        height: data.height || null,
        width: data.width || null,
        depth: data.depth || null,
        cbm_per_pc: data.cbm_per_pc || null,
        uom: data.uom || null,
      }

      const pricingData = {
        sell_currency: data.sell_currency || 'GBP',
        outlet_price: data.outlet_price || null,
        sale_price: data.sale_price || null,
        wholesale_60_price: data.wholesale_60_price || null,
        trade_plus_50_price: data.trade_plus_50_price || null,
        trade_designer_40_price: data.trade_designer_40_price || null,
        discount_20_price: data.discount_20_price || null,
        rrp_incl_vat: data.rrp_incl_vat || null,
        effective_date: new Date().toISOString().split('T')[0],
      }

      let productId: number

      // Handle product data
      if (product) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', product.id)
        if (error) throw error
        productId = product.id
      } else {
        const { data: newProduct, error } = await supabase
          .from('products')
          .insert([productData])
          .select()
          .single()
        if (error) throw error
        productId = newProduct.id
      }

      // Handle pricing data (if any pricing fields have values)
      const hasPricingData = Object.values(pricingData).some(value => 
        value !== null && value !== 'GBP' && value !== pricingData.effective_date
      )

      if (hasPricingData) {
        const fullPricingData = { ...pricingData, product_id: productId }
        
        if (existingPricing) {
          const { error } = await supabase
            .from('pricing_tiers')
            .update(fullPricingData)
            .eq('id', existingPricing.id)
          if (error) throw error
        } else {
          const { error } = await supabase
            .from('pricing_tiers')
            .insert([fullPricingData])
          if (error) throw error
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['pricing'] })
      onSuccess()
      reset()
      setActiveTab('basic')
    },
  })

  const onSubmit = (data: ProductFormData) => {
    mutation.mutate(data)
  }

  if (!isOpen) return null

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: Package },
    { id: 'physical', label: 'Properties', icon: Palette },
    { id: 'dimensions', label: 'Dimensions', icon: Ruler },
    { id: 'pricing', label: 'Pricing', icon: DollarSign },
    { id: 'details', label: 'Details', icon: FileText },
  ]

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-lg font-medium text-gray-900">
            {product ? 'Edit Product' : 'Add New Product'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors
                    ${isActive
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto p-6">
            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column - Form Fields */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          SKU *
                        </label>
                        <input
                          {...register('sku')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter SKU"
                        />
                        {errors.sku && (
                          <p className="text-red-600 text-sm mt-1">{errors.sku.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Image Code
                        </label>
                        <input
                          {...register('image_code')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter image code"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description *
                      </label>
                      <input
                        {...register('description')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter product description"
                      />
                      {errors.description && (
                        <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Collection
                        </label>
                        <select
                          {...register('collection_id', { valueAsNumber: true })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Select collection</option>
                          {collections?.map((collection) => (
                            <option key={collection.id} value={collection.id}>
                              {collection.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Subcollection
                        </label>
                        <input
                          {...register('subcollection')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter subcollection"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Image Preview */}
                  <div className="lg:col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Image Preview
                    </label>
                    <ProductImages 
                      imageCode={watchedImageCode || product?.image_code}
                      productName={watch('description') || product?.description || 'Product'}
                      className="w-full h-48"
                      showThumbnails={true}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Physical Properties Tab */}
            {activeTab === 'physical' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Material
                    </label>
                    <input
                      {...register('material')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter material"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Colour
                    </label>
                    <input
                      {...register('colour')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter colour"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Inside Colour
                    </label>
                    <input
                      {...register('colour_inside')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter inside colour"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Hardware
                    </label>
                    <input
                      {...register('hardware')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter hardware details"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Origin
                    </label>
                    <input
                      {...register('origin')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter origin"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Circa
                    </label>
                    <input
                      {...register('circa')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter circa"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Dimensions Tab */}
            {activeTab === 'dimensions' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Height (m)
                    </label>
                    <input
                      {...register('height', { valueAsNumber: true })}
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter height"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Width (m)
                    </label>
                    <input
                      {...register('width', { valueAsNumber: true })}
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter width"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Depth (m)
                    </label>
                    <input
                      {...register('depth', { valueAsNumber: true })}
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter depth"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CBM per Piece
                    </label>
                    <input
                      {...register('cbm_per_pc', { valueAsNumber: true })}
                      type="number"
                      step="0.0001"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter CBM"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit of Measure
                    </label>
                    <input
                      {...register('uom')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter UOM"
                      defaultValue="1"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Pricing Tab */}
            {activeTab === 'pricing' && (
              <div className="space-y-6">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Currency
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
                </div>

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
              </div>
            )}

            {/* Details Tab */}
            {activeTab === 'details' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Long Description
                  </label>
                  <textarea
                    {...register('long_description')}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter detailed description, notes, or additional information about the product..."
                  />
                </div>
              </div>
            )}

            {/* Error Display */}
            {mutation.error && (
              <div className="text-red-600 text-sm mt-4">
                Error: {mutation.error.message}
              </div>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50">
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
                : product
                ? 'Update Product'
                : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}