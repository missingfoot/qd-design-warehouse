import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { Plus, Search, Edit2, Trash2 } from 'lucide-react'
import ProductForm from '../components/ProductForm'
import ProductImages from '../components/ProductImages'

type Product = {
  id: number
  sku: string
  description: string | null
  material: string | null
  colour: string | null
  origin: string | null
  created_at: string
}

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const queryClient = useQueryClient()

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', searchTerm],
    queryFn: async () => {
      let query = supabase
        .from('products')
        .select(`
          *,
          pricing_tiers (
            id,
            sell_currency,
            outlet_price,
            sale_price,
            wholesale_60_price,
            trade_plus_50_price,
            trade_designer_40_price,
            discount_20_price,
            rrp_incl_vat,
            effective_date
          )
        `)
      
      if (searchTerm) {
        query = query.or(`sku.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
      }
      
      const { data, error } = await query.order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setIsModalOpen(true)
  }

  const handleDelete = async (id: number, sku: string) => {
    if (confirm(`Are you sure you want to delete product ${sku}?`)) {
      deleteMutation.mutate(id)
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600">Manage your product catalog</p>
        </div>
        <button
          onClick={() => {
            setEditingProduct(null)
            setIsModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search products by SKU or description..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {isLoading ? (
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        ) : products && products.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {products.map((product) => (
              <li key={product.id}>
                <div className="px-6 py-4 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                      <div className="flex items-center">
                      <div className="flex-shrink-0 mr-4">
                        <ProductImages 
                          imageCode={product.image_code}
                          productName={product.description}
                          className="w-16 h-16"
                          showThumbnails={false}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {product.sku}
                            </p>
                            <p className="text-sm text-gray-500 truncate">
                              {product.description || 'No description'}
                            </p>
                          </div>
                          {product.pricing_tiers && product.pricing_tiers.length > 0 && (
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900">
                                {product.pricing_tiers[0].rrp_incl_vat ? 
                                  `£${Number(product.pricing_tiers[0].rrp_incl_vat).toFixed(2)}` : 
                                  'No RRP'
                                }
                              </p>
                              <p className="text-xs text-gray-500">
                                {product.pricing_tiers[0].sell_currency || 'GBP'}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                      {product.material && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {product.material}
                        </span>
                      )}
                      {product.colour && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {product.colour}
                        </span>
                      )}
                      {product.origin && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {product.origin}
                        </span>
                      )}
                    </div>
                    {product.pricing_tiers && product.pricing_tiers.length > 0 && (
                      <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                        {product.pricing_tiers[0].wholesale_60_price && (
                          <span>Wholesale: £{Number(product.pricing_tiers[0].wholesale_60_price).toFixed(2)}</span>
                        )}
                        {product.pricing_tiers[0].trade_plus_50_price && (
                          <span>Trade: £{Number(product.pricing_tiers[0].trade_plus_50_price).toFixed(2)}</span>
                        )}
                        {product.pricing_tiers[0].trade_designer_40_price && (
                          <span>Designer: £{Number(product.pricing_tiers[0].trade_designer_40_price).toFixed(2)}</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Edit product"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(product.id, product.sku)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete product"
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-6 text-center">
            <p className="text-gray-500">No products found</p>
          </div>
        )}
      </div>

      <ProductForm
        product={editingProduct}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingProduct(null)
        }}
        onSuccess={() => {
          setIsModalOpen(false)
          setEditingProduct(null)
        }}
      />
    </div>
  )
}