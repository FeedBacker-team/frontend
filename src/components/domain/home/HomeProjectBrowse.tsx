'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { toast } from '@/components/common/Sonner';
import { useActionGuard } from '@/components/domain/auth/ActionGuardProvider';
import { ProjectBrowseCard } from '@/components/domain/home/ProjectBrowseCard';
import { ProjectBrowseCardSkeleton } from '@/components/domain/home/ProjectBrowseCardSkeleton';
import { BrowseSection } from '@/components/domain/shared/BrowseSection';
import { BrowseFilterPopover } from '@/components/domain/shared/BrowseFilterPopover';
import {
  BROWSE_PROJECT_PAGE_SIZE,
  PROJECT_SORT_OPTIONS,
  PROJECT_TAG_LABEL,
} from '@/constants/project';
import { useInfiniteProjects } from '@/hooks/useProjects';
import { isLegacyTag, useBrowseQuery } from '@/hooks/useBrowseQuery';
import { useTags } from '@/hooks/useTags';
import { groupFilterTags } from '@/lib/project/groupFilterTags';
import type { ProjectListResponse } from '@/types/project';

const MAX_FILTER_TAGS = 5;

type HomeProjectBrowseProps = {
  initialProjects?: ProjectListResponse;
};

function isTagCode(value: string): value is string {
  return value.trim().length > 0;
}

