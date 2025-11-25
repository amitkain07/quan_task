import "../global.css";
import { ClerkProvider } from '@clerk/nextjs';

export const metadata = {
  title: "Auth – Sole Practice",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          <main>{children}</main>
        </ClerkProvider>
      </body>
    </html>
  );
}
