import { FollowingList } from "@/components/dashboard/following-list";

export const metadata = {
  title: "Following - AI Email Client",
};

export default function FollowingPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Following</h1>
      <FollowingList />
    </div>
  );
}
