import { Hero } from "@/components/home/hero";
import { Portfolio } from "@/components/home/portfolio";
import { Services } from "@/components/home/services";

export default function Home() {
  return (
    <main>
      <Hero />
      <Services />
      <Portfolio />
    </main>
  );
}
