import { SummaryView } from "./summary-view";

export const metadata = {
  title: "Summary - AI Email Client",
};

export default function SummaryPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between pb-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Summary</h1>
          <p className="text-sm text-muted-foreground">
            FYI emails and newsletters
          </p>
        </div>
      </div>
      <SummaryView />
    </div>
  );
}
