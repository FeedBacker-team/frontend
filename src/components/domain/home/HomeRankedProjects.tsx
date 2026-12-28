'use client';

import { useEffect } from 'react';

import { toast } from '@/components/common/Sonner';
import {
  RankedList,
  type RankedListItem,
} from '@/components/domain/shared/RankedList';
import { RANKING_PROJECT_PAGE_SIZE } from '@/constants/project';
import { useProjects } from '@/hooks/useProjects';
import { markdownToPlainText } from '@/lib/markdown/plainText';
import type { ProjectCard, ProjectListResponse } from '@/types/project';

function toRankedItem(project: ProjectCard): RankedListItem {
  return {
    id: String(project.project_id),
    href: `/projects/${project.project_id}`,
    title: project.title,
    description: markdownToPlainText(project.description),
    thumbnailUrl: project.thumbnail_url ?? undefined,
    isPinned: project.is_pinned === true,
  };
}

type HomeRankedProjectsProps = {
  initialPopular?: ProjectListResponse;
  initialWebTrend?: ProjectListResponse;
};

function HomeRankedProjects({
  initialPopular,
  initialWebTrend,
}: HomeRankedProjectsProps = {}) {
  const popular = useProjects(
    {
      sort: 'VIEW_COUNT',
      page: 0,
      size: RANKING_PROJECT_PAGE_SIZE,
    },
    initialPopular
  );
  const webTrend = useProjects(
    {
      sort: 'VIEW_COUNT',
      tags: ['WEB'],
      page: 0,
      size: RANKING_PROJECT_PAGE_SIZE,
    },
    initialWebTrend
  );

  useEffect(() => {
    if (popular.isError || webTrend.isError) {
      toast.error('인기 프로젝트를 불러오지 못했습니다');
    }
  }, [popular.isError, webTrend.isError]);

  return (
    <div className="flex flex-col gap-18">
      <RankedList
        title="지금 인기 있는 프로젝트"
        items={popular.data?.projects.map(toRankedItem) ?? []}
        isLoading={popular.isPending}
        isError={popular.isError}
        skeletonCount={RANKING_PROJECT_PAGE_SIZE}
        emptyTitle="아직 관련 프로젝트가 없어요"
        emptyDescription={'곧 멋진 프로젝트들로\n채워질 예정이에요!'}
      />
      <RankedList
        title="요즘 뜨는 #웹 분야 프로젝트"
        items={webTrend.data?.projects.map(toRankedItem) ?? []}
        isLoading={webTrend.isPending}
        isError={webTrend.isError}
        skeletonCount={RANKING_PROJECT_PAGE_SIZE}
        emptyTitle="아직 관련 프로젝트가 없어요"
        emptyDescription={'곧 멋진 프로젝트들로\n채워질 예정이에요!'}
      />
    </div>
  );
}

export { HomeRankedProjects };
