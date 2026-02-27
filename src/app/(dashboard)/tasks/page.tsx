import { TasksView } from "./tasks-view";

export const metadata = {
  title: "Tasks - AI Email Client",
};

export default function TasksPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between pb-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
          <p className="text-sm text-muted-foreground">
            Emails that require your action
          </p>
        </div>
      </div>
      <TasksView />
    </div>
  );
}
