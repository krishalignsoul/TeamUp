interface SquadPlacesProps {
  capacity: number;
  confirmed: number;
  size?: "sm" | "lg";
  dark?: boolean;
}

/** One mark per place: filled when a player is in, outlined when it is open. */
export default function SquadPlaces({ capacity, confirmed, size = "sm", dark }: SquadPlacesProps) {
  const filled = dark ? "bg-[#a3e635]" : "bg-[#16a34a]";
  const open = dark ? "border border-dashed border-white/50" : "border border-[#8fa598]";

  return (
    <div aria-hidden="true" className={`flex flex-wrap ${size === "lg" ? "gap-2.5 sm:gap-3" : "gap-1"}`}>
      {Array.from({ length: capacity }, (_, idx) => (
        <span
          key={idx}
          className={`rounded-full transition-colors duration-300 ${size === "lg" ? "size-9 sm:size-11" : "size-2.5"} ${idx < confirmed ? filled : open}`}
        />
      ))}
    </div>
  );
}
