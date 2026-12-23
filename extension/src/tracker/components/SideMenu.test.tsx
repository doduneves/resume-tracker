import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { SideMenu, type TrackerSection } from "./SideMenu";

describe("SideMenu", () => {
  let root: Root;
  let container: HTMLDivElement;

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("starts collapsed with accessible names and tooltips", () => {
    renderMenu();

    const tracker = menuButton("Resume tracker");
    const jobFinder = menuButton("Job finder");
    const manager = menuButton("Resume manager");

    expect(tracker.getAttribute("title")).toBe("Resume tracker");
    expect(jobFinder.getAttribute("title")).toBe("Job finder");
    expect(manager.getAttribute("title")).toBe("Resume manager");
    expect(tracker.getAttribute("aria-current")).toBe("page");
    expect(container.textContent).not.toContain("Resume tracker");
    expect(container.querySelector('button[aria-label="Expand menu"]')?.textContent).toContain(
      ">>",
    );
  });

  it("expands labels with >> and collapses with <<", () => {
    renderMenu();

    act(() => {
      menuButton("Expand menu").click();
    });

    expect(container.textContent).toContain("Resume tracker");
    expect(container.textContent).toContain("Job finder");
    expect(container.textContent).toContain("Resume manager");
    expect(menuButton("Collapse menu").textContent).toContain("<<");
    expect(menuButton("Resume tracker").getAttribute("aria-current")).toBe("page");
  });

  it("keeps Job finder disabled and does not change the section", () => {
    renderMenu();

    const jobFinder = menuButton("Job finder");
    expect(jobFinder.getAttribute("aria-disabled")).toBe("true");

    act(() => {
      jobFinder.click();
    });
    expect(currentSection()).toBe("tracker");

    act(() => {
      jobFinder.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
      );
      jobFinder.dispatchEvent(
        new KeyboardEvent("keydown", { key: " ", bubbles: true }),
      );
    });
    expect(currentSection()).toBe("tracker");
    expect(menuButton("Resume tracker").getAttribute("aria-current")).toBe("page");
  });

  it("opens Resume manager from its menu item", () => {
    renderMenu();

    act(() => {
      menuButton("Resume manager").click();
    });

    expect(currentSection()).toBe("resume-manager");
    expect(menuButton("Resume manager").getAttribute("aria-current")).toBe("page");
    expect(menuButton("Resume tracker").getAttribute("aria-current")).toBeNull();
  });

  function renderMenu() {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);

    act(() => {
      root.render(<MenuHarness />);
    });
  }

  function menuButton(name: string) {
    const button = container.querySelector(`button[aria-label="${name}"]`);
    if (!(button instanceof HTMLButtonElement)) {
      throw new Error(`Missing menu button: ${name}`);
    }
    return button;
  }

  function currentSection() {
    return container.querySelector("[data-section]")?.getAttribute("data-section");
  }
});

function MenuHarness() {
  const [section, setSection] = useState<TrackerSection>("tracker");
  return (
    <>
      <SideMenu section={section} onSectionChange={setSection} />
      <p data-section={section}>{section}</p>
    </>
  );
}
