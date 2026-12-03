
import { NavLink, Link } from "react-router-dom";
import Logo from "./Logo";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PageNav() {
  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive
        ? "text-primary"
        : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <nav className="relative z-20 mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 lg:px-12">
      <Link to="/" className="shrink-0">
        <Logo />
      </Link>

      <ul className="flex items-center gap-6 sm:gap-8">
        <li>
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
        </li>

        <li>
          <Button
            asChild
            size="sm"
            className="h-9 rounded-full px-4 text-sm font-medium"
          >
            <NavLink to="/login">
              Login
              <ArrowUpRight className="ml-1 size-3.5" />
            </NavLink>
          </Button>
        </li>
      </ul>
    </nav>
  );
}
