import { ProtectedRoute } from "@/components/ProtectedRoute";
import "../global.css";
// import { Navigation } from '../../components/navigation';
import { AppSidebar, SidebarProvider } from "@spmfrontend/ui-components";
import { ClerkProvider } from "@clerk/nextjs";
import { ClerkBridge } from "@/components/ClerkBridge";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <ClerkBridge />
      <ProtectedRoute>
        <SidebarProvider className="">
          <AppSidebar />
          <main
            className={`min-h-screen w-full max-w-full min-w-0 overflow-x-hidden bg-white transition-all duration-300 ease-in-out
            peer-data-[state=collapsed]:ml-[4rem] 
            peer-data-[state=expanded]:ml-[18rem]
            peer-data-[state=collapsed]:sm:ml-[4rem]
            peer-data-[state=expanded]:sm:ml-[18rem]`}
          >
            <div className="w-full max-w-full min-w-0 overflow-x-hidden">
              {children}
            </div>
          </main>
        </SidebarProvider>
      </ProtectedRoute>
    </ClerkProvider>
  );
}
