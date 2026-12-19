import { AnnouncementBar } from "./AnnouncementBar";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

interface StoreShellProps {
  children: React.ReactNode;
  hideAnnouncement?: boolean;
}

export function StoreShell({ children, hideAnnouncement = false }: StoreShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111827]">
      {!hideAnnouncement && <AnnouncementBar />}
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
