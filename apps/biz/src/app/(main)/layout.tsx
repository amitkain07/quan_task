import { ProtectedRoute } from '@/components/ProtectedRoute';
import '../global.css';
// import { Navigation } from '../../components/navigation';
import { AppSidebar, SidebarProvider } from '@spmfrontend/ui-components';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <SidebarProvider className=''>
        <AppSidebar />
        <main className={`min-h-screen w-full bg-white transition-all duration-300 ease-in-out
          peer-data-[state=collapsed]:ml-[4rem] 
          peer-data-[state=expanded]:ml-[18rem]
          peer-data-[state=collapsed]:sm:ml-[4rem]
          peer-data-[state=expanded]:sm:ml-[18rem]`}
        >
          <div className='w-full'>
            {children}
          </div>
        </main>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
