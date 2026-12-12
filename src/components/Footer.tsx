import Image from 'next/image';
import Link from 'next/link';
import { connection } from 'next/server';

// 共通フッター
export default async function Footer() {
  await connection();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 py-4 text-white">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-gray-700 pb-8 mb-8">
        <div>
          <Link href="/" aria-label="SAMURAI Storeトップへ">
            <Image
              src="/images/samurai-store-logo.png"
              alt="SAMURAI Store"
              width={180}
              height={48}
              className="mb-4 h-12 w-auto rounded bg-white p-1 object-contain"
            />
          </Link>
          <h3 className="text-xl mb-4">SAMURAI Storeについて</h3>
          <p className="text-sm leading-relaxed">最新のトレンドとテクノロジーを取り入れたアイテムをお届けします。</p>
        </div>

        <div>
          <h3 className="text-xl mb-4">クイックリンク</h3>
          <ul className="space-y-2 list-none pl-0">
            <li><Link href="/privacy">プライバシーポリシー</Link></li>
            <li><Link href="/terms">利用規約</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xl mb-4">お問い合わせ</h3>
          <p><Link href="/contact">お問い合わせはこちら</Link></p>
          <div className="mt-4 flex items-center gap-4" aria-label="SNSリンク">
            <Link href="#" aria-label="Facebook">
              <Image src="/icons/facebook-icon.png" alt="" width={24} height={24} />
            </Link>
            <Link href="#" aria-label="X">
              <Image src="/icons/x-icon.svg" alt="" width={24} height={24} style={{ width: 24, height: 24 }} />
            </Link>
            <Link href="#" aria-label="YouTube">
              <Image src="/icons/youtube-icon.svg" alt="" width={24} height={24} style={{ width: 24, height: 24 }} />
            </Link>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 text-center text-sm">
        <p>&copy; {currentYear} SAMURAI Store. All Rights Reserved.</p>
      </div>
    </footer>
  );
}