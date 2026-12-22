import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

type AddApplicationRowProps = {
  onAdd: () => Promise<void> | void;
};

export function AddApplicationRow({ onAdd }: AddApplicationRowProps) {
  return (
    <Button type="button" onClick={() => void onAdd()}>
      <Plus aria-hidden="true" />
      Add row
    </Button>
  );
}
