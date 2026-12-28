# Shared Domain Components

두 페이지 이상에서 쓰는 조합 컴포넌트입니다. fetch, API 파라미터, 도메인별 정렬·필터 로직은 넣지 않습니다.

> `domain/shared`의 컴포넌트를 추가·수정·이동·삭제할 때는 이 문서도 같은 작업에서 갱신합니다.

## ProfileForm

프로필 완성과 마이페이지 프로필 수정에 사용하는 공용 폼입니다. `useServiceFieldTags`에서 받은 `SERVICE_FIELD` 태그만 관심 분야에 표시하고, 해당 목록에 속한 선택값만 저장 요청에 포함합니다.

관심 분야는 최대 5개까지 선택할 수 있습니다. 기존 프로필에 서비스 분야가 5개 넘게 저장되어 있으면 5개 이하로 줄인 뒤 저장할 수 있습니다.

## LoginRequiredDialog

로그인이 필요한 작업에 접근했을 때 사용하는 안내 모달입니다. v2 기준 너비 344px, H3 제목과 B3 설명, 높이 48px 버튼을 사용합니다. `둘러보기`는 모달을 닫고, `로그인하기`는 닫은 뒤 `/login`으로 이동합니다.

`open`과 `onOpenChange`는 호출부에서 관리합니다.

```tsx
<LoginRequiredDialog open={isOpen} onOpenChange={setIsOpen} />
```

## ProfileRequiredDialog

프로필 작성이 필요한 작업에 접근할 때 표시하는 안내 모달입니다. v2 기준 너비 364px, H3 제목과 B3 설명, 높이 48px 버튼을 사용합니다. `닫기`는 `onClose`와 `onOpenChange(false)`를 호출하고, `프로필 완성하기`는 `onCompleteProfile`을 호출합니다. 완료 콜백이 없으면 모달을 닫습니다.

```tsx
<ProfileRequiredDialog
  open={isOpen}
  onOpenChange={setIsOpen}
  onCompleteProfile={goToProfile}
/>
```

## ImageViewer

여러 이미지를 모달에서 크게 확인하는 controlled 이미지 뷰어입니다. QA 작성 화면의 로컬 미리보기와 상세 화면의 서버 이미지처럼 URL로 표현할 수 있는 이미지에 공통으로 사용합니다.

- 미리보기 이미지, 현재 순서와 전체 이미지 수를 표시합니다.
- 이전·다음 버튼은 처음과 마지막 이미지를 순환합니다.
- 하단 썸네일을 눌러 원하는 이미지로 바로 이동할 수 있습니다.
- 키보드의 좌우 방향키로 이동하고 `Escape` 또는 닫기 버튼으로 종료합니다.

### Props

| prop | type | 설명 |
| --- | --- | --- |
| `open` | `boolean` | 뷰어 열림 상태 |
| `images` | `ImageViewerItem[]` | 표시할 이미지 목록 |
| `currentIndex` | `number` | 현재 표시할 이미지 인덱스 |
| `onIndexChange` | `(index: number) => void` | 현재 이미지 변경 |
| `onOpenChange` | `(open: boolean) => void` | 뷰어 열림 상태 변경 |

**ImageViewerItem**

| field | type | 설명 |
| --- | --- | --- |
| `id` | `string` | 목록 및 썸네일의 React key |
| `src` | `string` | 서버 URL 또는 로컬 data URL |
| `alt` | `string` | 큰 이미지의 대체 텍스트 |

```tsx
<ImageViewer
  open={viewerIndex !== null}
  images={images}
  currentIndex={viewerIndex ?? 0}
  onIndexChange={setViewerIndex}
  onOpenChange={(open) => {
    if (!open) setViewerIndex(null);
  }}
/>
```

---

## RankedList

홈 프로젝트 랭킹과 QA 도토리 랭킹에서 사용하는 공용 목록입니다. 기본 목록과 로딩 스켈레톤은 카드 배경 없이 표시하며, 섹션 제목과 목록 사이 간격은 24px, 행 사이 간격은 20px입니다. 빈 상태에는 최소 높이 290px의 안내 카드와 40px 주황색 타일 안의 24px 아이콘을 표시합니다. 오류는 별도 안내 패널로 표시합니다.

