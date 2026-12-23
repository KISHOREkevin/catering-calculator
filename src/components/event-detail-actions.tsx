"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteEventAction } from "@/actions/calculator";
import { Button } from "./ui/primitives";
import { useFeedback } from "./ui/app-feedback";

export function DeleteEventButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const { confirm, toast } = useFeedback();
  const [isPending, startTransition] = useTransition();

  async function handleDelete() {
    const ok = await confirm({
      title: `Delete "${title}"?`,
      description:
        "This saved event report will be permanently removed. Your foods and ingredients won't be affected.",
      confirmLabel: "Delete Event",
      tone: "danger",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteEventAction(id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Deleted "${title}".`);
      router.push("/events");
    });
  }

  return (
    <Button
      variant="danger"
      size="sm"
      disabled={isPending}
      onClick={handleDelete}
    >
      <Trash2 className="h-4 w-4" />
      Delete
    </Button>
  );
}
