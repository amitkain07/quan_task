import "./global.css";
import { ToastProvider } from "@spmfrontend/ui-components";
import { ClerkProvider } from '@clerk/nextjs';
import { Plus_Jakarta_Sans, Moon_Dance } from 'next/font/google'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-jakarta'
})

const moonDance = Moon_Dance({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-moon-dance",
});

export const metadata = {
  title: "Sole Practice",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${moonDance.variable}`}>
      <body>
        <ClerkProvider>
          <ToastProvider>{children}</ToastProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}