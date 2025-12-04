import "./global.css";
import { ToastProvider } from "../../../../libs/ui-components/src";
import { ClerkProvider } from '@clerk/nextjs';

export const metadata = {
  title: "Sole Practice",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          <ToastProvider>{children}</ToastProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}