import { useQuery } from '@tanstack/react-query';

import { getTags, type TagItem } from '@/apis/tags';

const tagKeys = {
  all: ['tags'] as const,
};

function useTags(select?: (tags: TagItem[]) => TagItem[]) {
  return useQuery({
    queryKey: tagKeys.all,
    queryFn: ({ signal }) => getTags(signal),
    staleTime: 5 * 60 * 1000,
    select,
  });
}

function selectServiceFieldTags(tags: TagItem[]) {
  return tags.filter((tag) => tag.group === 'SERVICE_FIELD');
}

function useServiceFieldTags() {
  return useTags(selectServiceFieldTags);
}

export { tagKeys, useServiceFieldTags, useTags };
