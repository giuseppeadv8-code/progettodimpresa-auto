import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Area riservata", template: "%s | Area riservata" },
  robots: { index: false, follow: false },
};

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-dvh bg-bg">{children}</div>;
}
