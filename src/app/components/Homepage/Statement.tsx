import { LitStatement } from "./motion";

export default function Statement() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <LitStatement
          className="lp-statement max-w-4xl"
          text="Three weeks from now you won't remember why you took today's trade. Write it down while it's fresh, and after a month you'll see which mistakes you keep repeating."
        />
      </div>
    </section>
  );
}
