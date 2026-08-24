import { redirect as nextRedirect } from "next/navigation";
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, usePathname, useRouter, getPathname } = createNavigation(routing);

export function redirect(href: string): never {
  nextRedirect(href);
}
