import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { cn } from '@/lib/utils';

const THUMB_CLASS =
  'relative size-10 shrink-0 overflow-hidden rounded bg-gray-300';

type RankedListItem = {
  id: string;
  href?: string;
  title: string;
  description?: ReactNode;
  thumbnailUrl?: string;
  isPinned?: boolean;
};

type RankedListProps = {
  title: string;
  items: RankedListItem[];
  isLoading?: boolean;
  isError?: boolean;
  skeletonCount?: number;
  emptyIconSrc?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  errorMessage?: string;
  className?: string;
};

function RankedListRowSkeleton() {
  return (
    <li aria-hidden className="flex min-h-10.5 items-center gap-3 motion-safe:animate-pulse">
      <div className={THUMB_CLASS} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="h-5 w-30 max-w-full rounded bg-bg-deep" />
        <div className="h-4.25 w-full rounded bg-bg-deep" />
      </div>
    </li>
  );
}

type RankedListEmptyProps = {
  iconSrc: string;
  title: string;
  description?: string;
};

function RankedListEmpty({
  iconSrc,
  title,
  description,
}: RankedListEmptyProps) {
  return (
    <li className="flex min-h-[290px] flex-col items-center justify-center gap-[22px] rounded-lg bg-bg-default px-7 pt-12 pb-8 text-center shadow-[0_1px_1px_#0000000f]">
      <span className="flex size-10 shrink-0 items-center justify-center rounded bg-rust-50">
        <span
          aria-hidden
          className="size-6 bg-rust-600 mask-(--ranked-empty-icon) mask-center mask-contain mask-no-repeat"
          style={{ '--ranked-empty-icon': `url("${iconSrc}")` } as CSSProperties}
        />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-h4 text-text-sub">{title}</p>
        {description ? (
          <p className="text-b3 whitespace-pre-line text-text-info">{description}</p>
        ) : null}
      </div>
    </li>
  );
}

function RankedList({
  title,
  items,
  isLoading = false,
  isError = false,
  skeletonCount = 5,
  emptyIconSrc = '/icons/flag.svg',
  emptyTitle,
  emptyDescription,
  errorMessage = '프로젝트를 불러오지 못했어요',
  className,
}: RankedListProps) {
  const renderItemContent = (item: RankedListItem) => (
    <>
      <div className={THUMB_CLASS}>
        {item.thumbnailUrl ? (
          <Image
            src={item.thumbnailUrl}
            alt=""
            fill
            unoptimized
            className="object-cover"
            sizes="40px"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-1">
          {item.isPinned ? (
            <span
              role="img"
              aria-label="고정"
              className="size-5 shrink-0 bg-yellow-400 mask-[url(/icons/pin.svg)] mask-center mask-contain mask-no-repeat"
            />
          ) : null}
          <p className="text-h5 truncate text-text-sub">{item.title}</p>
        </div>
        {item.description ? (
          <div className="text-b4 truncate text-text-info">
            {item.description}
          </div>
        ) : null}
      </div>
    </>
  );
  let content: ReactNode;

  if (isLoading) {
    content = Array.from({ length: skeletonCount }, (_, index) => (
      <RankedListRowSkeleton key={index} />
    ));
  } else if (isError) {
    content = (
      <li role="alert" className="text-b3 text-center text-text-sub">
        {errorMessage}
      </li>
    );
  } else if (items.length === 0 && emptyTitle) {
    content = (
      <RankedListEmpty
        iconSrc={emptyIconSrc}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  } else {
    content = items.map((item) => (
      <li key={item.id}>
        {item.href ? (
          <Link
            href={item.href}
            className="flex min-h-10.5 items-center gap-3 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {renderItemContent(item)}
          </Link>
        ) : (
          <div className="flex min-h-10.5 items-center gap-3">
            {renderItemContent(item)}
          </div>
        )}
      </li>
    ));
  }

  return (
    <section className={cn('flex w-full flex-col gap-6', className)}>
      <h2 className="text-h4 text-text-default">{title}</h2>
      <ul
        aria-busy={isLoading}
        aria-live="polite"
        className={cn(
          'flex flex-col gap-5',
          !isLoading && isError &&
            'min-h-92 justify-center rounded-2xl bg-bg-default p-5'
        )}
      >
        {content}
      </ul>
    </section>
  );
}

export { RankedList };
export type { RankedListItem, RankedListProps };
