import Image from 'next/image';
import Link from 'next/link';

import { markdownToPlainText } from '@/lib/markdown/plainText';
import { cn } from '@/lib/utils';

type ProjectBrowseCardProps = {
  projectId: string;
  title: string;
  description: string;
  tags: string[];
  thumbnailUrl?: string | null;
  publishedAt: string;
  viewCount: number;
  isPinned: boolean;
  className?: string;
};

const projectBrowseCardClass =
  'flex flex-col gap-3 rounded-lg bg-bg-default p-5 shadow-[0_1px_1px_#0000000f]';

function ProjectBrowseCard({
  projectId,
  title,
  description,
  tags,
  thumbnailUrl,
  publishedAt,
  viewCount,
  isPinned,
  className,
}: ProjectBrowseCardProps) {
  return (
    <Link
      href={`/projects/${projectId}`}
      className={cn(projectBrowseCardClass, className)}
    >
      <div className="flex min-h-6 items-center justify-between gap-4">
        <ul className="flex min-w-0 flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="text-c2 flex h-6 items-center rounded-lg bg-rust-50/50 px-2 text-rust-600"
            >
              {tag}
            </li>
          ))}
        </ul>
        <p className="text-c2 flex shrink-0 items-center gap-2 whitespace-nowrap text-text-info">
          <time dateTime={publishedAt.slice(0, 10)}>
            {publishedAt.slice(0, 10)}
          </time>
          <span aria-hidden className="h-2 w-px bg-divider-default" />
          <span>조회 {viewCount}</span>
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-gray-300">
          {thumbnailUrl && (
            <Image
              src={thumbnailUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="56px"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-1">
            {isPinned && (
              <span
                role="img"
                aria-label="고정"
                className="size-4 shrink-0 bg-yellow-400 mask-[url(/icons/pin.svg)] mask-center mask-contain mask-no-repeat"
              />
            )}
            <h3 className="text-h4 truncate text-text-default">{title}</h3>
          </div>
          <p className="text-b3 truncate text-text-sub">
            {markdownToPlainText(description)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export { ProjectBrowseCard, projectBrowseCardClass };
export type { ProjectBrowseCardProps };
