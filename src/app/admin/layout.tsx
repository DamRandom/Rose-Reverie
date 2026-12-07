import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Administration",
  description: "Rosé Reverie — Salon operations & appointment management (Demo Mode).",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="min-h-screen bg-background text-foreground">{children}</div>;
}
