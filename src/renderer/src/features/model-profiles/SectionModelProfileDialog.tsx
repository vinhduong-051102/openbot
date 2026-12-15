import type { SidebarSection } from "@openbot/contracts/ipc";
import {
  ApplyModelProfileDialog,
  type ApplyModelProfileDialogSection,
} from "@openbot/ui/features/model-profiles/ApplyModelProfileDialog";
import { useText } from "@openbot/ui/text";
import { createEffect } from "solid-js";
import { actionToast } from "../../action-toast";
import { useModelProfilesState } from "./model-profiles-store";

/** Folder paths such as "Team / Writers", in sidebar order. */
export function modelProfileDialogSections(sections: readonly SidebarSection[]): ApplyModelProfileDialogSection[] {
  const byId = new Map(sections.map((section) => [section.id, section]));
  const label = (section: SidebarSection): string => {
    const names = [section.name];
    const seen = new Set([section.id]);
    let parentId = section.parentId;
    while (parentId && !seen.has(parentId)) {
      seen.add(parentId);
      const parent = byId.get(parentId);
      if (!parent) break;
      names.unshift(parent.name);
      parentId = parent.parentId;
    }
    return names.join(" / ");
  };
  return sections.map((section) => ({ id: section.id, label: label(section) }));
}

export interface SectionModelProfileDialogProps {
  open: boolean;
  onClose: () => void;
  sections: readonly SidebarSection[];
  sectionId?: string | null | undefined;
  profileId?: string | null | undefined;
}

/** Desktop host for the folder model profile dialog: loads profiles and folder defaults when it opens. */
export function SectionModelProfileDialog(props: SectionModelProfileDialogProps) {
  const { t, errorMessage } = useText();
  const store = useModelProfilesState();

  createEffect(
    () => props.open,
    (open) => {
      if (!open) return;
      store.refresh().catch((error: unknown) => {
        actionToast.error(errorMessage(error, t("modelProfiles.loadFailed")));
      });
      store.refreshSectionDefaults().catch(() => undefined);
    },
  );

  return (
    <ApplyModelProfileDialog
      open={props.open}
      onClose={props.onClose}
      profiles={store.profiles()}
      sections={modelProfileDialogSections(props.sections)}
      sectionDefaults={store.sectionDefaults()}
      sectionId={props.sectionId}
      profileId={props.profileId}
      onApply={store.apply}
    />
  );
}
