import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { Package, Warehouse, Users, Building, FileText, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [
        { count: productsCount },
        { count: inventoryCount },
        { count: suppliersCount },
        { count: customersCount },
        { count: documentsCount },
      ] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('inventory').select('*', { count: 'exact', head: true }),
        supabase.from('suppliers').select('*', { count: 'exact', head: true }),
        supabase.from('customers').select('*', { count: 'exact', head: true }),
        supabase.from('documents').select('*', { count: 'exact', head: true }),
      ])

      return {
        products: productsCount || 0,
        inventory: inventoryCount || 0,
        suppliers: suppliersCount || 0,
        customers: customersCount || 0,
        documents: documentsCount || 0,
      }
    },
  })

  const { data: recentProducts, isLoading: productsLoading } = useQuery({
    queryKey: ['recent-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          collections:collection_id(name),
          inventory!product_id(stock_count, inventory_status)
        `)
        .order('created_at', { ascending: false })
        .limit(5)

      if (error) throw error
      return data
    },
  })

  const { data: lowStockItems, isLoading: stockLoading } = useQuery({
    queryKey: ['low-stock'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inventory')
        .select(`
          *,
          products!product_id(sku, description)
        `)
        .lte('stock_count', 5)
        .order('stock_count', { ascending: true })
        .limit(5)

      if (error) throw error
      return data
    },
  })

  const statCards = [
    { name: 'Products', value: stats?.products, icon: Package, color: 'bg-blue-500' },
    { name: 'Inventory Items', value: stats?.inventory, icon: Warehouse, color: 'bg-green-500' },
    { name: 'Suppliers', value: stats?.suppliers, icon: Building, color: 'bg-purple-500' },
    { name: 'Customers', value: stats?.customers, icon: Users, color: 'bg-yellow-500' },
    { name: 'Documents', value: stats?.documents, icon: FileText, color: 'bg-red-500' },
  ]

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 mb-8">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6 h-24"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Overview of your inventory management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.name} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className={`${card.color} rounded-md p-3 mr-4`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-gray-900">
                    {card.value?.toLocaleString() || '0'}
                  </p>
                  <p className="text-sm text-gray-600">{card.name}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Products */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Products</h2>
          </div>
          <div className="p-6">
            {productsLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : recentProducts && recentProducts.length > 0 ? (
              <div className="space-y-3">
                {recentProducts.map((product: any) => (
                  <div key={product.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{product.sku}</p>
                      <p className="text-xs text-gray-500">{product.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {product.collections?.name || 'No collection'}
                      </p>
                      <p className="text-xs text-gray-400">
                        Stock: {product.inventory?.[0]?.stock_count || 0}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No products found</p>
            )}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <TrendingUp className="h-5 w-5 text-red-500 mr-2" />
              Low Stock Alert
            </h2>
          </div>
          <div className="p-6">
            {stockLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : lowStockItems && lowStockItems.length > 0 ? (
              <div className="space-y-3">
                {lowStockItems.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {item.products?.sku || 'Unknown SKU'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.products?.description || 'No description'}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        item.stock_count === 0 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.stock_count} left
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">All items have sufficient stock</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}