function HomeProjectBrowse({ initialProjects }: HomeProjectBrowseProps = {}) {
  const router = useRouter();
  const { runProtectedAction } = useActionGuard();
  const tagsQuery = useTags();
  const tagOptions = tagsQuery.data ?? [];
  const tagLabels = new Map(
    tagOptions.map(({ code, displayName }) => [code, displayName])
  );
  const filterGroups = groupFilterTags(tagOptions);

  function getTagLabel(code: string) {
    return (
      tagLabels.get(code) ?? (isLegacyTag(code) ? PROJECT_TAG_LABEL[code] : code)
    );
  }
  const {
    keywordInput,
    setKeywordInput,
    keyword,
    selectedTags,
    setTags,
    toggleTag,
    sort,
    search: handleSearch,
    resetTags: handleResetTags,
    setSort: handleSortChange,
  } = useBrowseQuery(PROJECT_SORT_OPTIONS, 'LATEST', {
    isTag: isTagCode,
    maxTags: MAX_FILTER_TAGS,
  });

  // 서버에서 미리 받아온 데이터는 기본 화면(검색어·태그 없는 1페이지)일 때만 재사용한다.
  // 그 외에는 필터와 맞지 않는 데이터를 잘못 보여줄 수 있어 넘기지 않는다.
  const isDefaultView =
    !keyword && selectedTags.length === 0 && sort === 'LATEST';

  const {
    data,
    isPending,
    isLoadingError,
    hasNextPage,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteProjects(
    {
      keyword: keyword || undefined,
      tags: selectedTags.length ? selectedTags : undefined,
      sort,
      size: BROWSE_PROJECT_PAGE_SIZE,
    },
    isDefaultView ? initialProjects : undefined
  );

  const projects = Array.from(
    new Map(
      data?.pages.flatMap(({ projects }) =>
        projects.map((project) => [project.project_id, project] as const)
      )
    ).values()
  );
  const resultCount = data?.pages[0]?.total_count ?? 0;
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoadingError) {
      toast.error('프로젝트 목록을 불러오지 못했습니다');
    }
  }, [isLoadingError]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (
      !sentinel ||
      !hasNextPage ||
      isFetching ||
      isFetchNextPageError ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void fetchNextPage({ cancelRefetch: false });
        }
      },
      { rootMargin: '0px 0px 200px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetching, isFetchNextPageError, data]);

  const handleRegisterProject = () => {
    runProtectedAction(() => router.push('/projects/new'));
  };

  return (
    <>
      <BrowseSection
        header={
          <div className="flex flex-col gap-6 border-b border-divider-default pb-4">
            <header className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="text-h1 text-text-default">프로젝트 둘러보기</h2>
                <p className="text-b3 text-text-sub">
                  사이드 프로젝트를 둘러보고, 서비스를 직접 테스트하며 사용성
                  피드백을 나눠보세요.
                </p>
              </div>
              <Button
                type="button"
                size="medium"
                className="w-40.5 shrink-0 rounded-lg px-3 font-medium"
                onClick={handleRegisterProject}
                leftIcon={
                  <span
                    aria-hidden
                    className="size-5 shrink-0 bg-current mask-[url(/icons/plus.svg)] mask-center mask-contain mask-no-repeat"
                  />
                }
              >
                내 프로젝트 등록하기
              </Button>
            </header>

            <div className="flex items-center justify-between gap-4">
              <form
                role="search"
                className="w-90"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSearch();
                }}
              >
                <Input
                  size="medium"
                  aria-label="프로젝트 검색"
                  placeholder="키워드나 프로젝트를 검색해 보세요"
                  value={keywordInput}
                  onChange={(event) => setKeywordInput(event.target.value)}
                  className="h-10 rounded-lg border-transparent py-0 shadow-[0_1px_1px_#0000000f]"
                  icon={
                    <button
                      type="submit"
                      aria-label="검색"
                      className="flex size-5 cursor-pointer items-center justify-center"
                    >
                      <span
                        aria-hidden
                        className="size-4 bg-text-sub mask-[url(/icons/search.svg)] mask-center mask-contain mask-no-repeat"
                      />
                    </button>
                  }
                />
              </form>
              <BrowseFilterPopover
                groups={filterGroups}
                getLabel={getTagLabel}
                selected={selectedTags}
                onApply={setTags}
                applyLabel="프로젝트 보기"
                maxSelected={MAX_FILTER_TAGS}
                isLoading={tagsQuery.isPending}
                isError={tagsQuery.isLoadingError}
                onRetry={() => void tagsQuery.refetch()}
              />
            </div>
            {selectedTags.length > 0 && (
              <ul aria-label="적용한 필터" className="-mt-3 flex flex-wrap gap-2">
                {selectedTags.map((tag) => (
                  <li key={tag}>
                    <Button
                      type="button"
                      size="small"
                      variant="secondary"
                      aria-label={`${getTagLabel(tag)} 필터 제거`}
                      onClick={() => toggleTag(tag)}
                      rightIcon={
                        <span
                          aria-hidden
                          className="size-3 shrink-0 bg-current mask-[url(/icons/x.svg)] mask-center mask-contain mask-no-repeat"
                        />
                      }
                    >
                      {getTagLabel(tag)}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        }
        onResetTags={handleResetTags}
        resultCount={isPending ? 0 : resultCount}
        emptyTitle="조건에 맞는 프로젝트가 없어요"
        sortOptions={PROJECT_SORT_OPTIONS}
        sortValue={sort}
        onSortChange={handleSortChange}
        isLoading={isPending}
        isError={isLoadingError}
      >
        <ul
          className="flex flex-col gap-3"
          aria-busy={isPending || isFetchingNextPage}
        >
          {isPending ? (
            Array.from({ length: BROWSE_PROJECT_PAGE_SIZE }, (_, index) => (
              <li key={index}>
                <ProjectBrowseCardSkeleton />
              </li>
            ))
          ) : isLoadingError ? (
            <li className="text-b2 rounded-2xl bg-bg-deep px-5 py-16 text-center text-text-sub">
              프로젝트 목록을 불러오지 못했습니다
            </li>
          ) : (
            projects.map((project) => (
              <li key={project.project_id}>
                <ProjectBrowseCard
                  projectId={project.project_id}
                  title={project.title}
                  description={project.description}
                  tags={project.tags.map(getTagLabel)}
                  thumbnailUrl={project.thumbnail_url}
                  publishedAt={project.created_at}
                  viewCount={project.view_count}
                  isPinned={project.is_pinned === true}
                />
              </li>
            ))
          )}
          {isFetchingNextPage && (
            <li>
              <ProjectBrowseCardSkeleton />
            </li>
          )}
        </ul>
        {hasNextPage && (
          <div ref={sentinelRef} className="flex justify-center">
            <Button
              type="button"
              size="medium"
              variant="outline"
              disabled={isFetching}
              className={
                isFetchNextPageError ? undefined : 'sr-only focus:not-sr-only'
              }
              onClick={() => void fetchNextPage({ cancelRefetch: false })}
            >
              {isFetchNextPageError ? '다시 시도' : '프로젝트 더 불러오기'}
            </Button>
          </div>
        )}
      </BrowseSection>
    </>
  );
}

export { HomeProjectBrowse };
