import type { TagItem } from '@/apis/tags/getTags';

function groupFilterTags(tags: readonly TagItem[]) {
  const groups = new Map<string, { label: string; values: string[] }>();

  for (const { code, group, groupDisplayName } of tags) {
    const key = group?.trim() || '';
    const existingGroup = groups.get(key);

    if (existingGroup) {
      existingGroup.values.push(code);
      continue;
    }

    groups.set(key, {
      label: key ? groupDisplayName?.trim() || key : '태그',
      values: [code],
    });
  }

  return Array.from(groups.values());
}

export { groupFilterTags };
