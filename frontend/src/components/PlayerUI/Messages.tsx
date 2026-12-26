import type { Message } from "@/content/TurfPanel/turf.types";
import { formatDate } from "@/lib/turfPanel";

/** A conversation with an organizer or with TeamUp. */
export default function Messages({ messages }: { messages: Message[] }) {
  return (
    <ul className="space-y-3">
      {messages.map((message, idx) => {
        const isMine = message.author === "You";
        return (
          <li key={idx} className={`max-w-[85%] text-sm ${isMine ? "ml-auto" : ""}`}>
            <p className={`rounded-2xl px-4 py-2.5 whitespace-pre-line ${isMine ? "rounded-br-sm bg-[#166534] text-white" : "rounded-bl-sm border border-border bg-background text-body-text"}`}>{message.text}</p>
            <p className={`mt-1 text-xs text-secondary-text ${isMine ? "text-right" : ""}`}>{message.author}, {formatDate(message.sentOn)}</p>
          </li>
        );
      })}
    </ul>
  );
}
