import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export interface EmailMessage {
  id: string;
  from: {
    name: string;
    email: string;
    avatarUrl?: string;
  };
  to: Array<{ name: string; email: string }>;
  cc?: Array<{ name: string; email: string }>;
  date: string;
  subject: string;
  bodyHtml: string;
}

export interface EmailDetailProps {
  email: EmailMessage;
}

export function EmailDetail({ email }: EmailDetailProps) {
  const initials = email.from.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col">
      <div className="border-b p-6">
        <h1 className="text-xl font-semibold text-foreground">
          {email.subject}
        </h1>
        <div className="mt-4 flex items-start gap-4">
          <Avatar className="h-10 w-10">
            {email.from.avatarUrl && (
              <AvatarImage src={email.from.avatarUrl} alt={email.from.name} />
            )}
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {email.from.name}
              </span>
              <span className="text-xs text-muted-foreground">
                &lt;{email.from.email}&gt;
              </span>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              <span>
                To:{" "}
                {email.to.map((r) => r.name || r.email).join(", ")}
              </span>
              {email.cc && email.cc.length > 0 && (
                <span className="ml-2">
                  Cc:{" "}
                  {email.cc.map((r) => r.name || r.email).join(", ")}
                </span>
              )}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {email.date}
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 p-6">
        <div
          className="prose prose-sm max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: email.bodyHtml }}
        />
      </div>
    </div>
  );
}
