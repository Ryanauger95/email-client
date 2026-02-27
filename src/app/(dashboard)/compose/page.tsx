"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RecipientInput } from "@/components/compose/recipient-input";
import { useActiveAccount } from "@/hooks/use-accounts";

export default function ComposePage() {
  const router = useRouter();
  const { activeAccount, accounts, setActiveAccountId } = useActiveAccount();
  const [to, setTo] = React.useState<string[]>([]);
  const [cc, setCc] = React.useState<string[]>([]);
  const [bcc, setBcc] = React.useState<string[]>([]);
  const [subject, setSubject] = React.useState("");
  const [body, setBody] = React.useState("");
  const [showCcBcc, setShowCcBcc] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSend = async () => {
    if (!activeAccount) {
      setError("Please connect an email account first.");
      return;
    }

    if (to.length === 0) {
      setError("Please add at least one recipient.");
      return;
    }

    if (!subject.trim()) {
      setError("Please add a subject.");
      return;
    }

    setSending(true);
    setError(null);

    try {
      const res = await fetch("/api/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: activeAccount.id,
          to,
          cc: cc.length > 0 ? cc : undefined,
          bcc: bcc.length > 0 ? bcc : undefined,
          subject,
          bodyHtml: `<div>${body.replace(/\n/g, "<br />")}</div>`,
          bodyText: body,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error?.message || "Failed to send email");
      }

      router.push("/inbox");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between pb-4">
        <h1 className="text-2xl font-bold text-foreground">Compose</h1>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background">
        {/* Header fields */}
        <div className="space-y-2 border-b border-border p-4">
          {/* Account selector */}
          {accounts.length > 0 && (
            <div className="flex items-center gap-2">
              <label className="w-16 shrink-0 text-sm text-muted-foreground">
                From
              </label>
              <select
                value={activeAccount?.id ?? ""}
                onChange={(e) => setActiveAccountId(e.target.value || null)}
                className="flex-1 rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground"
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.displayName
                      ? `${account.displayName} <${account.email}>`
                      : account.email}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <label className="w-16 shrink-0 text-sm text-muted-foreground">
              To
            </label>
            <RecipientInput
              value={to}
              onChange={setTo}
              placeholder="Recipients"
            />
            {!showCcBcc && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCcBcc(true)}
                className="shrink-0 text-xs text-muted-foreground"
              >
                Cc/Bcc
              </Button>
            )}
          </div>

          {showCcBcc && (
            <>
              <div className="flex items-center gap-2">
                <label className="w-16 shrink-0 text-sm text-muted-foreground">
                  Cc
                </label>
                <RecipientInput
                  value={cc}
                  onChange={setCc}
                  placeholder="Cc recipients"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="w-16 shrink-0 text-sm text-muted-foreground">
                  Bcc
                </label>
                <RecipientInput
                  value={bcc}
                  onChange={setBcc}
                  placeholder="Bcc recipients"
                />
              </div>
            </>
          )}

          <div className="flex items-center gap-2">
            <label className="w-16 shrink-0 text-sm text-muted-foreground">
              Subject
            </label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="border-0 shadow-none focus-visible:ring-0"
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your email..."
            className="h-full min-h-[300px] w-full resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border p-3">
          <div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
            >
              Discard
            </Button>
            <Button
              onClick={handleSend}
              disabled={sending}
              size="sm"
            >
              <Send className="mr-2 h-4 w-4" />
              {sending ? "Sending..." : "Send"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
