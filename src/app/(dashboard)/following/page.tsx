import { FollowingView } from "./following-view";

export const metadata = {
  title: "Following - AI Email Client",
};

export default function FollowingPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between pb-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Following</h1>
          <p className="text-sm text-muted-foreground">
            Conversations you are tracking
          </p>
        </div>
      </div>
      <FollowingView />
    </div>
  );
}
