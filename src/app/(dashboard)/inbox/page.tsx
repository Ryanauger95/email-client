import { EmailList } from "@/components/dashboard/email-list";

export const metadata = {
  title: "Inbox - AI Email Client",
};

export default function InboxPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Inbox</h1>
      <EmailList />
    </div>
  );
}
