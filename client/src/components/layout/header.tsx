import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BellIcon, PlusIcon } from "lucide-react";

interface HeaderProps {
  title: string;
  subtitle?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ComponentType<any>;
  };
}

export function Header({ title, subtitle, action }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">{title}</h2>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            className="relative"
            data-testid="button-notifications"
          >
            <BellIcon className="h-4 w-4" />
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-3 w-3 p-0 flex items-center justify-center text-xs"
            >
              3
            </Badge>
          </Button>
          
          {action && (
            <Button 
              onClick={action.onClick}
              data-testid="header-action-button"
            >
              {action.icon && <action.icon className="h-4 w-4 mr-2" />}
              {action.label}
            </Button>
          )}
          
          {!action && (
            <Button 
              onClick={() => window.location.href = '/generate'}
              data-testid="button-new-schedule"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              New Schedule
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
