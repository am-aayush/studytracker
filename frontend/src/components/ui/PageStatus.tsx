import { AlertCircle, Inbox } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function BannerSkeleton() {
  return (
    <Card className="p-6 sm:p-8">
      <div className="animate-pulse space-y-4">
        <div className="h-4 w-40 rounded bg-slate-200" />
        <div className="h-10 w-48 rounded bg-slate-200" />
      </div>
    </Card>
  );
}

export function StatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className={
        count === 3
          ? "grid gap-4 sm:grid-cols-3"
          : "grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      }
    >
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="p-5">
          <div className="animate-pulse space-y-3">
            <div className="h-7 w-24 rounded bg-slate-200" />
            <div className="h-4 w-32 rounded bg-slate-100" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <Card className="divide-y divide-slate-100 overflow-hidden">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex animate-pulse items-center justify-between gap-4 p-5">
          <div className="flex-1 space-y-2.5">
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="h-5 w-3/5 rounded bg-slate-200" />
            <div className="h-3.5 w-2/5 rounded bg-slate-100" />
          </div>
          <div className="h-9 w-28 rounded-xl bg-slate-200" />
        </div>
      ))}
    </Card>
  );
}

export function CardsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="p-5">
          <div className="animate-pulse space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-slate-200" />
              <div className="h-6 w-20 rounded-full bg-slate-200" />
            </div>
            <div className="h-5 w-2/3 rounded bg-slate-200" />
            <div className="h-2 w-full rounded-full bg-slate-100" />
            <div className="h-10 w-full rounded-xl bg-slate-200" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function ChartGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="p-5 sm:p-6">
          <div className="animate-pulse space-y-4">
            <div className="space-y-2">
              <div className="h-5 w-48 rounded bg-slate-200" />
              <div className="h-3.5 w-32 rounded bg-slate-100" />
            </div>
            <div className="h-64 w-full rounded-xl bg-slate-100" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-500">
        <Inbox size={20} />
      </div>
      <p className="mt-3 text-sm font-bold text-slate-800">{title}</p>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
    </Card>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="p-8 text-center">
      <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-rose-50 text-rose-600">
        <AlertCircle size={20} />
      </div>
      <p className="mt-3 text-sm font-semibold text-slate-800">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-4">
          Retry
        </Button>
      )}
    </Card>
  );
}
