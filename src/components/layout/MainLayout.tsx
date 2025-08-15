import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { Header } from './Header';
import { AppSidebar } from './AppSidebar';
import { useLocalStorage } from '@/hooks/useLocalStorage';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage('sidebar-collapsed', false);
  
  // Determine if we should show the sidebar and which header variant
  const isWorkspace = location.pathname.includes('/workspace');
  const isSchema = location.pathname.includes('/schema');
  const isHome = location.pathname === '/';
  const showSidebar = !isWorkspace && !isSchema;
  const showWorkspaceDropdown = isWorkspace || isSchema;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Base gradient mesh */}
        <div className="absolute inset-0 gradient-mesh opacity-60" />
        
        {/* Primary orbs */}
        <div className="absolute top-0 left-0 w-96 h-96 gradient-primary rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-0 w-80 h-80 gradient-accent rounded-full blur-3xl animate-bounce-slow" />
        
        {/* Secondary orbs */}
        <div className="absolute top-0 right-0 w-64 h-64 gradient-primary rounded-full blur-2xl opacity-50 animate-bounce-slow" />
        <div className="absolute bottom-0 left-0 w-72 h-72 gradient-accent rounded-full blur-2xl opacity-40 animate-pulse-slow" />
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        <SidebarProvider
          open={!sidebarCollapsed}
          onOpenChange={(open) => setSidebarCollapsed(!open)}
        >
          <div className="flex min-h-screen w-full">
            {/* Sidebar - only show on Home and Projects */}
            {showSidebar && <AppSidebar />}
            
            {/* Main area */}
            <div className="flex-1 flex flex-col">
              {/* Header */}
              <Header showWorkspaceDropdown={showWorkspaceDropdown} sidebarCollapsed={sidebarCollapsed} />
              
              {/* Sidebar trigger for mobile when sidebar is hidden */}
              {showSidebar && !isHome && (
                <div className="md:hidden p-4">
                  <SidebarTrigger />
                </div>
              )}
              
              {/* Page content */}
              <main className="flex-1 relative">
                {children}
              </main>
            </div>
          </div>
        </SidebarProvider>
      </div>
    </div>
  );
}