"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { Archive } from "lucide-react";
import { Button } from "@/components/admin/ui";
import { useConfirm } from "@/components/admin/overlays";

function Inner({ code }: { code: string }) {
  const { pending } = useFormStatus();
  const confirm = useConfirm();
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <Button
      ref={ref}
      type="button"
      variant="danger"
      pending={pending}
      onClick={async () => {
        if (!(await confirm({ title: "Archive this project?", description: `${code} leaves the project lists and dashboard. Its data is kept.`, confirmLabel: "Archive project" }))) return;
        ref.current?.form?.requestSubmit();
      }}
    >
      <Archive aria-hidden /> Archive project
    </Button>
  );
}

/** Archive with a confirmation first (it was a one-click submit). The server action is unchanged. */
export function ArchiveProjectForm({ action, code }: { action: () => Promise<void>; code: string }) {
  return (
    <form action={action} className="flex justify-end">
      <Inner code={code} />
    </form>
  );
}
