import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { todayIsoDate } from "../../application/services/dates";
import type { Application } from "../../domain/application";
import { useVocabularyService } from "../hooks/VocabularyServiceContext";
import { ChipList } from "./ChipList";
import { InlineTextCell } from "./InlineTextCell";
import { TimelineList } from "./TimelineList";

type DetailDrawerProps = {
  application: Application;
  open: boolean;
  onClose: () => void;
  update: (application: Application) => Promise<void> | void;
  addNote: (id: string, text: string) => Promise<void> | void;
  escapeEnabled?: boolean;
};

export function DetailDrawer({
  application,
  open,
  onClose,
  update,
  addNote,
  escapeEnabled = true,
}: DetailDrawerProps) {
  const [note, setNote] = useState("");
  const { remember } = useStackTagSuggestions();

  useEffect(() => {
    setNote("");
  }, [application.id]);

  function patch(next: Partial<Application>) {
    void update({
      ...application,
      ...next,
      lastUpdated: todayIsoDate(),
    });
  }

  function submitNote() {
    const text = note.trim();
    if (!text) {
      return;
    }
    void addNote(application.id, text);
    setNote("");
  }

  function preventCloseWhenLocked(event: Event) {
    if (!escapeEnabled) {
      event.preventDefault();
    }
  }

  return (
    <Drawer
      open={open}
      direction="right"
      dismissible={escapeEnabled}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && escapeEnabled) {
          onClose();
        }
      }}
    >
      <DrawerContent
        aria-label="Application details"
        className="h-full"
        onEscapeKeyDown={preventCloseWhenLocked}
        onPointerDownOutside={preventCloseWhenLocked}
        onInteractOutside={preventCloseWhenLocked}
      >
        <DrawerHeader className="drawer-header">
          <p className="drawer-kicker">{application.status}</p>
          <DrawerTitle>
            {application.company || "Untitled company"}
          </DrawerTitle>
          <DrawerDescription>
            {application.jobTitle || "No job title"}
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-2">
          <div className="drawer-field">
            <span>Stack</span>
            <ChipList
              values={application.stack}
              onChange={(stack) => patch({ stack })}
              inputLabel="Add stack tag"
              placeholder="Add tag"
              onCreate={remember}
            />
          </div>

          <label className="drawer-field">
            <span>Contact</span>
            <InlineTextCell
              value={application.contact}
              ariaLabel="Contact"
              onSave={(contact) => patch({ contact })}
            />
          </label>

          <label className="drawer-field">
            <span>Rating</span>
            <InlineTextCell
              type="number"
              min={1}
              max={5}
              value={application.rating == null ? "" : String(application.rating)}
              ariaLabel="Rating"
              onSave={(value) =>
                patch({ rating: value === "" ? null : Number(value) })
              }
            />
          </label>

          <label className="drawer-field">
            <span>Match Level</span>
            <InlineTextCell
              value={application.matchLevel}
              ariaLabel="Match Level"
              onSave={(matchLevel) => patch({ matchLevel })}
            />
          </label>

          <section className="drawer-timeline">
            <h3>Timeline</h3>
            <TimelineList entries={application.timeline} />
          </section>

          <label className="drawer-field">
            <span>Add note</span>
            <textarea
              className="inline-cell"
              rows={3}
              aria-label="Add note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submitNote();
                }
              }}
            />
          </label>
        </div>

        <DrawerFooter>
          <Button type="button" onClick={submitNote}>
            Add note
          </Button>
          <DrawerClose asChild>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onClose();
              }}
            >
              Close
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function useStackTagSuggestions() {
  const vocabulary = useVocabularyService();
  const remember = useCallback(
    (tag: string) => {
      void vocabulary.addStackTag(tag).catch(() => undefined);
    },
    [vocabulary],
  );
  return { remember };
}
