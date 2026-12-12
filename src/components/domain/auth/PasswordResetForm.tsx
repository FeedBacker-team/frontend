'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { AuthError } from '@/apis/auth';
import { requestPasswordReset, resetPassword } from '@/apis/auth/passwordReset';
import { Button, buttonVariants } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { AuthLayout } from '@/components/domain/auth/AuthLayout';
import { FieldError } from '@/components/domain/auth/FieldError';
import { emailSchema } from '@/lib/schemas/auth';
import { cn } from '@/lib/utils';

const RESET_PASSWORD_PATTERN =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,64}$/;
const INPUT_CLASS = 'h-10 rounded-md px-4';
const EXPIRED_MESSAGE =
  '인증번호 유효시간이 만료됐어요. 인증번호를 다시 요청해 주세요.';

type ResetStep =
  | { type: 'email'; email: string }
  | { type: 'code'; email: string; expiresAt: number }
  | { type: 'password'; email: string; expiresAt: number; code: string }
  | { type: 'complete' };

type EmailError = { source: 'validation' | 'request'; message: string };

function CodeTimer({ expiresAt }: { expiresAt: number }) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000))
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) window.clearInterval(timer);
    }, 250);

    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
  const seconds = String(remaining % 60).padStart(2, '0');

  return (
    <span aria-hidden className="text-c1 text-rust-600 tabular-nums">
      {minutes}:{seconds}
    </span>
  );
}

function PasswordInput({ confirm = false }: { confirm?: boolean }) {
  const [visible, setVisible] = useState(false);
  const id = confirm ? 'password-confirm' : 'new-password';

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-h5 text-text-default">
        {confirm ? '새 비밀번호 확인' : '새 비밀번호'}{' '}
        <span aria-hidden className="text-system-alert">*</span>
      </label>
      <Input
        id={id}
        name={id}
        type={visible ? 'text' : 'password'}
        autoComplete="new-password"
        required
        maxLength={64}
        placeholder={
          confirm ? '비밀번호를 한 번 더 입력해 주세요' : '비밀번호를 입력해 주세요'
        }
        aria-describedby={confirm ? undefined : 'reset-password-hint'}
        className={cn(INPUT_CLASS, 'border-border-default pr-10')}
        icon={
          <button
            type="button"
            aria-label={visible ? '비밀번호 숨기기' : '비밀번호 보기'}
            onClick={() => setVisible(!visible)}
            className="flex size-6 cursor-pointer items-center justify-center"
          >
            <Image
              src={visible ? '/icons/visibility_off.svg' : '/icons/visibility.svg'}
              alt=""
              width={20}
              height={20}
              unoptimized
            />
          </button>
        }
      />
      {!confirm && (
        <p id="reset-password-hint" className="text-c2 text-text-info">
          영문, 숫자, 특수문자를 모두 포함하여 8자 이상
        </p>
      )}
    </div>
  );
}

