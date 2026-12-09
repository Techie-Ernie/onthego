import { HomeClient } from "@/components/home/HomeClient";
import { HomeHeader } from "@/components/home/HomeHeader";
import { SubjectSwitcher } from "@/components/SubjectSwitcher";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <HomeHeader />
      <SubjectSwitcher />
      <HomeClient />
    </div>
  );
}
