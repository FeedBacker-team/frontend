<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project workflow

- 사용자가 이후에도 적용할 프로젝트 규칙을 명확히 확정하면, 그 작업에서 관련 규칙 파일을 함께 갱신한다. 기존 규칙에 같은 내용이 있으면 그 규칙을 수정한다. 특정 화면에만 적용되는 일회성 요청은 공통 규칙에 추가하지 않는다.
- `src/components/domain/shared/`의 공용 컴포넌트를 추가·수정·이동·삭제하면 같은 작업에서 [폴더의 `_README.md`](src/components/domain/shared/_README.md)를 갱신한다. 팀원이 확인할 수 있도록 사용처, 변경된 동작, 공개 props·기본값, 사용 예를 현재 구현과 맞춘다.

## Design assets

- UI에 아이콘이나 이미지가 필요하면 먼저 `public/`에서 시안과 일치하는 파일을 찾고 재사용한다. 동일한 파일을 복사하거나 다시 내려받지 않는다.
- 일치하는 아이콘이 없으면 필요한 아이콘 이름, 사용 위치, 시안의 크기를 사용자에게 알려 파일을 요청한다. 사용자 승인 없이 비슷한 라이브러리 아이콘으로 대체하거나 새 SVG를 만들어 넣지 않는다. 나머지 작업은 계속 진행한다.
- 아이콘 크기는 시안의 지정값을 적용하고 실제 렌더링에서도 유지되는지 확인한다. 예를 들어 버튼 아이콘이 20 × 20px이면 해당 크기를 지정하고 flex 레이아웃에서 줄어들지 않게 한다.
