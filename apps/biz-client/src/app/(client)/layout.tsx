import "../global.css";
import { ClerkProvider } from '@clerk/nextjs';

export const metadata = {
  title: "Client Portal – Sole Practice",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
        <ClerkProvider>
            <main>{children}</main>
        </ClerkProvider>
    </>
  );
}
