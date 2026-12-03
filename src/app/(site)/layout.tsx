import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppWidget from "@/components/WhatsAppWidget";
import CustomCursor from "@/components/CustomCursor";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sr-cursor-zone flex flex-col flex-1">
      <CustomCursor />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppWidget />
    </div>
  );
}
