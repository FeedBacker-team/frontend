import type { Metadata } from 'next';

import { PasswordResetForm } from '@/components/domain/auth/PasswordResetForm';

export const metadata: Metadata = {
  title: '비밀번호 재설정',
};

export default function ResetPasswordPage() {
  return <PasswordResetForm />;
}
