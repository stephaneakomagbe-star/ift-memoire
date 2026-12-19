import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { EventItem } from "../types";
import { formatDate } from "../utils/format";
import { DemoTag } from "./ui";

export default function EventRow({ e }: { e: EventItem }) {
  return (
    <li className="border-t border-marine/20">
      <Link to={`/evenements/${e.id}`} className="group grid gap-2 py-5 sm:grid-cols-[11rem_1fr_auto] sm:gap-6">
        <time className="text-sm text-dore-fonce">{formatDate(e.date)}</time>
        <div>
          <h3 className="flex flex-wrap items-center gap-2 text-xl font-semibold group-hover:underline">{e.title}{e.demo && <DemoTag />}</h3>
          {e.summary && <p className="mt-1 max-w-2xl text-ardoise">{e.summary}</p>}
          <p className="mt-2 text-sm text-ardoise">{[e.category, e.community_name].filter(Boolean).join(" — ")}</p>
        </div>
        {e.cover ? (
          <img src={e.cover} alt="" loading="lazy" onError={(ev) => (ev.currentTarget.style.display = "none")}
            className="hidden h-20 w-28 object-cover object-top sm:block" />
        ) : (
          <ArrowRight className="hidden h-5 w-5 self-center text-dore-fonce sm:block" aria-hidden />
        )}
      </Link>
    </li>
  );
}
