import { Link } from "react-router-dom";
import styles from "./Homepage.module.css";
import PageNav from "../components/PageNav";

import { Button } from "@/components/ui/button";

export default function Homepage() {
  return (
    <main className={styles.homepage}>
      <PageNav />
      <section>
        <h1>
          You travel the world.
          <br />
          WorldWise keeps track of your adventures.
        </h1>
        <h2>
          A world map that tracks your footsteps into every city you can think
          of. Never forget your wonderful experiences, and show your friends how
          you have wandered the world.
        </h2>
        {/* <Link to="/login" className="cta">
          Start Tracking Now
        </Link> */}
        <Button
          asChild
          variant="ghost"
          className="h-14 px-8
    text-lg font-bold
    text-green-800
    bg-green-100
    border-2 border-green-700
    rounded-lg
    hover:bg-green-200
    hover:border-green-800
    transition-all duration-300"
        >
          <Link to="/login">Start Tracking Now</Link>
        </Button>
      </section>
    </main>
  );
}
