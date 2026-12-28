'use client';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/common/Button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
} from '@/components/common/Dialog';

type LoginRequiredDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function LoginRequiredDialog({ open, onOpenChange }: LoginRequiredDialogProps) {
  const router = useRouter();

  function handleLogin() {
    onOpenChange(false);
    router.push('/login');
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-86 gap-8 bg-bg-default px-5 pt-7 pb-5 shadow-[0_1px_1px_#0000000f]">
        <div className="flex flex-col items-center gap-5">
          <div className="flex size-12 items-center justify-center rounded-lg bg-rust-50">
            <span
              aria-hidden
              className="size-8 bg-rust-600 mask-[url(/icons/key.svg)] mask-center mask-contain mask-no-repeat"
            />
          </div>
          <div className="flex flex-col gap-1 text-center">
            <DialogPrimitive.Title className="text-h3 text-text-default">
              로그인 후 참여할 수 있어요
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="text-b3 text-text-sub">
              프로젝트 등록과 QA 모집, QA 참여는
              <br />
              로그인 후 이용할 수 있어요.
            </DialogPrimitive.Description>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="rounded-lg border-border-disabled"
            onClick={() => onOpenChange(false)}
          >
            둘러보기
          </Button>
          <Button type="button" className="rounded-lg" onClick={handleLogin}>
            로그인하기
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { LoginRequiredDialog };
export type { LoginRequiredDialogProps };
