import { redirect } from "next/navigation";
import { USER_ROUTES } from "@/constants/routes";

export default function UserPanelPage() {
  redirect(USER_ROUTES.dashboard);
}