데이터 호출과 정렬은 사용하는 도메인 컴포넌트가 담당합니다. 썸네일과 플레이스홀더는 40 × 40px이며, `isPinned`가 `true`이면 제목 앞에 고정 아이콘을 표시합니다. `href`가 있으면 해당 행이 상세 링크가 됩니다.

### Props

| prop | type | default | 설명 |
| --- | --- | --- | --- |
| `title` | `string` | — | 카드 밖 제목 |
| `items` | `RankedListItem[]` | — | 표시할 행 데이터 |
| `isLoading` | `boolean` | `false` | 행 대신 스켈레톤 표시 |
| `isError` | `boolean` | `false` | 목록 대신 오류 상태 표시 |
| `skeletonCount` | `number` | `5` | 로딩 중 표시할 행 수 |
| `emptyIconSrc` | `string` | `/icons/flag.svg` | 데이터가 없을 때 표시할 아이콘 경로 |
| `emptyTitle` | `string` | — | 데이터가 없을 때 표시할 제목 |
| `emptyDescription` | `string` | — | 데이터가 없을 때 표시할 설명. 줄바꿈 유지 |
| `errorMessage` | `string` | `프로젝트를 불러오지 못했어요` | 오류 상태 문구 |
| `className` | `string` | — | 섹션 추가 클래스 |

**RankedListItem**

| field | type | 설명 |
| --- | --- | --- |
| `id` | `string` | React key |
| `href` | `string` | 선택적 상세 링크 |
| `title` | `string` | 행 제목 |
| `description` | `ReactNode` | 설명 문자열 또는 아이콘을 포함한 보조 콘텐츠 |
| `thumbnailUrl` | `string` | 선택적 썸네일 URL |
| `isPinned` | `boolean` | `true`이면 제목 앞에 고정 아이콘 표시 |

### 사용 예

```tsx
<RankedList
  title="지금 인기 있는 프로젝트"
  items={[
    {
      id: '1',
      title: '프로젝트 제목',
      description: '프로젝트 설명',
      thumbnailUrl: '/project.png',
      isPinned: true,
    },
  ]}
/>

<RankedList title="지금 인기 있는 프로젝트" items={[]} isLoading />

<RankedList
  title="요즘 뜨는 # AI · ML 분야 프로젝트"
  items={[]}
  emptyTitle="아직 관련 프로젝트가 없어요"
  emptyDescription="곧 멋진 프로젝트들로 채워질 예정이에요!"
/>
```

`description`에 도토리 아이콘과 수량처럼 조합된 JSX를 전달할 수도 있습니다.

---

## BrowseCardSkeleton

QA 모집 목록에서 사용하는 로딩 스켈레톤입니다. 썸네일, 텍스트, 메타 정보, 태그 영역의 기본 형태를 유지합니다. 홈 프로젝트 목록은 홈의 `ProjectBrowseCardSkeleton`을 사용합니다.

별도 props는 없습니다.

```tsx
import { BrowseCardSkeleton } from '@/components/domain/shared/BrowseCardSkeleton';

<BrowseCardSkeleton />
```

카드 목록에서 사용할 때는 호출부가 필요한 개수만큼 반복 렌더링하고, 목록에 `aria-busy`를 설정합니다.

---

## BrowseSection

홈 프로젝트 둘러보기와 QA 모집 목록이 공유하는 목록 레이아웃입니다. 검색 결과 수, 정렬, 빈 상태를 공통으로 표시하며, 카드 목록은 `children`으로 받습니다.

홈은 `header`에 검색과 필터 UI를 전달하고 `children`에서 무한 스크롤을 처리합니다. QA 모집 목록은 기본 검색·태그 헤더를 사용하고 페이지네이션에 필요한 값을 전달합니다.

