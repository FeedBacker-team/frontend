import Link from 'next/link';

import { buttonVariants } from '@/components/common/Button';
import { cn } from '@/lib/utils';

function PasswordResetCompleteCard() {
  return (
    <div className="flex w-full max-w-[337px] flex-col gap-8 rounded-xl bg-bg-default p-5 pt-7 shadow-[0_1px_1px_#0000000f]">
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="flex size-12 items-center justify-center rounded-[8px] bg-rust-50">
          <span
            aria-hidden
            className="size-8 bg-rust-600 mask-[url(/icons/check.svg)] mask-center mask-contain mask-no-repeat"
          />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-h3 text-text-default">비밀번호가 재설정되었어요.</h1>
          <p className="text-b3 text-text-sub">
            비밀번호가 변경되었어요.
            <br />
            새 비밀번호로 다시 로그인해 주세요.
          </p>
        </div>
      </div>
      <Link
        href="/login"
        className={cn(buttonVariants({ size: 'large' }), 'rounded-[8px]')}
      >
        지금 로그인하기
      </Link>
    </div>
  );
}

export { PasswordResetCompleteCard };
