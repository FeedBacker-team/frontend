import { postAuth } from './request';

function requestPasswordReset(email: string) {
  return postAuth<{ message: string; expires_in: number }>(
    '/api/auth/password/reset-request',
    {
      body: { email },
      fallbackMessage: '인증번호를 보내지 못했습니다. 다시 시도해 주세요.',
    }
  );
}

function resetPassword(email: string, code: string, newPassword: string) {
  return postAuth<void>('/api/auth/password/reset', {
    body: { email, code, new_password: newPassword },
    fallbackMessage: '비밀번호를 변경하지 못했습니다. 다시 시도해 주세요.',
    responseType: 'void',
  });
}

export { requestPasswordReset, resetPassword };