모든 검색·태그·정렬·페이지 상태는 사용하는 도메인 컴포넌트가 관리하는 controlled 구조입니다. 이 컴포넌트는 API 호출이나 실제 필터링·정렬을 수행하지 않습니다.

- 로딩 중에는 `children`을 유지하고 빈 화면과 페이지네이션을 숨깁니다.
- 에러 중에는 빈 화면과 페이지네이션을 숨깁니다. 에러 UI는 `children`에서 처리합니다.
- 정상 상태에서 `resultCount === 0`이면 `BrowseEmpty`를 표시합니다.
- 정상 상태에서 결과가 있고 `page`, `totalPages`, `onPageChange`가 모두 전달되면 페이지네이션을 표시합니다.

### Props

| prop | type | default | 설명 |
| --- | --- | --- | --- |
| `header` | `ReactNode` | — | 커스텀 헤더. 전달하면 `title`부터 `onToggleTag`까지의 기본 헤더 props와 `maxSelectedTags`는 사용하지 않음 |
| `title` | `string` | — | 기본 헤더의 영역 제목 |
| `headingLevel` | `1 \| 2` | `2` | 기본 헤더의 제목 레벨 |
| `description` | `string` | — | 제목 아래 설명 |
| `action` | `ReactNode` | — | 오른쪽 CTA |
| `searchPlaceholder` | `string` | — | 검색 입력 placeholder |
| `keyword` | `string` | — | 검색 입력값 |
| `onKeywordChange` | `(value: string) => void` | — | 검색 입력 변경 |
| `onSearch` | `() => void` | — | 검색 폼 제출 |
| `tags` | `readonly BrowseTag[]` | — | `{ value, label }` 태그 목록 |
| `selectedTagValues` | `string[]` | — | 선택된 태그 값 |
| `onToggleTag` | `(value: string) => void` | — | 태그 선택·해제 |
| `onResetTags` | `() => void` | — | 태그 초기화 |
| `maxSelectedTags` | `number` | `5` | 최대 선택 개수 |
| `resultCount` | `number` | — | 전체 검색 결과 수 |
| `emptyTitle` | `string` | — | 결과가 없을 때 제목 |
| `sortOptions` | `readonly BrowseSortOption[]` | — | `{ value, label }` 정렬 목록 |
| `sortValue` | `string` | — | 선택된 정렬 값 |
| `onSortChange` | `(value: string) => void` | — | 정렬 변경 |
| `children` | `ReactNode` | — | 카드·스켈레톤·에러 목록 |
| `page` | `number` | — | 선택 항목. 현재 페이지, 1부터 시작 |
| `totalPages` | `number` | — | 선택 항목. 전체 페이지 수 |
| `onPageChange` | `(page: number) => void` | — | 선택 항목. 페이지 변경 |
| `isLoading` | `boolean` | `false` | 로딩 상태 |
| `isError` | `boolean` | `false` | 에러 상태 |
| `className` | `string` | — | 섹션 추가 클래스 |

### 사용 예

```tsx
<BrowseSection
  title="모집 중인 QA"
  description="동료들의 프로젝트를 테스트해 보세요."
  searchPlaceholder="관심 있는 프로젝트나 QA를 검색해 보세요"
  keyword={keywordInput}
  onKeywordChange={setKeywordInput}
  onSearch={handleSearch}
  tags={tags}
  selectedTagValues={selectedTags}
  onToggleTag={handleToggleTag}
  onResetTags={handleResetTags}
  resultCount={resultCount}
  emptyTitle="조건에 맞는 QA 모집 글이 없어요"
  sortOptions={sortOptions}
  sortValue={sort}
  onSortChange={handleSortChange}
  page={page}
  totalPages={totalPages}
  onPageChange={setPage}
  isLoading={isPending}
  isError={isError}
>
  {/* QaBrowseCard 목록 또는 BrowseCardSkeleton 목록 */}
</BrowseSection>
```

---

## BrowseEmpty

