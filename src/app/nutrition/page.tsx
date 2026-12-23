import { NutritionPlanner } from "@/components/nutrition-planner";
import { PageHeader } from "@/components/page-header";
import { CARB_FOODS, DAILY_TARGET, FRUIT_FOODS, PROTEIN_FOODS } from "@/lib/nutrition";

export const metadata = { title: "Nutrition" };

const NOTES: [string, string[]][] = [
  [
    "Rules",
    [
      `Aim for about ${DAILY_TARGET.kcal.toLocaleString("en-US")} kcal, ${DAILY_TARGET.p} g protein and ${DAILY_TARGET.c} g carbs at 93 kg body weight. A deficit of about 800 kcal is roughly 0.75 kg a week.`,
      "Don't go under 1,900 kcal. That is about your BMR. Lower than that costs muscle, energy and sleep.",
      "Want a bigger deficit? Walk more instead of eating less.",
      "Boil, steam, grill or stir-fry with little oil. No deep-fried batter or thick coconut milk.",
      "Keep the egg yolks. At least 400 g of vegetables and 3 to 3.5 litres of water a day.",
      "No fish? Consider a multivitamin and vary the colours of your vegetables.",
    ],
  ],
  [
    "Chicken: fillet or bone-in",
    [
      "Breast or thigh fillet, no bone or skin: weigh it cooked and use the grams as shown.",
      "Bone-in drumstick: counted per piece. One piece is about 90 g cooked with bone, 50 g of meat and 13 g of protein. Or weigh it cooked with bone and skin and multiply by 0.55.",
      "Take the skin off. It adds about 45 kcal per piece.",
      "Per gram of protein, thigh has about 26% more calories than breast. If you swap a lot, use a little less oil or rice.",
    ],
  ],
  [
    "On night shift, 23:00 to 07:00",
    [
      "The 12:00 to 19:00 window doesn't fit, so move the times. Calories and protein stay the same.",
      "Before you leave, around 20:00: the Meal 1 portion with real rice. That fuels the shift.",
      "Mid-shift, around 02:30: protein and vegetables, little or no rice. Skip fried food and refined carbs.",
      "After the shift: water, or 1 to 2 boiled eggs if you're hungry, then sleep.",
    ],
  ],
];

export default function NutritionPage() {
  const foods = [...PROTEIN_FOODS, ...CARB_FOODS, ...FRUIT_FOODS];
  return (
    <div className="space-y-6">
      <PageHeader title="Nutrition">Two meals, high protein. Swap a food and the portion adjusts to keep the protein the same</PageHeader>
      <NutritionPlanner />

      <section className="card divide-y">
        {NOTES.map(([title, lines]) => (
          <details key={title} className="px-5">
            <summary className="flex min-h-14 items-center font-medium">{title}</summary>
            <ul className="list-disc space-y-2 pb-5 pl-5 text-[15px] leading-relaxed marker:text-muted-foreground">
              {lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </details>
        ))}
        <details className="px-5">
          <summary className="flex min-h-14 items-center font-medium">Foods per 100 g</summary>
          <div className="overflow-x-auto pb-5">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2 pr-3 font-normal">Food</th>
                  <th className="py-2 text-right font-normal">kcal</th>
                  <th className="py-2 pl-3 text-right font-normal">Protein</th>
                  <th className="py-2 pl-3 text-right font-normal">Carbs</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {foods.map((f) => (
                  <tr key={f.id}>
                    <td className="py-2 pr-3">
                      {f.name}
                      {f.serve && <span className="text-muted-foreground">, {f.serve.label} is about {f.serve.g} g</span>}
                    </td>
                    <td className="py-2 text-right">{f.per100.kcal}</td>
                    <td className="py-2 pl-3 text-right whitespace-nowrap">{f.per100.p} g</td>
                    <td className="py-2 pl-3 text-right whitespace-nowrap">{f.per100.c} g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </div>
  );
}
