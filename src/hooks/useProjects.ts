import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { getProjects } from '@/apis/project';
import {
  createProject,
  deleteProject,
  getMyProjects,
  getProjectDetail,
  recordProjectView,
  updateProject,
} from '@/apis/projects';
import type { MyProjectResponse, ProjectUpdateRequest } from '@/apis/projects';
import { PROJECT_TAG_LABEL } from '@/constants/project';
import { projectKeys } from '@/lib/project/queryKeys';
import { useAuthStore } from '@/stores/authStore';
import type { MyProjectItem } from '@/types/mypage';
import type {
  ProjectDetail,
  ProjectListParams,
  ProjectListResponse,
  ProjectTag,
} from '@/types/project';

function formatDate(value: string) {
  return value.slice(0, 10);
}

function mapToMyProjectItem(response: MyProjectResponse): MyProjectItem {
  return {
    id: response.project_id,
    title: response.title,
    description: response.description,
    tags: response.tags.map((tag) => PROJECT_TAG_LABEL[tag as ProjectTag]),
    thumbnailUrl: response.thumbnail_image,
    publishedAt: formatDate(response.created_at),
    viewCount: response.view_count,
    hasActiveQa: response.has_active_qa,
    activeFeedbackPostId: response.active_feedback_post_id,
  };
}

function useProjects(
  params: ProjectListParams = {},
  initialData?: ProjectListResponse
) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: ({ signal }) => getProjects(params, signal),
    initialData,
    initialDataUpdatedAt: initialData ? 0 : undefined,
  });
}

function useInfiniteProjects(
  params: Omit<ProjectListParams, 'page'>,
  initialPage?: ProjectListResponse
) {
  return useInfiniteQuery({
    queryKey: projectKeys.infiniteList(params),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) =>
      getProjects({ ...params, page: pageParam }, signal),
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.has_next ? lastPageParam + 1 : undefined,
    initialData: initialPage
      ? { pages: [initialPage], pageParams: [0] }
      : undefined,
    initialDataUpdatedAt: initialPage ? 0 : undefined,
  });
}

function useProjectDetail(
  projectId: string | undefined,
  initialData?: ProjectDetail
) {
  const authStatus = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: projectKeys.detail(projectId ?? ''),
    queryFn: ({ signal }) => {
      if (!projectId) {
        throw new Error('프로젝트 ID가 필요합니다');
      }

      return getProjectDetail(projectId, signal);
    },
    initialData,
    initialDataUpdatedAt: initialData ? 0 : undefined,
    // 새로고침 직후에는 인증 세션이 초기화되기 전이라 is_owner가
    // 잘못된 값(false)으로 캐싱될 수 있어, 초기화가 끝난 뒤에 요청한다.
    enabled: Boolean(projectId) && authStatus !== 'initializing',
  });
}

function useRecordProjectView() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => recordProjectView(projectId),
    onSuccess: (viewCount, projectId) => {
      queryClient.setQueryData<ProjectDetail>(
        projectKeys.detail(projectId),
        (prev) => (prev ? { ...prev, viewCount } : prev)
      );
    },
  });
}

function useCreateProject() {
  return useMutation({
    mutationFn: createProject,
  });
}

function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      body,
    }: {
      projectId: string;
      body: ProjectUpdateRequest;
    }) => updateProject(projectId, body),
    onSuccess: (_data, { projectId }) =>
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(projectId),
      }),
  });
}

function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => deleteProject(projectId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: projectKeys.all }),
  });
}

type UseMyProjectsOptions = {
  enabled?: boolean;
};

function useMyProjects({ enabled = true }: UseMyProjectsOptions = {}) {
  return useQuery({
    queryKey: projectKeys.mine(),
    queryFn: async ({ signal }) => {
      const data = await getMyProjects(signal);
      return data.map(mapToMyProjectItem);
    },
    enabled,
  });
}

export {
  useCreateProject,
  useDeleteProject,
  useInfiniteProjects,
  useMyProjects,
  useProjectDetail,
  useProjects,
  useRecordProjectView,
  useUpdateProject,
};
