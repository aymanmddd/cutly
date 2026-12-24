import { buildSegments } from "@/lib/videoAnalysis";

export default function SilenceTimeline({ silences, duration }) {
  const segments = buildSegments(silences, duration);

  return (
    <div className="flex h-2.5 items-stretch gap-[3px]">
      {segments.map((segment, index) => (
        <span
          key={index}
          style={{ flexGrow: Math.max(segment.length, 0.05), flexBasis: 0 }}
          className={`rounded-[3px] ${segment.kept ? "bg-flame" : "bg-ink/15"}`}
        />
      ))}
    </div>
  );
}