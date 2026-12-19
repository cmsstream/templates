"use client";
// Tags as small tokens with suggestions (datalist). The form gets one comma list in a hidden field.
import { useId, useState } from "react";
import { X } from "lucide-react";

export function TokenInput({ name, label, hint, removeLabel, initial, options }: {
  name: string; label: string; hint: string; removeLabel: string; initial: string[]; options: string[];
}) {
  const id = useId();
  const [tokens, setTokens] = useState(initial);
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);

  function add(value: string) {
    const wanted = value.trim().toLowerCase();
    if (!wanted) return;
    const found = options.find((o) => o.toLowerCase() === wanted);
    if (!found) return setBad(true);
    setBad(false);
    setText("");
    setTokens((now) => (now.includes(found) ? now : [...now, found]));
  }

  return (
    <div className="eh-tokens">
      <input type="hidden" name={name} value={tokens.join(",")} />
      <ul aria-label={label}>
        {tokens.map((tag) => (
          <li key={tag}>
            {tag}
            <button type="button" aria-label={`${removeLabel}: ${tag}`} onClick={() => setTokens((now) => now.filter((x) => x !== tag))}>
              <X size={11} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <input id={id} type="text" list={`${id}-list`} value={text} aria-label={label} placeholder={hint} aria-invalid={bad}
        autoComplete="off" maxLength={60}
        onChange={(e) => { setText(e.target.value); setBad(false); }}
        onBlur={() => add(text)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(text);
          } else if (e.key === "Backspace" && !text && tokens.length) setTokens((now) => now.slice(0, -1));
        }} />
      <datalist id={`${id}-list`}>{options.map((o) => <option key={o} value={o} />)}</datalist>
    </div>
  );
}
