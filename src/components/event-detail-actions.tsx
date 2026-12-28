"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { deleteEventAction } from "@/actions/calculator";
import { useLanguage } from "./language-provider";
import { Button } from "./ui/primitives";
import { useFeedback } from "./ui/app-feedback";

export function BackToEventsLink() {
  const { t } = useLanguage();
  return (
    <Link
      href="/events"
      className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900"
    >
      <ArrowLeft className="h-4 w-4" />
      {t.events.backToEvents}
    </Link>
  );
}

export function DeleteEventButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { confirm, toast } = useFeedback();
  const [isPending, startTransition] = useTransition();

  async function handleDelete() {
    await confirm({
      title: `${t.common.delete} "${title}"?`,
      description: t.events.deleteDesc,
      confirmLabel: t.events.deleteEventBtn,
      loadingLabel: locale === "ta" ? "நீக்கப்படுகிறது..." : "Deleting...",
      cancelLabel: t.common.cancel,
      tone: "danger",
      onConfirm: async () => {
        const res = await deleteEventAction(id);
        if (!res.ok) {
          toast.error(res.error);
          return false;
        }
        toast.success(
          locale === "ta" ? `"${title}" நீக்கப்பட்டது.` : `Deleted "${title}".`,
        );
        startTransition(() => {
          router.push("/events");
        });
        return true;
      },
    });
  }

  return (
    <Button
      variant="danger"
      size="sm"
      loading={isPending}
      onClick={handleDelete}
    >
      {!isPending && <Trash2 className="h-4 w-4" />}
      {t.common.delete}
    </Button>
  );
}
