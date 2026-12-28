'use client';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

import { Button } from '@/components/common/Button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
} from '@/components/common/Dialog';

type ProfileRequiredDialogProps = {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  onCompleteProfile?: () => void;
};

function ProfileRequiredDialog({
  open,
  onClose,
  onCompleteProfile,
  onOpenChange,
}: ProfileRequiredDialogProps) {
  const handleClose = () => {
    onClose?.();
    onOpenChange?.(false);
  };

  const handleCompleteProfile = () => {
    if (onCompleteProfile) {
      onCompleteProfile();
      return;
    }

    handleClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
        }
      }}
    >
      <DialogContent className="w-91 gap-8 bg-bg-default px-5 pt-7 pb-5 shadow-[0_1px_1px_#0000000f]">
        <div className="flex flex-col items-center gap-5">
          <div className="flex size-12 items-center justify-center rounded-lg bg-rust-50">
            <span
              aria-hidden
              className="size-8 bg-rust-600 mask-[url(/icons/mypage.svg)] mask-center mask-contain mask-no-repeat"
            />
          </div>
          <div className="flex flex-col gap-1 text-center">
            <DialogPrimitive.Title className="text-h3 text-text-default">
              프로필을 완성해 주세요
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="text-b3 text-text-sub">
              프로젝트 등록과 QA 모집, QA 참여는
              <br />
              프로필을 작성한 후에 이용하실 수 있어요.
            </DialogPrimitive.Description>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="rounded-lg border-border-disabled"
            onClick={handleClose}
          >
            닫기
          </Button>
          <Button type="button" className="rounded-lg" onClick={handleCompleteProfile}>
            프로필 완성하기
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { ProfileRequiredDialog };
export type { ProfileRequiredDialogProps };
