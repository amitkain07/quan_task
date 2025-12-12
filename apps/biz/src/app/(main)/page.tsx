import { Button } from '@spmfrontend/ui-components';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Home',
  description: 'Welcome to our application',
};

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("__session") || cookieStore.get("clerk_session") || localStorage.getItem('accessToken');

  if (!sessionCookie) {
    redirect("/signup");
  }

export default function Index() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="text-5xl font-bold mb-6">
          Welcome to Our Application
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Explore our features and discover what we have to offer.
        </p>
        <div className="mt-8 flex gap-4 justify-center flex-wrap">
          <Button asChild>
            <Link href="/about">About Us</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/products">View Products</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/contact">Contact</Link>
          </Button>
        </div>
        
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-border rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-2">About</h2>
            <p className="text-muted-foreground mb-4">
              Learn more about our company and mission.
            </p>
            <Button variant="outline" asChild>
              <Link href="/about">Learn More</Link>
            </Button>
          </div>
          <div className="border border-border rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-2">Products</h2>
            <p className="text-muted-foreground mb-4">
              Browse our wide range of products.
            </p>
            <Button variant="outline" asChild>
              <Link href="/products">View Products</Link>
            </Button>
          </div>
          <div className="border border-border rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-2">Contact</h2>
            <p className="text-muted-foreground mb-4">
              Get in touch with our team.
            </p>
            <Button variant="outline" asChild>
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
