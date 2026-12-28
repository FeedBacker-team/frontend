import Image from 'next/image';
import Link from 'next/link';

import { buttonVariants } from '@/components/common/Button';
import { cn } from '@/lib/utils';

function HomeWelcomeCard() {
  return (
    <section className="flex min-h-82.5 flex-col">
      <div className="flex h-75 flex-col justify-end gap-8 rounded-lg bg-bg-default p-6 text-center shadow-[0_1px_1px_#0000000f]">
        <Image
          src="/images/welcome-ribbon.svg"
          alt=""
          width={168}
          height={90}
          unoptimized
          className="shrink-0 self-center"
        />
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-h4 text-text-default">
              피드배커에 오신 걸 환영해요!
            </h2>
            <p className="text-b4 text-text-sub">
              사이드 프로젝트를 둘러보고,
              <br />
              서비스를 직접 테스트하며 피드백을 나눠보세요.
            </p>
          </div>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: 'secondary', size: 'small' }),
              'h-8 w-full rounded-md px-2'
            )}
          >
            <span className="text-c2">피드배커 시작하기</span>
            <span
              aria-hidden
              className="size-4 shrink-0 bg-current mask-[url(/icons/chevron-right.svg)] mask-center mask-contain mask-no-repeat"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

export { HomeWelcomeCard };
