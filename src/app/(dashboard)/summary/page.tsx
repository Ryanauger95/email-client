import { SummaryList } from "@/components/dashboard/summary-list";

export const metadata = {
  title: "Summary - AI Email Client",
};

export default function SummaryPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Summary</h1>
      <SummaryList />
    </div>
  );
}
