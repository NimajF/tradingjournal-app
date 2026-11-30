import { LitStatement } from "./motion";

// Quote between the hero and the sections, the words light up on scroll.
export default function Statement() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <LitStatement
          className="lp-statement"
          text="Each entry keeps the setup you saw, the call you made and how it played out. Read a month of them back and your habits start to show, the good ones and the expensive ones."
        />
      </div>
    </section>
  );
}
