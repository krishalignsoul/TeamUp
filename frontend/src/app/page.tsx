import { redirect } from "next/navigation";
import { LANDING_ROUTES } from "@/constants";

export default function RootPage() {
  redirect(LANDING_ROUTES.HOME);
}
