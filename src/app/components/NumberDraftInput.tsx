"use client";

import { useState } from "react";

// Omit the "value", "onChange", and "type" props from the standard input props, and define our own props for the component.
type Props = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type"
> & {
  value: number;
  onValueChange: (value: number) => void;
};

// Keeps the typed text apart from the number. A number input reports ""
// while the user has only typed "-", and a controlled 0 would overwrite it.
// use "...props" to pass through any other props to the underlying input element.
export default function NumberDraftInput({
  value,
  onValueChange,
  ...props
}: Props) {
  const [text, setText] = useState(String(value));
  return (
    <input
      {...props}
      type="number"
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = Number(e.target.value);
        onValueChange(e.target.value === "" || !Number.isFinite(n) ? 0 : n);
      }}
    />
  );
}
