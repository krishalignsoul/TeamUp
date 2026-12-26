import type { Metadata } from "next";
import Friends from "./Friends";

export const metadata: Metadata = {
  title: "Friends — TeamUp",
};

export default function UserFriendsPage() {
  return <Friends />;
}
