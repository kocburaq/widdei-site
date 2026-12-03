import { Reveal } from "@/components/animations/Reveal";
import { StatusBadge, type Status } from "@/components/ui/StatusBadge";

export interface RoadmapItem {
  phase: string;
  title: string;
  text: string;
  status?: Status;
}

/** Horizontal engineering timeline (stacks vertically on mobile). No dates are implied. */
export function Roadmap({
  items,
  statusLabels,
}: {
  items: RoadmapItem[];
  statusLabels?: Partial<Record<Status, string>>;
}) {
  return (
    <Reveal
      as="ol"
      className="relative grid gap-10 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))] md:gap-6"
      stagger={0.1}
    >
      <span
        aria-hidden
        className="absolute top-[7px] right-0 left-0 hidden h-px bg-line md:block"
      />
      {items.map((item) => (
        <li key={item.phase} data-reveal className="relative pl-8 md:pl-0">
          <span
            aria-hidden
            className="absolute top-1 left-0 size-3.5 border border-cyan bg-obsidian md:relative md:block"
          />
          <span
            aria-hidden
            className="absolute top-5 bottom-[-2.5rem] left-[6px] w-px bg-line md:hidden"
          />
          <p className="font-mono text-micro text-cyan uppercase md:mt-6">{item.phase}</p>
          <h3 className="mt-3 text-2xl">{item.title}</h3>
          <p className="mt-3 max-w-sm text-titanium/80">{item.text}</p>
          {item.status && statusLabels?.[item.status] ? (
            <StatusBadge status={item.status} label={statusLabels[item.status]!} className="mt-5" />
          ) : null}
        </li>
      ))}
    </Reveal>
  );
}
