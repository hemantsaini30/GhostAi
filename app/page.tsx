import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";

import { SIGN_IN_URL } from "@/lib/auth-routes";

async function HomeRedirect(): Promise<never> {
  const { isAuthenticated } = await auth();
  redirect(isAuthenticated ? "/editor" : SIGN_IN_URL);
}

export default function Home() {
  // auth() reads the request, so it needs a boundary under Cache Components.
  return (
    <Suspense>
      <HomeRedirect />
    </Suspense>
  );
}
