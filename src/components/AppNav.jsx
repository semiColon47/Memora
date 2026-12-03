
import { NavLink } from "react-router-dom";
import { MapPin, Globe } from "lucide-react";

const links = [
  { to: "cities", label: "Cities", icon: MapPin },
  { to: "countries", label: "Countries", icon: Globe },
];

export default function AppNav() {
  return (
    <nav className="mt-12 w-full px-2">
      <ul className="flex flex-col items-center gap-3">
        {links.map(({ to, label, icon: Icon }) => (
          <li key={to} className="w-full">
            <NavLink
              to={to}
              title={label}
              className={({ isActive }) =>
                `group relative mx-auto flex size-12 items-center justify-center rounded-xl transition-all duration-300
                ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:-translate-y-0.5"
                }`
              }
            >
              <Icon className="size-5 transition-transform duration-300 group-hover:scale-110" />
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// old code
// import { NavLink } from "react-router-dom";
// import styles from "./AppNav.module.css";
// export default function AppNav() {
//   return (
//     <nav className={styles.nav}>
//       <ul>
//         <li>
//           <NavLink to="cities">Cities</NavLink>
//         </li>
//         <li>
//           <NavLink to="countries">Countries</NavLink>
//         </li>
//       </ul>
//     </nav>
//   );
// }
