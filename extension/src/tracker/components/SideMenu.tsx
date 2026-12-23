import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { ClipboardList, FileText, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export type TrackerSection = "tracker" | "resume-manager";

type SideMenuProps = {
  section: TrackerSection;
  onSectionChange: (section: TrackerSection) => void;
};

export function SideMenu({ section, onSectionChange }: SideMenuProps) {
  const [expanded, setExpanded] = useState(false);

  function ignoreDisabledActivation(
    event: MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLButtonElement>,
  ) {
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <nav
      className={`side-menu${expanded ? " is-expanded" : ""}`}
      aria-label="Main"
    >
      <Button
        type="button"
        variant="ghost"
        className="side-menu-item"
        aria-label="Resume tracker"
        title="Resume tracker"
        aria-current={section === "tracker" ? "page" : undefined}
        onClick={() => onSectionChange("tracker")}
      >
        <ClipboardList aria-hidden="true" />
        {expanded ? <span className="side-menu-label">Resume tracker</span> : null}
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="side-menu-item is-disabled"
        aria-label="Job finder"
        title="Job finder"
        aria-disabled="true"
        onClick={ignoreDisabledActivation}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            ignoreDisabledActivation(event);
          }
        }}
      >
        <Search aria-hidden="true" />
        {expanded ? <span className="side-menu-label">Job finder</span> : null}
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="side-menu-item"
        aria-label="Resume manager"
        title="Resume manager"
        aria-current={section === "resume-manager" ? "page" : undefined}
        onClick={() => onSectionChange("resume-manager")}
      >
        <FileText aria-hidden="true" />
        {expanded ? (
          <span className="side-menu-label">Resume manager</span>
        ) : null}
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="side-menu-item side-menu-expand"
        aria-label={expanded ? "Collapse menu" : "Expand menu"}
        title={expanded ? "Collapse menu" : "Expand menu"}
        aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}
      >
        <span className="side-menu-expand-label">{expanded ? "<<" : ">>"}</span>
      </Button>
    </nav>
  );
}
