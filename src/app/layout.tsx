import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Northstar University | Student Support",
  description: "College information and student support portal",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
