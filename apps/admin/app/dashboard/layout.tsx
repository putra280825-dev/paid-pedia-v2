import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import OrderLiveNotifications from "@/components/OrderLiveNotifications";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-zinc-900">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Navbar />
        <OrderLiveNotifications />

        <main className="flex-1 p-6 bg-zinc-900">
          {children}
        </main>
      </div>
    </div>
  );
}
