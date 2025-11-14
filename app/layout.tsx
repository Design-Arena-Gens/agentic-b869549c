import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Опрос - Платформа опросов",
  description: "Создавайте и управляйте опросами",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
