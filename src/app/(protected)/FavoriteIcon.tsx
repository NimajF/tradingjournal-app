"use client";

import { startTransition, useOptimistic } from "react";
import { unstable_rethrow } from "next/navigation";
import { toast } from "sonner";
import { updateJournal } from "@/app/actions/journal";
import { updateNewsletter } from "@/app/actions/newsletter";
import IconPicker, { type IconValue } from "@/app/components/IconPicker";
import { ACTION_FAILED_MESSAGE } from "@/lib/constants/app";

// The icon of one favorite in the sidebar. Picking here saves right away, there is no Save button
type Props = IconValue & {
  kind: "journal" | "newsletter";
  id: string;
  name: string;
};

export default function FavoriteIcon({ kind, id, name, icon, color }: Props) {
  // useOptimistic shows the value we set only while the save is running. After that it
  // shows the props again, so a failed save goes back on its own
  const [look, setLook] = useOptimistic<IconValue>({ icon, color });

  function save(next: IconValue) {
    // The optimistic setter only works inside a transition, which lasts until the action ends
    startTransition(async () => {
      setLook(next);
      // The picker says "color" and the database column is "icon_color"
      const input = { icon: next.icon, icon_color: next.color };
      try {
        // The action calls revalidatePath, so new props arrive with the saved icon
        const res =
          kind === "journal"
            ? await updateJournal(id, input)
            : await updateNewsletter(id, input);
        if (res.error) toast.error(res.error);
      } catch (err) {
        // redirect() works by throwing (requireUser uses it), so let Next handle that one
        unstable_rethrow(err);
        toast.error(ACTION_FAILED_MESSAGE);
      }
    });
  }
  return (
    <IconPicker
      kind={kind}
      {...look}
      onChange={save}
      variant="row"
      label={`Change icon of ${name}`}
    />
  );
}
