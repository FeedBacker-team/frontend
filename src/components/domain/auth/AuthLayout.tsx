import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AuthLayoutSize = 'login' | 'signup' | 'email-signup';

type AuthLayoutProps = {
  children?: ReactNode;
  size?: AuthLayoutSize;
  showLogo?: boolean;
  closeHref?: string;
};

const CARD_MAX_WIDTH: Record<AuthLayoutSize, string> = {
  login: 'max-w-115',
  signup: 'max-w-150',
  'email-signup': 'max-w-130 shadow-[0_1px_1px_rgba(0,0,0,0.06)]',
};

function AuthLayout({
  children,
  size = 'login',
  showLogo = true,
  closeHref = '/',
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg-deep px-4 py-10">
      <div
        className={cn(
          'relative w-full rounded-[12px] bg-bg-default px-12 pt-13 pb-9',
          CARD_MAX_WIDTH[size]
        )}
      >
        <Link
          href={closeHref}
          aria-label="닫기"
          className={cn(
            'absolute right-5 flex size-7 icon-icon-default items-center justify-center',
            size === 'email-signup' ? 'top-6' : 'top-5'
          )}
        >
          <Image
            src="/icons/x.svg"
            alt=""
            aria-hidden
            width={28}
            height={28}
            unoptimized
          />
        </Link>
        <div className="flex flex-col gap-8">
          {showLogo ? (
            <Image
              src="/images/Logo_main.svg"
              alt="Feedbacker"
              width={220}
              height={40}
              unoptimized
              className="h-10 w-auto"
            />
          ) : null}
          {children}
        </div>
      </div>
    </div>
  );
}

export { AuthLayout };
export type { AuthLayoutProps };
