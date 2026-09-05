import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-zinc-500 text-sm">
            {title}
          </p>

          <h2 className="text-3xl font-bold text-white mt-2">
            {value}
          </h2>
        </div>

        <div className="w-14 h-14 rounded-xl bg-zinc-800 flex items-center justify-center">
          <Icon size={28} className="text-white" />
        </div>
      </div>
    </div>
  );
}