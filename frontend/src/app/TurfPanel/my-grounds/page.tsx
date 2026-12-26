import type { Metadata } from "next";
import MyGrounds from "./MyGrounds";

export const metadata: Metadata = {
  title: "My Grounds — TeamUp Turf Owner",
};

export default function TurfMyGroundsPage() {
  return <MyGrounds />;
}
