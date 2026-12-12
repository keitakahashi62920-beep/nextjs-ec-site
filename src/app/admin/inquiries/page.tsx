'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Inquiry = {
  id: number | string;
  name: string;
  email: string;
  message: string;
  created_at: string | Date;
};

function isInquiry(value: unknown): value is Inquiry {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    (typeof value.id === 'number' || typeof value.id === 'string') &&
    'name' in value &&
    typeof value.name === 'string' &&
    'email' in value &&
    typeof value.email === 'string' &&
    'message' in value &&
    typeof value.message === 'string' &&
    'created_at' in value &&
    (typeof value.created_at === 'string' || value.created_at instanceof Date)
  );
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadInquiries = async () => {
      try {
        const response = await fetch('/api/inquiries', {
          signal: controller.signal,
        });
        const data: unknown = await response.json();

        if (!response.ok) {
          const message =
            typeof data === 'object' &&
            data !== null &&
            'message' in data &&
            typeof data.message === 'string'
              ? data.message
              : `お問い合わせを取得できませんでした（HTTP ${response.status}）。`;
          throw new Error(message);
        }

        if (!Array.isArray(data) || !data.every(isInquiry)) {
          throw new Error('お問い合わせデータの形式が正しくありません。');
        }

        setInquiries(
          data.map((inquiry) => ({
            ...inquiry,
            created_at: String(inquiry.created_at),
          })),
        );
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        console.error('お問い合わせ一覧取得エラー：', error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'お問い合わせの取得に失敗しました。',
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadInquiries();
    return () => controller.abort();
  }, []);

  return (
    <main className="container mx-auto px-4 py-8 text-black">
      <Link
        href="/admin/products"
        className="mb-6 inline-block text-indigo-600 hover:underline"
      >
        トップページへ戻る
      </Link>

      <h1 className="mb-6 text-center">お問い合わせ一覧</h1>

      {errorMessage && (
        <p className="py-4 text-center text-red-600" role="alert">
          {errorMessage}
        </p>
      )}

      {loading ? (
        <p className="py-8 text-center text-gray-600">読み込み中です...</p>
      ) : !errorMessage ? (
        <div className="overflow-x-auto rounded-lg shadow">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="border-b border-gray-300 px-4 py-3">ID</th>
                <th className="border-b border-gray-300 px-4 py-3">氏名</th>
                <th className="border-b border-gray-300 px-4 py-3">メールアドレス</th>
                <th className="border-b border-gray-300 px-4 py-3">お問い合わせ内容</th>
                <th className="border-b border-gray-300 px-4 py-3">送信日時</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="border-b border-gray-300 px-4 py-8 text-center text-gray-600"
                  >
                    お問い合わせはありません。
                  </td>
                </tr>
              ) : (
                inquiries.map((inquiry) => (
                  <tr key={inquiry.id} className="align-top hover:bg-gray-50">
                    <td className="border-b border-gray-300 px-4 py-3">{inquiry.id}</td>
                    <td className="border-b border-gray-300 px-4 py-3">{inquiry.name}</td>
                    <td className="border-b border-gray-300 px-4 py-3">{inquiry.email}</td>
                    <td className="max-w-xl whitespace-pre-wrap border-b border-gray-300 px-4 py-3">
                      {inquiry.message}
                    </td>
                    <td className="whitespace-nowrap border-b border-gray-300 px-4 py-3">
                      {new Date(inquiry.created_at).toLocaleString('ja-JP')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </main>
  );
}
