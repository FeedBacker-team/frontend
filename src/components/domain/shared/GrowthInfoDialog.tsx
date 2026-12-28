'use client';

import Image from 'next/image';

import { Badge } from '@/components/common/Badge';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '@/components/common/Dialog';
import { TREE_STAGES } from '@/constants/growth';

type GrowthInfoDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function GrowthInfoDialog({ open, onOpenChange }: GrowthInfoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-175 max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto px-0 pt-6 pb-9">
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

        <div className="flex flex-col items-center gap-10.5 px-5 sm:px-12">
          <div className="flex flex-col items-center gap-1 text-center">
            <DialogTitle className="text-h3 [color:var(--color-text-default)]">
              나무 단계 · 습도란?
            </DialogTitle>
            <p className="text-b3 [color:var(--color-text-sub)]">
              습도는 수락된 QA 피드백과 성실한 활동을 바탕으로 계산되는 신뢰
              지표예요.
              <br />
              습도가 높아질수록 나무가 성장하고 다양한 혜택을 누릴 수 있어요.
            </p>
          </div>

          <ul className="grid w-full grid-cols-2 gap-y-6 sm:grid-cols-4">
            {TREE_STAGES.map((tree) => (
              <li
                key={tree.stage}
                className="relative flex min-w-0 flex-col items-center gap-5 text-center after:absolute after:top-34 after:left-[calc(50%+50px)] after:hidden after:h-px after:w-[calc(100%-100px)] after:bg-divider-default after:content-[''] last:after:hidden sm:after:block"
              >
                <Image
                  src={tree.treeImageSrc}
                  alt=""
                  width={100}
                  height={105}
                  unoptimized
                  className="h-26.25 w-25 object-contain"
                />
                <div className="flex flex-col items-center gap-2">
                  <Badge variant="yellow" className="rounded-full py-0.5">
                    <span className="text-c1 text-yellow-900">
                      Lv. {tree.stage}
                    </span>
                  </Badge>
                  <div className="flex flex-col items-center gap-1">
                    <p className="text-h4 text-yellow-900">{tree.stageLabel}</p>
                    <p className="text-h5 flex items-center gap-0.5 text-green-600">
                      <span
                        aria-hidden
                        className="size-4 shrink-0 bg-current mask-[url(/icons/droplet.svg)] mask-center mask-contain mask-no-repeat"
                      />
                      {tree.humidityRangeLabel}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex w-full items-center gap-3 rounded-lg bg-green-50 p-4">
            <Image
              src="/images/Logo_symbol.svg"
              alt=""
              width={30}
              height={26}
              unoptimized
              className="h-6.5 w-7.5 shrink-0 object-contain"
            />
            <p className="text-h5 text-green-600">
              꾸준히 QA에 참여하고 신뢰도 높은 피드백을 남겨 나무를 성장시켜
              보세요!
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { GrowthInfoDialog };
