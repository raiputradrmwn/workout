import { PageHeader } from "@/components/page-header";
import { WGER_CREDITED } from "@/lib/exercise-media";

export const metadata = { title: "Credits" };

const link = "text-foreground underline underline-offset-4";

export default function CreditsPage() {
  return (
    <div className="max-w-2xl space-y-8 leading-relaxed text-muted-foreground">
      <PageHeader title="Credits" />
      <section>
        <h2 className="text-lg font-semibold text-foreground">Demo videos</h2>
        <p className="mt-2">
          Videos play inside the app through YouTube&apos;s embedded player and belong to their creators. Nothing is copied or stored here.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-foreground">Muscle figures</h2>
        <p className="mt-2">Shapes from react-native-body-highlighter by Hicham El Abbassi, MIT License.</p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-foreground">Exercise photos</h2>
        <p className="mt-2">
          Some photos come from the community at{" "}
          <a href="https://wger.de" target="_blank" rel="noopener noreferrer" className={link}>
            wger Workout Manager
          </a>
          , unchanged, under{" "}
          <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.en" target="_blank" rel="noopener noreferrer" className={link}>
            CC BY-SA 3.0
          </a>
          . Used for:
        </p>
        <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {WGER_CREDITED.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
