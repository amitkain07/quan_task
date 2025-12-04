import Link from 'next/link';
import { Button } from '../../../../../../libs/ui-components/src';

export const metadata = {
  title: 'Products',
  description: 'Browse our product catalog',
};

// Mock products data
const products = [
  { id: '1', name: 'Product 1', description: 'Description for product 1', price: '$99' },
  { id: '2', name: 'Product 2', description: 'Description for product 2', price: '$149' },
  { id: '3', name: 'Product 3', description: 'Description for product 3', price: '$199' },
  { id: '4', name: 'Product 4', description: 'Description for product 4', price: '$249' },
];

export default function ProductsPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-4xl font-bold mb-6">Our Products</h1>
        <p className="text-muted-foreground mb-8">
          Explore our wide range of products designed to meet your needs.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="border border-border rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <h2 className="text-2xl font-semibold mb-2">{product.name}</h2>
              <p className="text-muted-foreground mb-4">{product.description}</p>
              <p className="text-xl font-bold mb-4">{product.price}</p>
              <Button asChild>
                <Link href={`/products/${product.id}`}>View Details</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

