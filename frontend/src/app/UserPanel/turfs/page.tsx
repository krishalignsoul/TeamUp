import type { Metadata } from "next";
import Turfs from "./Turfs";

export const metadata: Metadata = {
  title: "Book a Ground — TeamUp",
};

export default function UserTurfsPage() {
  return <Turfs />;
}
