import { Thumb } from "./thumb";

/** The header of a channel or performer page: picture, name (the only h1), a short text. */
export function EntityHead({ name, image, text, square }: { name: string; image: string; text: string; square?: boolean }) {
  return (
    <div className="mb-5 flex items-start gap-4 rounded-[var(--r)] border border-border bg-card p-3 sm:p-4">
      <Thumb
        src={image} seed={name} ratio={square ? "1 / 1" : "16 / 9"} fit={square ? "cover" : "contain"} width={240} height={square ? 240 : 135}
        className={`shrink-0 rounded-[var(--r)] ${square ? "w-24 sm:w-32" : "w-32 border border-border sm:w-48"}`}
      />
      <div className="min-w-0 flex-1">
        <h1 className="break-words text-xl font-extrabold leading-tight md:text-2xl" dir="auto">{name}</h1>
        {text && <p className="mt-1.5 line-clamp-3 max-w-3xl text-sm text-muted-foreground" title={text} dir="auto">{text}</p>}
      </div>
    </div>
  );
}
