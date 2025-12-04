import { Button } from '../../../../../../libs/ui-components/src';
import Link from 'next/link';

export const metadata = {
  title: 'About Us',
  description: 'Learn more about our company',
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold mb-6">About Us</h1>
        <div className="prose prose-lg dark:prose-invert">
          <p className="text-muted-foreground mb-4">
            Welcome to our company! We are dedicated to providing the best
            services and products to our customers.
          </p>
          <p className="text-muted-foreground mb-4">
            Our mission is to deliver excellence in everything we do, from
            customer service to product quality.
          </p>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Our Values</h2>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>Customer First</li>
            <li>Innovation</li>
            <li>Integrity</li>
            <li>Excellence</li>
          </ul>
        </div>
        <div className="mt-8">
          <Button asChild>
            <Link href="/contact">Contact Us</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

