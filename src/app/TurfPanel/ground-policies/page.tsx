import type { Metadata } from "next";
import GroundPolicies from "./GroundPolicies";

export const metadata: Metadata = {
  title: "Ground Policies — TeamUp Turf Owner",
};

export default function TurfGroundPoliciesPage() {
  return <GroundPolicies />;
}
