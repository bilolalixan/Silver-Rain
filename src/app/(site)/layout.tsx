import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AssistantWidget from "@/components/AssistantWidget";
import CustomCursor from "@/components/CustomCursor";
import CartDrawer from "@/components/store/CartDrawer";
import { getCatalog } from "@/lib/catalog";
import { CatalogProvider } from "@/lib/CatalogContext";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { services, packages, reviews } = await getCatalog();
  // Lists and cards only need the short fields; the service detail page gets
  // the long description, benefits and areas from its own server loader.
  const lite = services.map((s) => ({ ...s, longDescription: s.description, benefits: [], areas: [] }));

  return (
    <CatalogProvider value={{ services: lite, packages, reviews }}>
      <div className="sr-cursor-zone flex flex-col flex-1">
        <CustomCursor />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <AssistantWidget />
        <CartDrawer />
      </div>
    </CatalogProvider>
  );
}