정상 상태에서 검색 결과가 0건일 때 `BrowseSection`이 목록 대신 표시하는 빈 화면입니다. 페이지에서 직접 호출하지 않습니다.

흰색 패널에 연한 주황색 타일의 공용 일러스트, 페이지별 제목, 공통 안내 문구와 20px 리셋 아이콘(`/icons/reset.svg`)이 있는 `필터 초기화` 버튼을 중앙 정렬합니다.

태그 상태는 사용하는 도메인 컴포넌트가 관리하며, 이 컴포넌트는 전달받은 `onResetTags`를 실행합니다.

### Props

| prop | type | default | 설명 |
| --- | --- | --- | --- |
| `title` | `string` | — | 홈·QA별 빈 결과 제목 |
| `onResetTags` | `() => void` | — | 태그 초기화 버튼 동작 |
| `className` | `string` | — | 패널 추가 클래스 |

```tsx
<BrowseEmpty
  title="조건에 맞는 QA 모집 글이 없어요"
  onResetTags={handleResetTags}
/>
```

---

## BrowseFilterPopover

팝오버는 필터 버튼 아래 12px에 오른쪽 끝을 맞춰 열립니다. 화면 공간에 따라 방향이나 정렬을 바꾸지 않습니다. 높이는 태그 목록과 하단 버튼에 맞춰 늘어나며, 화면 아래로 넘어간 부분은 페이지를 스크롤해 볼 수 있습니다.

호출부가 넘긴 그룹별 태그를 선택하는 필터 팝오버입니다. 현재 홈 프로젝트 목록에서 사용합니다. 팝오버를 열면 적용된 값을 임시 선택으로 복사하며, 초기화는 임시 선택만 비웁니다. 적용 버튼을 눌러야 선택값이 호출부에 전달됩니다. 적용 가능한 선택값이 없거나 태그를 불러오는 중·오류 상태이면 적용을 비활성화합니다.

태그 목록 조회, 그룹 구성, URL 갱신, 프로젝트 재조회는 호출부가 처리합니다. 홈은 `GET /api/tags`의 `group`과 `groupDisplayName`으로 그룹을 구성하며, 그룹 정보가 없는 응답은 단일 태그 그룹으로 표시합니다. 표시할 그룹이 없으면 팝오버에 빈 상태를 표시합니다.

### Props

- `groups`: 그룹 제목 `label`과 태그 코드 배열 `values`로 구성된 목록
- `getLabel`: 태그 코드를 표시 이름으로 변환하는 함수
- `selected`: 현재 적용된 태그 코드 배열
- `onApply`: 적용 가능한 임시 선택값을 전달받는 함수
- `applyLabel`: 적용 버튼 문구
- `maxSelected`: 전체 그룹을 합친 선택 개수 제한. 홈 프로젝트 필터는 5개로 제한하며, 생략하면 제한 없음
- `isLoading`, `isError`: 태그 목록 상태. 둘 다 기본값은 `false`
- `onRetry`: 오류 화면의 재시도 콜백

```tsx
<BrowseFilterPopover
  groups={filterGroups}
  getLabel={getTagLabel}
  selected={selectedTags}
  onApply={setTags}
  applyLabel="프로젝트 보기"
  maxSelected={5}
/>
```

---

## GrowthInfoDialog

홈 성장 카드와 마이페이지 성장 요약에서 사용하는 나무 단계·습도 안내 모달입니다. `constants/growth.ts`의 나무 네 단계와 습도 범위를 보여줍니다. 사용자별 프로필 조회와 모달 열림 상태는 각 호출부가 관리합니다.

제목은 H3(18px)를 사용합니다. `DialogTitle`에서 클래스 병합 시 타이포그래피가 제거되지 않도록 제목 색상은 CSS 색상 속성으로 지정합니다.

- `open` (`boolean`): 모달 열림 여부
- `onOpenChange` (`(open: boolean) => void`): 열림 상태 변경 콜백

```tsx
<GrowthInfoDialog open={isInfoOpen} onOpenChange={setIsInfoOpen} />
```
