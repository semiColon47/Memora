function Logo({ compact = false }) {
  return (
    <span className="text-2xl font-bold tracking-tight text-foreground">
      {compact ? "m" : "memora"}
      <span className="ml-0.5 text-primary">.</span>
    </span>
  );
}

export default Logo;