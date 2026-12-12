'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { AuthError } from '@/apis/auth';
import {
  useSendEmailVerification,
  useSignup,
  useVerifyEmailCode,
} from '@/hooks/useAuth';
import { establishAuthSession } from '@/lib/auth/session';
import { signupSchema, type SignupFormValues } from '@/lib/schemas/auth';
import { cn } from '@/lib/utils';

const INPUT_CLASS =
  'h-10 rounded-md bg-bg-default px-4 text-sm leading-[1.45] tracking-[-0.025em] placeholder:text-text-disabled md:text-sm';
const LABEL_CLASS = 'flex min-h-6 items-center gap-1 text-h5 text-text-default';
const VERIFICATION_BUTTON_CLASS =
  'w-[75px] shrink-0 rounded-lg border-border-disabled px-0 font-medium disabled:bg-bg-deep disabled:[color:var(--color-text-disabled)]';

function PasswordVisibilityButton({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={visible ? '비밀번호 숨기기' : '비밀번호 보기'}
      onClick={onToggle}
      className="flex size-5 cursor-pointer items-center justify-center"
    >
      <Image
        src={visible ? '/icons/visibility_off.svg' : '/icons/visibility.svg'}
        alt=""
        aria-hidden
        width={20}
        height={20}
        unoptimized
      />
    </button>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-center gap-1 text-c2 text-system-alert"
    >
      <span
        aria-hidden
        className="block size-4 shrink-0 bg-system-alert mask-[url(/icons/alert-circle.svg)] mask-center mask-contain mask-no-repeat"
      />
      {message}
    </p>
  );
}

function FieldSuccess({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="flex items-center gap-1 text-c2 text-system-success">
      <span
        aria-hidden
        className="block size-4 shrink-0 bg-system-success mask-[url(/icons/check.svg)] mask-center mask-contain mask-no-repeat"
      />
      {message}
    </p>
  );
}

function getAuthErrorMessage(error: unknown, fallbackMessage: string) {
  return error instanceof AuthError ? error.message : fallbackMessage;
}

function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function VerificationTimer({ remainingSeconds }: { remainingSeconds: number }) {
  return (
    <span aria-hidden className="text-c1 text-rust-600 tabular-nums">
      {formatCountdown(remainingSeconds)}
    </span>
  );
}

