import { ThreadDetailView } from "./thread-detail-view";

export const metadata = {
  title: "Thread - AI Email Client",
};

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ThreadDetailView threadId={id} />;
}