function PasswordResetForm() {
  const [step, setStep] = useState<ResetStep>({ type: 'email', email: '' });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState<EmailError | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || step.type === 'complete') return;

    const values = new FormData(event.currentTarget);
    setError('');

    if (step.type === 'code') {
      if (Date.now() >= step.expiresAt) {
        setError(EXPIRED_MESSAGE);
        return;
      }

      const code = String(values.get('code') ?? '').trim();
      if (!/^\d{6}$/.test(code)) {
        setError('인증번호 6자리를 입력해 주세요.');
        return;
      }

      setStep({ ...step, type: 'password', code });
      return;
    }

    if (step.type === 'password') {
      if (Date.now() >= step.expiresAt) {
        setStep({ type: 'code', email: step.email, expiresAt: step.expiresAt });
        setError(EXPIRED_MESSAGE);
        return;
      }

      const password = String(values.get('new-password') ?? '');
      if (!RESET_PASSWORD_PATTERN.test(password)) {
        setError('영문, 숫자, 특수문자를 모두 포함한 8~64자로 입력해 주세요.');
        return;
      }
      if (password !== values.get('password-confirm')) {
        setError('비밀번호가 일치하지 않습니다.');
        return;
      }

      setPending(true);
      try {
        await resetPassword(step.email, step.code, password);
        setStep({ type: 'complete' });
      } catch (cause) {
        setError(cause instanceof AuthError ? cause.message : '비밀번호를 변경하지 못했습니다.');
      } finally {
        setPending(false);
      }
      return;
    }

    const parsedEmail = emailSchema.safeParse(
      String(values.get('email') ?? '').trim()
    );
    if (!parsedEmail.success) {
      setEmailError({ source: 'validation', message: parsedEmail.error.issues[0].message });
      return;
    }

    const email = parsedEmail.data;
    setEmailError(null);
    setPending(true);
    try {
      const { expires_in: expiresIn } = await requestPasswordReset(email);
      setStep({ type: 'code', email, expiresAt: Date.now() + expiresIn * 1000 });
    } catch (cause) {
      if (cause instanceof AuthError) {
        if ([400, 404, 422].includes(cause.status)) {
          setEmailError({ source: 'request', message: cause.message });
        } else {
          setError(cause.message);
        }
      } else {
        setError('인증번호를 보내지 못했습니다.');
      }
    } finally {
      setPending(false);
    }
  }

  if (step.type === 'complete') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg-deep px-4 py-10">
        <div className="flex w-full max-w-84 flex-col gap-8 rounded-xl bg-bg-default p-5 pt-7 shadow-xs">
          <div className="flex flex-col items-center gap-5 text-center">
            <div className="flex size-12 items-center justify-center rounded-lg bg-rust-50">
              <span
                aria-hidden
                className="size-8 bg-rust-600 mask-[url(/icons/check.svg)] mask-center mask-contain mask-no-repeat"
              />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="text-h3 text-text-default">비밀번호가 재설정되었어요.</h1>
              <p className="text-b3 text-text-sub">
                비밀번호가 변경되었어요.
                <br />
                새 비밀번호로 다시 로그인해 주세요.
              </p>
            </div>
          </div>
          <Link href="/login" className={buttonVariants({ size: 'large' })}>
            지금 로그인하기
          </Link>
        </div>
      </div>
    );
  }

  const submitLabel = {
    email: '인증번호 보내기',
    code: '확인',
    password: '변경하기',
  }[step.type];

  return (
    <AuthLayout showLogo={false} closeHref="/login">
      <form
        key={step.type}
        noValidate={step.type === 'email'}
        onSubmit={handleSubmit}
        className="flex flex-col gap-8"
      >
        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-1 text-center">
            <h1 className="text-h3 text-text-default">비밀번호 재설정</h1>
            <p className="text-b3 text-text-sub">
              {step.type === 'email' && (
                <>
                  가입하신 이메일 주소를 입력하시면
                  <br />
                  인증번호를 보내드려요.
                </>
              )}
              {step.type === 'code' && (
                <>
                  <span className="wrap-anywhere">{step.email}</span>로 보낸
                  <br />
                  인증번호를 입력해 주세요.
                </>
              )}
              {step.type === 'password' && (
                <>
                  새 비밀번호를 설정해 주세요.
                  <br />
                  이전 비밀번호와 다르게 설정해 주세요.
                </>
              )}
            </p>
          </div>

          {step.type === 'email' && (
            <div className="flex flex-col gap-2">
              <label htmlFor="reset-email" className="text-h5 text-text-default">가입 이메일</label>
              <Input
                id="reset-email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={step.email}
                placeholder="example@email.com"
                readOnly={pending}
                required
                aria-invalid={!!emailError}
                aria-describedby={emailError ? 'reset-email-error' : undefined}
                state={emailError ? 'error' : 'default'}
                className={cn(INPUT_CLASS, !emailError && 'border-border-default')}
                onChange={(event) => {
                  if (
                    emailError &&
                    (emailError.source === 'request' ||
                      emailSchema.safeParse(event.currentTarget.value.trim()).success)
                  ) {
                    setEmailError(null);
                  }
                }}
              />
              {emailError && (
                <FieldError id="reset-email-error" message={emailError.message} />
              )}
            </div>
          )}
          {step.type === 'code' && (
            <div className="flex flex-col gap-2">
              <label htmlFor="reset-code" className="text-h5 text-text-default">인증번호</label>
              <Input
                id="reset-code"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="인증번호 6자리를 입력하세요"
                aria-describedby="reset-code-hint"
                className={cn(INPUT_CLASS, 'border-border-default pr-16')}
                icon={<CodeTimer expiresAt={step.expiresAt} />}
              />
              <p id="reset-code-hint" className="text-c2 text-text-info">
                인증번호가 도착하지 않았다면 스팸함을 확인해 주세요.
              </p>
            </div>
          )}
          {step.type === 'password' && (
            <fieldset disabled={pending} className="flex min-w-0 flex-col gap-7">
              <PasswordInput />
              <PasswordInput confirm />
            </fieldset>
          )}
          {error && <p role="alert" className="text-c2 text-system-alert">{error}</p>}
        </div>

        <div className="flex flex-col gap-3">
          <Button type="submit" variant="secondary" size="medium" disabled={pending}>
            {submitLabel}
          </Button>
          {step.type === 'code' && error === EXPIRED_MESSAGE && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep({ type: 'email', email: step.email });
              }}
              className="self-center text-c1 text-text-sub underline"
            >
              인증번호 다시 요청하기
            </button>
          )}
          {step.type === 'password' && error && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep({ type: 'code', email: step.email, expiresAt: step.expiresAt });
              }}
              className="self-center text-c1 text-text-sub underline"
            >
              인증번호 다시 입력하기
            </button>
          )}
          <Link href="/login" className="flex h-9 items-center justify-center text-c1 text-text-sub">
            로그인으로 돌아가기
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

export { PasswordResetForm };
