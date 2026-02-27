import { InboxView } from "./inbox-view";

export const metadata = {
  title: "Inbox - AI Email Client",
};

export default function InboxPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between pb-4">
        <h1 className="text-2xl font-bold text-foreground">Inbox</h1>
      </div>
      <InboxView />
    </div>
  );
}
