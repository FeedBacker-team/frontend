'use client';

import { useState } from 'react';
import Image from 'next/image';

import { Badge } from '@/components/common/Badge';
import { GrowthInfoDialog } from '@/components/domain/shared/GrowthInfoDialog';
import { getTreeStageByHumidity } from '@/constants/growth';
import { useProfile } from '@/hooks/useProfile';
import { useAuthStore } from '@/stores/authStore';

const growthCardClass =
  'flex h-75 flex-col gap-5 rounded-lg bg-bg-default p-4 shadow-[0_1px_1px_#0000000f]';
const growthSectionClass = 'flex min-h-82.5 flex-col gap-3';

function HomeGrowthCardSkeleton() {
  return (
    <div role="status" className={growthSectionClass}>
      <span className="sr-only">성장 정보를 불러오는 중이에요.</span>
      <div aria-hidden className={`${growthCardClass} motion-safe:animate-pulse`}>
        <div className="flex h-12.25 shrink-0 items-start justify-between border-b border-divider-default px-0.5">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-full bg-bg-deep" />
            <div className="h-4 w-18 rounded-md bg-bg-deep" />
          </div>
          <div className="mt-2 h-5 w-11 rounded-md bg-bg-deep" />
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-col items-center gap-1">
            <div className="h-5.25 w-10 rounded-full bg-bg-deep" />
            <div className="h-5 w-25 rounded-md bg-bg-deep" />
          </div>
          <div className="h-21.5 w-20.5 rounded-xl bg-bg-deep" />
        </div>
        <div className="-mt-1 flex flex-col gap-2">
          <div className="flex h-5 items-center justify-between">
            <div className="h-4 w-20 rounded-md bg-bg-deep" />
            <div className="h-4 w-10 rounded-md bg-bg-deep" />
          </div>
          <div className="h-1 rounded-full bg-bg-deep" />
        </div>
      </div>
      <div aria-hidden className="ml-2 mt-0.5 h-3.5 w-27 rounded-md bg-bg-deep motion-safe:animate-pulse" />
    </div>
  );
}

function HomeGrowthCard() {
  const authStatus = useAuthStore((state) => state.status);
  const isLoggedIn = authStatus === 'authenticated';
  const { data: profile, isError, refetch } = useProfile({
    enabled: isLoggedIn,
  });
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  if (!isLoggedIn) return null;
  if (!profile && !isError) return <HomeGrowthCardSkeleton />;

  if (!profile) {
    return (
      <div className={growthSectionClass}>
        <div className={`${growthCardClass} items-center justify-center`}>
          <p role="status" className="text-c1 text-text-sub">
            프로필을 불러오지 못했어요.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="text-c1 cursor-pointer underline"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  const humidity = Math.min(100, Math.max(0, profile.humidity));
  const { stage, stageLabel, treeImageSrc } = getTreeStageByHumidity(humidity);

  return (
    <div className={growthSectionClass}>
      <div className={growthCardClass}>
        <div className="flex items-center justify-between gap-3 border-b border-divider-default px-0.5 pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <Image
              src={profile.profile_image_url || '/icons/basic-avatars.svg'}
              alt=""
              width={36}
              height={36}
              unoptimized
              className="size-9 shrink-0 rounded-full bg-gray-300 object-cover"
            />
            <p className="text-h5 truncate text-text-default">{profile.nickname}</p>
          </div>
          <p className="text-h4 flex shrink-0 items-center gap-1 text-yellow-800">
            <Image src="/images/acorn.svg" alt="도토리" width={14} height={20} unoptimized />
            {profile.acorn}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-3">
            <div className="flex flex-col items-center gap-1">
              <Badge variant="yellow" className="rounded-full py-0.5">
                <span className="text-c2">Lv. {stage}</span>
              </Badge>
              <h2 className="text-h5 text-yellow-900">{stageLabel}</h2>
            </div>
            <Image src={treeImageSrc} alt="" width={82} height={86} unoptimized />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-c1 flex items-center justify-between text-green-700">
              <span>현재 나무 습도</span>
              <span className="flex items-center">
                <span
                  aria-hidden
                  className="size-4 shrink-0 bg-current mask-[url(/icons/droplet.svg)] mask-center mask-contain mask-no-repeat"
                />
                {humidity}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="현재 나무 습도"
              aria-valuenow={humidity}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1 overflow-hidden rounded-full bg-gray-300"
            >
              <div className="h-full rounded-full bg-green-500" style={{ width: `${humidity}%` }} />
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsInfoOpen(true)}
        className="text-c2 flex cursor-pointer items-center gap-1 self-start px-2 text-text-sub hover:underline"
      >
        <span
          aria-hidden
          className="size-4 shrink-0 bg-current mask-[url(/icons/info.svg)] mask-center mask-contain mask-no-repeat"
        />
        나무 단계 · 습도란?
      </button>
      <GrowthInfoDialog open={isInfoOpen} onOpenChange={setIsInfoOpen} />
    </div>
  );
}

export { HomeGrowthCard, HomeGrowthCardSkeleton };
