import "./globals.css";
export const metadata = { title: "NIVARA – Care. Anytime.", description: "AI receptionist for Indian businesses" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
