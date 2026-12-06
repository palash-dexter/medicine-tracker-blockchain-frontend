import { formatDateTime } from "@/lib/format";
import type { TrailEntry } from "@/types/batch";

export default function Timeline({ entries }: { entries: TrailEntry[] }) {
    return (
        <ol className="ml-[5px] border-l border-border">
            {entries.map((entry, index) => {
                const latest = index === entries.length - 1;
                return (
                    <li
                        key={`${entry.at}-${index}`}
                        className={`relative pl-6 ${latest ? "" : "pb-7"}`}
                    >
                        <span
                            aria-hidden="true"
                            className={
                                "absolute -left-[5.5px] top-1.5 size-2.5 rounded-full " +
                                (latest ? "bg-primary ring-4 ring-primary/15" : "bg-muted-foreground/40")
                            }
                        />
                        <p className="text-sm font-medium leading-snug">{entry.action}</p>
                        <p className="text-sm text-muted-foreground">{entry.organization}</p>
                        <time
                            dateTime={entry.at}
                            className="mt-0.5 block text-xs tabular-nums text-muted-foreground"
                        >
                            {formatDateTime(entry.at)}
                        </time>
                    </li>
                );
            })}
        </ol>
    );
}