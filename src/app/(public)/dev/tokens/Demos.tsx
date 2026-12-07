"use client";

import { Info } from "@phosphor-icons/react/dist/ssr/Info";
import { useState } from "react";
import { Button } from "@/components/public/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { Tabs } from "@/components/ui/Tabs";
import { Tooltip } from "@/components/ui/Tooltip";

/** Client-side demos for the dev tokens page: the dialog, the sheet, tabs and the tooltip. */
export function Demos() {
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState(false);
  return (
    <div className="flex flex-col gap-s6">
      <div className="flex flex-wrap items-center gap-s4">
        <Button variant="outline" onClick={() => setDialog(true)}>
          Open dialog
        </Button>
        <Button variant="outline" onClick={() => setSheet(true)}>
          Open sheet
        </Button>
        <Tooltip text="Opens in the same tab">
          <button type="button" className="inline-flex min-h-target items-center gap-s2 text-small text-ink-2 hover:text-ink">
            <Icon icon={Info} />
            Hover or focus me
          </button>
        </Tooltip>
      </div>
      <Tabs
        label="Sample tabs"
        items={[
          { key: "one", label: "Languages", content: <p className="max-w-reading text-body">First panel. It cross-fades into the next.</p> },
          { key: "two", label: "Backend", content: <p className="max-w-reading text-body">Second panel.</p> },
          { key: "three", label: "Databases", content: <p className="max-w-reading text-body">Third panel.</p> },
        ]}
      />
      <Dialog open={dialog} onClose={() => setDialog(false)} title="Sample dialog">
        <p className="text-body">Focus stays inside until it closes. Escape and the close button both close it.</p>
        <div className="mt-s5">
          <Button onClick={() => setDialog(false)}>Done</Button>
        </div>
      </Dialog>
      <Dialog open={sheet} onClose={() => setSheet(false)} title="Sample sheet" variant="sheet">
        <p className="max-w-reading text-body">A side sheet on wide screens and a full screen on phones.</p>
      </Dialog>
    </div>
  );
}
