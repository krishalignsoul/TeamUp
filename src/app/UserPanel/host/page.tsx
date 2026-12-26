import type { Metadata } from "next";
import Host from "./Host";

export const metadata: Metadata = {
  title: "Host a Match — TeamUp",
};

export default function UserHostPage() {
  return <Host />;
}
