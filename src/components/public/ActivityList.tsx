import { UsersThree } from "@phosphor-icons/react/dist/ssr/UsersThree";
import { CardShell, IconCircle } from "@/components/ui/Cards";
import type { PublicSettings } from "@/lib/schemas/settings";

type Activity = NonNullable<NonNullable<PublicSettings["identity"]>["activities"]>[number];

/** Societies and leadership roles, as entered in the admin (Identity). */
export function ActivityList({ items }: { items?: Activity[] }) {
  if (!items?.length) return null;
  return (
    <ul className="grid gap-s5 md:grid-cols-3">
      {items.map((item) => (
        <li key={`${item.role}-${item.organisation}`} className="flex min-w-0">
          <CardShell className="w-full">
            <div className="flex items-start gap-s4">
              <IconCircle>
                <UsersThree size={20} />
              </IconCircle>
              <div className="min-w-0">
                <h3 className="text-body font-semibold wrap-break-word">{item.organisation}</h3>
                <p className="text-small text-ink-2">{item.role}</p>
              </div>
            </div>
          </CardShell>
        </li>
      ))}
    </ul>
  );
}
