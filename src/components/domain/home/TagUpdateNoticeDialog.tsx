'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '@/components/common/Dialog';
import { useProfile } from '@/hooks/useProfile';
import { useAuthStore } from '@/stores/authStore';

const NOTICE_STORAGE_PREFIX = 'feedbacker:notice:tag-update:v1:';
const DISMISSED_VALUE = '1';

const TAGS_TO_UPDATE = [
  '프로필에 설정한 나의 관심 분야',
  '등록한 프로젝트 · QA 모집 글의 분야 태그',
];

function TagUpdateNotice({ userId }: { userId: string }) {
  const storageKey = `${NOTICE_STORAGE_PREFIX}${userId}`;
  const [open, setOpen] = useState(() => {
    if (typeof window === 'undefined') return false;

    try {
      return window.localStorage.getItem(storageKey) !== DISMISSED_VALUE;
    } catch {
      return true;
    }
  });
  const [hideNotice, setHideNotice] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const closeNotice = () => {
    if (hideNotice) {
      try {
        window.localStorage.setItem(storageKey, DISMISSED_VALUE);
      } catch {
        // 저장소를 사용할 수 없어도 현재 안내창은 닫는다.
      }
    }

    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closeNotice();
      }}
    >
      <DialogContent
        aria-describedby="tag-update-notice-description"
        initialFocus={titleRef}
        className="max-h-[calc(100dvh-2rem)] w-125 gap-0.5 overflow-auto bg-bg-default px-0 pt-6 pb-9 shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
      >
        <div className="flex justify-end px-5">
          <DialogClose aria-label="닫기">
            <Image
              src="/icons/x.svg"
              alt=""
              width={28}
              height={28}
              unoptimized
            />
          </DialogClose>
        </div>

        <div className="flex flex-col gap-8 px-5 sm:px-12">
          <div className="flex flex-col items-center gap-5">
            <div className="flex size-12 items-center justify-center rounded-lg bg-rust-50">
              <span
                aria-hidden
                className="size-8 bg-rust-600 mask-[url(/icons/tag-update-hash.svg)] mask-center mask-contain mask-no-repeat"
              />
            </div>
            <div className="flex flex-col gap-1 text-center">
              <DialogTitle
                ref={titleRef}
                tabIndex={-1}
                className="text-h3 outline-none [color:var(--color-text-default)]"
              >
                피드배커의 분야 태그가 새롭게 업데이트되었어요!
              </DialogTitle>
              <p
                id="tag-update-notice-description"
                className="text-b3 text-text-sub"
              >
                더 쉽고 정확하게 관심 있는 프로젝트를 찾을 수 있도록{' '}
                <br className="hidden sm:block" />
                분야 태그가 세분화되었어요.
              </p>
            </div>
            <DialogBody className="flex flex-col gap-4 rounded-lg bg-bg-light px-5 py-4 text-c1">
              <p className="text-text-default">
                이번 업데이트로 기존 태그 정보가 초기화되었어요.
                <br />
                태그를 다시 설정해 주세요.
              </p>
              <ul className="flex flex-col gap-3 text-text-sub">
                {TAGS_TO_UPDATE.map((label) => (
                  <li key={label} className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className="flex size-5 shrink-0 items-center justify-center rounded-full bg-rust-50"
                    >
                      <span className="size-4 bg-rust-600 mask-[url(/icons/check.svg)] mask-center mask-contain mask-no-repeat" />
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </DialogBody>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <CheckBox
              label="다시 보지 않기"
              checked={hideNotice}
              onCheckedChange={setHideNotice}
              className="gap-2 [&>span:last-child]:text-b3"
            />
            <Button
              type="button"
              size="medium"
              className="w-35 rounded-lg font-medium"
              onClick={closeNotice}
            >
              확인했어요
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TagUpdateNoticeDialog() {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated'
  );
  const { data: profile } = useProfile({ enabled: isAuthenticated });
  const userId = profile?.user_id;

  return isAuthenticated && userId ? (
    <TagUpdateNotice key={userId} userId={userId} />
  ) : null;
}

export { TagUpdateNoticeDialog };
