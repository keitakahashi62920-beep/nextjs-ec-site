import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

export async function GET() {
  try {
    const inquiries = await executeQuery(
      'SELECT * FROM inquiries ORDER BY created_at DESC',
    );

    return NextResponse.json(inquiries);
  } catch (error) {
    console.error('お問い合わせ取得エラー：', error);
    return NextResponse.json(
      { message: 'お問い合わせの取得に失敗しました。' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null) {
      return NextResponse.json(
        { message: '氏名、メールアドレス、お問い合わせ内容を入力してください。' },
        { status: 400 },
      );
    }

    const { name, email, message } = body as Record<string, unknown>;
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof message !== 'string' ||
      !message.trim()
    ) {
      return NextResponse.json(
        { message: '氏名、メールアドレス、お問い合わせ内容を入力してください。' },
        { status: 400 },
      );
    }

    await executeQuery(
      'INSERT INTO inquiries (name, email, message) VALUES (?, ?, ?)',
      [name.trim(), email.trim(), message.trim()],
    );

    return NextResponse.json(
      { message: 'お問い合わせを受け付けました。' },
      { status: 201 },
    );
  } catch (error) {
    console.error('お問い合わせ登録エラー：', error);
    return NextResponse.json(
      { message: 'お問い合わせの登録に失敗しました。' },
      { status: 500 },
    );
  }
}
