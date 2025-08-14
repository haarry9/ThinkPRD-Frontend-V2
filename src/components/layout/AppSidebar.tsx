import { NavLink, useLocation } from 'react-router-dom';
import { MessageSquare, FolderOpen } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const navItems = [
  {
    title: 'New Chat',
    url: '/',
    icon: MessageSquare,
    isPrimary: true
  },
  {
    title: 'Projects',
    url: '/projects',
    icon: FolderOpen,
    isPrimary: false
  }
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <Sidebar
      className="transition-all duration-300 glass border-r border-border/20"
      collapsible="icon"
    >
      <SidebarContent className="bg-sidebar/50 backdrop-blur-sm">
        {/* Navigation */}
        <SidebarGroup className="mt-6">
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group",
                        "hover:bg-sidebar-accent/50 hover:scale-[1.02]",
                        isActive(item.url)
                          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-primary"
                          : "text-sidebar-foreground",
                        item.isPrimary && "font-medium"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-5 w-5 transition-transform duration-200 group-hover:scale-110",
                          isActive(item.url)
                            ? "text-sidebar-primary-foreground"
                            : "text-sidebar-foreground"
                        )}
                      />
                      {state !== 'collapsed' && (
                        <span className="text-sm font-medium">{item.title}</span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Favorites */}
        <SidebarGroup>
          <SidebarGroupLabel>Favorites</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuSkeleton showIcon />
              <SidebarMenuSkeleton showIcon />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Recents */}
        <SidebarGroup>
          <SidebarGroupLabel>Recents</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuSkeleton showIcon />
              <SidebarMenuSkeleton showIcon />
              <SidebarMenuSkeleton showIcon />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}