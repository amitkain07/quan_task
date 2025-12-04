import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '../../../../../../../libs/ui-components/src';

export const metadata = {
  title: 'Product Details',
  description: 'Product details page',
};

// Mock products data - in a real app, this would come from a database or API
const products: Record<string, { name: string; description: string; price: string; details: string }> = {
  '1': {
    name: 'Product 1',
    description: 'Description for product 1',
    price: '$99',
    details: 'Detailed information about Product 1. This is a high-quality product with excellent features.',
  },
  '2': {
    name: 'Product 2',
    description: 'Description for product 2',
    price: '$149',
    details: 'Detailed information about Product 2. This product offers great value for money.',
  },
  '3': {
    name: 'Product 3',
    description: 'Description for product 3',
    price: '$199',
    details: 'Detailed information about Product 3. Premium quality with advanced features.',
  },
  '4': {
    name: 'Product 4',
    description: 'Description for product 4',
    price: '$249',
    details: 'Detailed information about Product 4. Top-tier product with all the latest features.',
  },
};

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = products[id];

  if (!product) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <Link href="/products">
          <Button variant="ghost" className="mb-6">
            ← Back to Products
          </Button>
        </Link>

        <div className="border border-border rounded-lg p-8">
          <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
          <p className="text-xl text-muted-foreground mb-6">{product.description}</p>
          <p className="text-3xl font-bold mb-6">{product.price}</p>
          <div className="prose prose-lg dark:prose-invert mb-8">
            <p className="text-muted-foreground">{product.details}</p>
          </div>
          <div className="flex gap-4">
            <Button>Add to Cart</Button>
            <Button variant="outline">Add to Wishlist</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

