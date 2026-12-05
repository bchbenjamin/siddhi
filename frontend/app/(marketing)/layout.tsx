import type { ReactNode } from "react";
import { LandingLayout } from "../../src/marketing/LandingLayout";

export default function MarketingLayout({children}: {children: ReactNode}) {
  return <LandingLayout>{children}</LandingLayout>;
}
