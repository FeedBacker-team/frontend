import { projectBrowseCardClass } from '@/components/domain/home/ProjectBrowseCard';
import { cn } from '@/lib/utils';

function ProjectBrowseCardSkeleton() {
  return (
    <div aria-hidden className={cn(projectBrowseCardClass, 'animate-pulse gap-4')}>
      <div className="flex items-center justify-between">
        <div className="h-6 w-50 rounded-lg bg-bg-deep" />
        <div className="h-4.25 w-30 rounded-lg bg-bg-deep" />
      </div>
      <div className="flex items-center gap-4">
        <div className="size-14 shrink-0 rounded-lg bg-bg-deep" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="h-6 w-50 rounded-lg bg-bg-deep" />
          <div className="h-5 w-full rounded-lg bg-bg-deep" />
        </div>
      </div>
    </div>
  );
}

export { ProjectBrowseCardSkeleton };
