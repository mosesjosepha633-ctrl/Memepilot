import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MemePilot",
  description: "Automated Solana meme-token paper trading dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
