import { textBlocks } from "@/lib/format";
import { cn } from "@/lib/cn";

/** The owner's short texts: paragraphs and bullet lists, rendered as plain text. */
export function TextBlocks({ value, className }: { value: string; className?: string }) {
  return (
    <div className={cn("flex max-w-reading flex-col gap-s3", className)}>
      {textBlocks(value).map((block, index) =>
        block.type === "list" ? (
          <ul key={index} className="flex list-disc flex-col gap-s2 pl-s5">
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={index}>{block.text}</p>
        ),
      )}
    </div>
  );
}
