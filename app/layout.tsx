import type { Metadata } from 'next';
import { Inter, Vazirmatn } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });
const vazirmatn = Vazirmatn({
  weight: ['400', '600'],
  subsets: ['arabic'],
  variable: '--font-vazirmatn'
});

export const metadata: Metadata = {
  title: 'آزمایش حل شدن ذرات - انیمیشن آموزشی',
  description: 'یک انیمیشن آموزشی تعاملی برای نمایش تاثیر اندازه ذرات بر سرعت حل شدن.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className={`${inter.className} ${vazirmatn.variable}`}>
        {children}
      </body>
    </html>
  );
}
