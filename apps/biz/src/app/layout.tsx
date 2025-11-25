import "./global.css";
import { ToastProvider } from "@spmfrontend/ui-components";

export const metadata = {
  title: "Sole Practice",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}