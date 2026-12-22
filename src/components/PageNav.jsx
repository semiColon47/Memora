
import { Link } from "react-router-dom";
import Logo from "./Logo";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PageNav() {
  return (
    <nav className="relative z-20 mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
      <Link to="/" className="shrink-0">
        <Logo />
      </Link>

      <div className="flex items-center gap-3 sm:gap-5">
        <Link
          to="/login"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Login
        </Link>

        <Button
          asChild
          size="sm"
          className="h-9 rounded-full px-4 text-sm font-semibold"
        >
          <Link to="/register">
            Get started
            <ArrowUpRight className="ml-1 size-3.5" />
          </Link>
        </Button>
      </div>
    </nav>
  );
}
