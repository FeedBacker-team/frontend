'use client';

import { useEffect } from 'react';
import Image from 'next/image';

import { toast } from '@/components/common/Sonner';
import {
  RankedList,
  type RankedListItem,
} from '@/components/domain/shared/RankedList';
import { useQaRewardRanking } from '@/hooks/useQaRecruitments';

function QaRewardRankings() {
  const { data, isPending, isError } = useQaRewardRanking();

  useEffect(() => {
    if (isError) {
      toast.error('QA 도토리 랭킹을 불러오지 못했습니다');
    }
  }, [isError]);

  const items: RankedListItem[] =
    data?.map((qa) => ({
      id: qa.feedbackPostId,
      href: `/qa/${qa.feedbackPostId}`,
      title: qa.title,
      thumbnailUrl: qa.thumbnailUrl ?? undefined,
      isPinned: qa.isPinned,
      description: (
        <span className="flex items-center gap-1 text-c1 text-yellow-800">
          <Image
            src="/images/acorn.svg"
            alt=""
            aria-hidden
            width={12}
            height={17}
            unoptimized
            className="object-contain"
          />
          {qa.requiredAcorns / qa.capacity}
        </span>
      ),
    })) ?? [];

  return (
    <RankedList
      title="도토리 가득! 혜택이 큰 QA"
      items={items}
      isLoading={isPending}
      isError={isError}
      emptyIconSrc="/icons/megaphone.svg"
      emptyTitle="아직 진행할 QA가 없어요."
      emptyDescription="곧 멋진 QA들로 채워질 예정이에요!"
      errorMessage="QA를 불러오지 못했어요"
    />
  );
}

export { QaRewardRankings };
