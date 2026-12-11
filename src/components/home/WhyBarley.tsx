import { Droplets, Leaf, Sprout, Sun } from "lucide-react";
import { Reveal } from "../ui/Reveal";

const points = [
  { icon: Sprout, title: "Young barley grass", body: "Harvested young, when the leaves are at their greenest." },
  { icon: Leaf, title: "Grown in New Zealand", body: "Santé sources its barley from New Zealand farms." },
  { icon: Droplets, title: "Easy to mix", body: "Stir into water, milk or juice. Ready in seconds." },
  { icon: Sun, title: "A daily habit", body: "A simple green drink to start your family's morning." },
];

export function WhyBarley() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <Reveal className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf-700">Why Santé Barley</span>
        <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-tight">
          A little green in every glass.
        </h2>
      </Reveal>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {points.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08}>
            <div className="group h-full rounded-[28px] bg-cream-100 p-6 transition-all duration-500 hover:-translate-y-1.5 hover:bg-leaf-100">
              <span className="grid size-12 place-items-center rounded-2xl bg-leaf-500 text-forest-950 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                <p.icon className="size-6" />
              </span>
              <h3 className="mt-6 font-display text-xl">{p.title}</h3>
              <p className="mt-2 leading-relaxed opacity-75">{p.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
