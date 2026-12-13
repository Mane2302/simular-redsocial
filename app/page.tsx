import { AppShell } from "@/components/AppShell";
import { SimuladorProvider } from "@/lib/store";

export default function Page() {
  return (
    <SimuladorProvider>
      <AppShell />
    </SimuladorProvider>
  );
}
