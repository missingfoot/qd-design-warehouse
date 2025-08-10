# Inventory Management System

A modern inventory management system built with React, TypeScript, Supabase, and Tailwind CSS.

## Features

- **Product Management**: Add, edit, and track products with detailed information
- **Inventory Tracking**: Monitor stock levels, locations, and status
- **Supplier Management**: Manage supplier relationships and purchase orders
- **Customer Management**: Track customer information and orders
- **Document Management**: Handle various business documents (invoices, purchase orders, etc.)
- **Dashboard**: Overview of key metrics and low stock alerts
- **Authentication**: Secure user authentication with Supabase Auth

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React

## Setup Instructions

### 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Copy and paste the contents of `supabase-schema.sql` and run it
4. Optionally, run `sample-data.sql` to populate with sample data
5. Get your project URL and anon key from Settings > API

### 2. Local Development Setup

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd big-database-thing
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

### 3. Authentication Setup

The app uses Supabase Auth. You can:
- Sign up with email/password
- Sign in with existing credentials
- Use Supabase's built-in email confirmation (optional)

## Database Schema

The database includes these main tables:
- `suppliers` - Supplier information
- `customers` - Customer data
- `collections` - Product collections/categories
- `products` - Product catalog
- `purchase_orders` - Purchase orders from suppliers
- `inventory` - Stock tracking and location data
- `pricing_tiers` - Product pricing for different customer types
- `document_types` - Types of business documents
- `documents` - Business documents (invoices, POs, etc.)
- `document_line_items` - Line items for documents
- `quality_control` - QC tracking data

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Future Enhancements

The current implementation provides a solid foundation with:
- ✅ Complete database schema
- ✅ Authentication system
- ✅ Dashboard with key metrics
- ✅ Product listing and search
- ✅ Inventory tracking with status alerts
- ✅ Responsive design

Still to implement:
- [ ] Full CRUD operations for all entities
- [ ] Document generation (PDF invoices, etc.)
- [ ] Advanced reporting and analytics
- [ ] Image upload for products
- [ ] Barcode scanning
- [ ] Email notifications
- [ ] Advanced search and filtering
- [ ] Data import/export

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.