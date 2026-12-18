import { About } from "@/components/home/about";
import { Hero } from "@/components/home/hero";
import { Portfolio } from "@/components/home/portfolio";
import { Services } from "@/components/home/services";
import { Process } from "@/components/home/process";

export default function Home() {
  return (
    <main>
      <Hero />
      <Services />
      <Portfolio />
      <About />
      <Process />
    </main>
  );
}
