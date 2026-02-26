import { ThreadView } from "@/components/dashboard/thread-view";

export const metadata = {
  title: "Thread - AI Email Client",
};

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="space-y-4">
      <ThreadView threadId={id} />
    </div>
  );
}
