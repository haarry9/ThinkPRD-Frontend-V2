import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown, Home, MessageSquare } from 'lucide-react';
import { Logo3DFallback } from '@/components/ui/Logo3D';

interface HeaderProps {
  showWorkspaceDropdown?: boolean;
  sidebarCollapsed?: boolean;
}

export function Header({ showWorkspaceDropdown = false, sidebarCollapsed = false }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user] = useState({ firstName: 'John', lastName: 'Doe', email: 'john@example.com' });

  const handleLogoClick = () => {
    if (showWorkspaceDropdown) {
      // Don't navigate, show dropdown instead
      return;
    }
    navigate('/');
  };

  return (
    <header className="h-16 glass border-b border-border/20 backdrop-blur-xl">
      <div
        className="w-full h-full flex items-center justify-between px-4 md:px-6"
        style={{ marginLeft: sidebarCollapsed ? 'calc(var(--sidebar-width-icon) * -1)' : undefined }}
      >
        {/* Logo / Brand */}
        <div className={`flex items-center ${sidebarCollapsed ? 'pl-2' : ''}`}>
          {showWorkspaceDropdown ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-xl font-bold tracking-tight hover:bg-primary/10">
                  <Logo3DFallback size={24} className="mr-2" />
                  ThinkPRD
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem onClick={() => navigate('/')}>
                  <Home className="mr-2 h-4 w-4" />
                  Go to Home
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/')}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  New Chat
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button 
              onClick={handleLogoClick}
              className="text-xl font-bold tracking-tight hover:text-primary transition-colors flex items-center"
            >
              <Logo3DFallback size={24} className="mr-2" />
              ThinkPRD
            </button>
          )}
        </div>

        {/* Auth Controls */}
        <div className="flex items-center gap-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {user.firstName[0]}{user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium leading-none">{user.firstName} {user.lastName}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {}}>
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button 
              onClick={() => navigate('/login')}
              variant="outline"
              className="border-primary/20 hover:bg-primary/10"
            >
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}