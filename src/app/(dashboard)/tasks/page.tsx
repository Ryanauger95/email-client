import { TaskList } from "@/components/dashboard/task-list";

export const metadata = {
  title: "Tasks - AI Email Client",
};

export default function TasksPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Tasks</h1>
      <TaskList classification="task" />
    </div>
  );
}
