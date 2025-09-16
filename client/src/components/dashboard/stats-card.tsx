import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUpIcon, TrendingDownIcon, MinusIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ComponentType<any>;
  iconColor: string;
  bgColor: string;
  description?: string;
  isLoading?: boolean;
}

export function StatsCard({
  title,
  value,
  change,
  changeType = 'neutral',
  icon: Icon,
  iconColor,
  bgColor,
  description,
  isLoading = false,
}: StatsCardProps) {
  if (isLoading) {
    return (
      <Card className="stat-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="w-12 h-12 rounded-full" />
          </div>
          <div className="mt-4 flex items-center">
            <Skeleton className="h-4 w-20" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const getChangeIcon = () => {
    switch (changeType) {
      case 'positive':
        return <TrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />;
      case 'negative':
        return <TrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />;
      default:
        return <MinusIcon className="h-4 w-4 text-gray-500 mr-1" />;
    }
  };

  const getChangeColor = () => {
    switch (changeType) {
      case 'positive':
        return 'text-green-500';
      case 'negative':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <Card className="stat-card" data-testid={`stats-card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground" data-testid={`stats-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
              {value}
            </p>
          </div>
          <div className={`w-12 h-12 ${bgColor} rounded-full flex items-center justify-center`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
        </div>
        {change && (
          <div className="mt-4 flex items-center text-sm">
            {getChangeIcon()}
            <span className={getChangeColor()}>{change}</span>
            {description && (
              <span className="text-muted-foreground ml-2">{description}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
