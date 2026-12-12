'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ContactPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();

    if (!name || !email || !message) {
      setErrorMessage('すべての項目を入力してください。');
      return;
    }

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      const data: unknown = contentType.includes('application/json')
        ? await response.json()
        : null;
      if (!response.ok) {
        const apiMessage =
          typeof data === 'object' &&
          data !== null &&
          'message' in data &&
          typeof data.message === 'string'
            ? data.message
            : `お問い合わせの送信に失敗しました（HTTP ${response.status}）。`;
        setErrorMessage(apiMessage);
        return;
      }

      router.push('/?submitted=1');
      router.refresh();
    } catch (error) {
      console.error('お問い合わせ送信エラー：', error);
      setErrorMessage('通信エラーが発生しました。時間をおいて再度お試しください。');
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-10 text-black">
      <Link href="/" className="mb-6 inline-block text-indigo-600 hover:underline">
        ← トップページへ戻る
      </Link>

      <h1 className="mb-6 text-center">お問い合わせ</h1>

      {errorMessage && (
        <p className="mb-4 text-center text-red-600" role="alert">
          {errorMessage}
        </p>
      )}
      <form onSubmit={handleSubmit} className="w-full space-y-6 rounded-xl bg-white p-8 shadow-lg">
        <div>
          <label htmlFor="name" className="mb-1 block font-bold">
            氏名
          </label>
          <input
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            required
            className="w-full rounded-sm border border-gray-300 px-3 py-2 text-black focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block font-bold">
            メールアドレス
          </label>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            required
            className="w-full rounded-sm border border-gray-300 px-3 py-2 text-black focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="message" className="mb-1 block font-bold">
            お問い合わせ内容
          </label>
          <textarea
            id="message"
            name="message"
            rows={6}
            required
            className="w-full rounded-sm border border-gray-300 px-3 py-2 text-black focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-sm bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700"
        >
          送信
        </button>
      </form>
    </main>
  );
}