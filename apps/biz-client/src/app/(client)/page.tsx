import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Home',
  description: 'Welcome to our application',
};

  redirect("/signup");

export default function Index() {
  return null
}
