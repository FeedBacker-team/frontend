import Image from 'next/image';

import { Button } from '@/components/common/Button';
import { cn } from '@/lib/utils';

type BrowseEmptyProps = {
  title: string;
  onResetTags: () => void;
  className?: string;
};

function BrowseEmpty({ title, onResetTags, className }: BrowseEmptyProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-6 rounded-lg bg-bg-default px-5 pt-12 pb-8 text-center shadow-[0_1px_1px_#0000000f]',
        className
      )}
    >
      <Image
        src="/images/browse-empty.svg"
        alt=""
        aria-hidden
        width={229}
        height={76}
        unoptimized
        className="h-auto w-45 max-w-full"
      />
      <div className="flex flex-col items-center gap-2">
        <p className="text-h4 text-text-sub">{title}</p>
        <p className="text-b3 text-text-info">
          다른 키워드로 검색하거나 선택한 태그를 변경해 보세요.
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="medium"
        className="rounded-lg border-border-disabled px-3 font-medium"
        onClick={onResetTags}
        leftIcon={
          <Image src="/icons/reset.svg" alt="" width={20} height={20} unoptimized />
        }
      >
        필터 초기화
      </Button>
    </div>
  );
}

export { BrowseEmpty };
export type { BrowseEmptyProps };
