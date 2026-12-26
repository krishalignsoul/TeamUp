import type { Metadata } from "next";
import MyRegistrations from "./MyRegistrations";

export const metadata: Metadata = {
  title: "My Tournament Registrations — TeamUp",
};

export default function UserMyRegistrationsPage() {
  return <MyRegistrations />;
}