function SignupForm() {
  const router = useRouter();
  const [emailVerified, setEmailVerified] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const { mutate: sendEmailCode, isPending: isSendingCode } =
    useSendEmailVerification();
  const { mutate: verifyCode, isPending: isVerifyingCode } =
    useVerifyEmailCode();
  const { mutate: signupAccount, isPending: isSigningUp } = useSignup();
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { verificationCode: '' },
  });

  useEffect(() => {
    if (emailVerified || remainingSeconds === null || remainingSeconds <= 0) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setRemainingSeconds((current) =>
        current === null ? current : current - 1
      );
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [emailVerified, remainingSeconds]);

  useEffect(() => {
    if (emailVerified || remainingSeconds !== 0) {
      return;
    }

    setError('verificationCode', {
      message: '인증번호 유효시간이 만료되었습니다. 다시 요청해주세요',
    });
  }, [emailVerified, remainingSeconds, setError]);

  const onRequestCode = async () => {
    const emailOk = await trigger('email');
    if (!emailOk) {
      return;
    }

    sendEmailCode(
      { email: getValues('email') },
      {
        onSuccess: (data) => {
          setEmailVerified(false);
          setValue('verificationCode', '');
          clearErrors(['email', 'verificationCode']);
          setRemainingSeconds(data.expires_in);
        },
        onError: (error) => {
          setError('email', {
            message: getAuthErrorMessage(error, '인증번호 발송에 실패했습니다'),
          });
        },
      }
    );
  };

  const onConfirmCode = async () => {
    const emailOk = await trigger('email');
    if (!emailOk) {
      return;
    }

    if (remainingSeconds === null) {
      setError('verificationCode', {
        message: '인증번호를 먼저 요청해주세요',
      });
      return;
    }

    if (remainingSeconds <= 0) {
      setError('verificationCode', {
        message: '인증번호 유효시간이 만료되었습니다. 다시 요청해주세요',
      });
      return;
    }

    const code = getValues('verificationCode').trim();
    if (!code) {
      setError('verificationCode', {
        message: '이메일 인증이 완료되지 않았습니다',
      });
      return;
    }

    verifyCode(
      { email: getValues('email'), code },
      {
        onSuccess: (data) => {
          if (!data.verified) {
            setError('verificationCode', {
              message: data.message || '이메일 인증이 완료되지 않았습니다',
            });
            return;
          }

          clearErrors(['verificationCode', 'email']);
          setRemainingSeconds(null);
          setEmailVerified(true);
        },
        onError: (error) => {
          setError('verificationCode', {
            message: getAuthErrorMessage(
              error,
              '이메일 인증이 완료되지 않았습니다'
            ),
          });
        },
      }
    );
  };

  const onSubmit = (values: SignupFormValues) => {
    if (!emailVerified) {
      setError('email', { message: '이메일 인증을 완료해주세요' });
      return;
    }

    signupAccount(
      { email: values.email, password: values.password },
      {
        onSuccess: (data) => {
          establishAuthSession({
            accessToken: data.access_token,
            isProfileCompleted: data.is_profile_completed,
          });
          router.replace('/profile');
        },
        onError: (error) => {
          setError('password', {
            message: getAuthErrorMessage(error, '회원가입에 실패했습니다'),
          });
        },
      }
    );
  };

  const emailState = emailVerified
    ? 'completed'
    : errors.email
      ? 'error'
      : 'default';
  const verificationState = emailVerified
    ? 'completed'
    : errors.verificationCode
      ? 'error'
      : 'default';
  const showVerificationTimer = remainingSeconds !== null && !emailVerified;
  const canVerifyCode =
    remainingSeconds !== null && remainingSeconds > 0 && !emailVerified;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-8"
    >
      <div className="flex flex-col gap-7">
        <h1 className="self-center text-center text-h3 text-text-default">
          회원가입
        </h1>
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="signup-email"
              className={LABEL_CLASS}
            >
              이메일
              <span aria-hidden className="text-h4 text-system-alert">*</span>
            </label>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="example@email.com"
                  readOnly={emailVerified}
                  aria-required
                  aria-invalid={!!errors.email}
                  aria-describedby={
                    errors.email ? 'signup-email-error' : undefined
                  }
                  state={emailState}
                  className={cn(
                    INPUT_CLASS,
                    emailState !== 'error' && 'border-border-default'
                  )}
                  {...register('email', {
                    onChange: () => {
                      if (remainingSeconds !== null) {
                        setRemainingSeconds(null);
                        setValue('verificationCode', '');
                        clearErrors('verificationCode');
                      }
                    },
                  })}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="medium"
                className={VERIFICATION_BUTTON_CLASS}
                disabled={
                  emailVerified || isSendingCode || isVerifyingCode
                }
                onClick={onRequestCode}
              >
                {remainingSeconds === null ? '인증 요청' : '재요청'}
              </Button>
            </div>
            {errors.email?.message ? (
              <FieldError
                id="signup-email-error"
                message={errors.email.message}
              />
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                <Input
                  id="signup-verification-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="인증번호 6자리를 입력하세요"
                  aria-label="인증번호"
                  aria-required
                  readOnly={emailVerified || remainingSeconds === 0}
                  aria-invalid={!!errors.verificationCode}
                  aria-describedby={
                    emailVerified
                      ? 'signup-verification-help signup-verification-success'
                      : errors.verificationCode
                        ? 'signup-verification-help signup-verification-error'
                        : 'signup-verification-help'
                  }
                  state={verificationState}
                  className={cn(
                    INPUT_CLASS,
                    verificationState !== 'error' && 'border-border-default',
                    showVerificationTimer && 'pr-16'
                  )}
                  icon={
                    showVerificationTimer ? (
                      <VerificationTimer remainingSeconds={remainingSeconds} />
                    ) : undefined
                  }
                  {...register('verificationCode', {
                    onChange: () => clearErrors('verificationCode'),
                  })}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="medium"
                className={VERIFICATION_BUTTON_CLASS}
                disabled={
                  !canVerifyCode || isVerifyingCode || isSendingCode
                }
                onClick={onConfirmCode}
              >
                확인
              </Button>
            </div>
            <p id="signup-verification-help" className="text-c2 text-text-info">
              인증번호가 도착하지 않았다면 스팸함을 확인해 주세요.
            </p>
            {emailVerified ? (
              <FieldSuccess
                id="signup-verification-success"
                message="이메일 인증이 완료됐어요"
              />
            ) : errors.verificationCode?.message ? (
              <FieldError
                id="signup-verification-error"
                message={errors.verificationCode.message}
              />
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="signup-password"
            className={LABEL_CLASS}
          >
            비밀번호
            <span aria-hidden className="text-h4 text-system-alert">*</span>
          </label>
          <Input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="비밀번호를 입력해 주세요"
            aria-required
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password
                ? 'signup-password-hint signup-password-error'
                : 'signup-password-hint'
            }
            state={errors.password ? 'error' : 'default'}
            className={cn(
              INPUT_CLASS,
              'pr-10',
              !errors.password && 'border-border-default'
            )}
            icon={
              <PasswordVisibilityButton
                visible={showPassword}
                onToggle={() => setShowPassword((prev) => !prev)}
              />
            }
            {...register('password')}
          />
          <p id="signup-password-hint" className="text-c2 text-text-info">
            영문, 숫자, 특수문자를 모두 포함하여 8자 이상
          </p>
          {errors.password?.message ? (
            <FieldError
              id="signup-password-error"
              message={errors.password.message}
            />
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="signup-password-confirm"
            className={LABEL_CLASS}
          >
            비밀번호 확인
            <span aria-hidden className="text-h4 text-system-alert">*</span>
          </label>
          <Input
            id="signup-password-confirm"
            type={showPasswordConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="비밀번호를 한 번 더 입력해 주세요"
            aria-required
            aria-invalid={!!errors.passwordConfirm}
            aria-describedby={
              errors.passwordConfirm
                ? 'signup-password-confirm-error'
                : undefined
            }
            state={errors.passwordConfirm ? 'error' : 'default'}
            className={cn(
              INPUT_CLASS,
              'pr-10',
              !errors.passwordConfirm && 'border-border-default'
            )}
            icon={
              <PasswordVisibilityButton
                visible={showPasswordConfirm}
                onToggle={() => setShowPasswordConfirm((prev) => !prev)}
              />
            }
            {...register('passwordConfirm')}
          />
          {errors.passwordConfirm?.message ? (
            <FieldError
              id="signup-password-confirm-error"
              message={errors.passwordConfirm.message}
            />
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          variant="secondary"
          size="medium"
          className="w-full rounded-lg font-medium"
          disabled={isSigningUp}
        >
          계정 만들기
        </Button>
        <p className="flex min-h-9 flex-wrap items-center justify-center gap-x-2 text-center text-c1 text-text-sub">
          <span>이미 계정이 있으신가요?</span>
          <Link href="/login" className="underline">
            로그인하기
          </Link>
        </p>
      </div>
    </form>
  );
}

export { SignupForm };
