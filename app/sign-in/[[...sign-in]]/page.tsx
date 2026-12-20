import { Suspense } from "react"
import { SignIn } from "@clerk/nextjs"

import { AuthLayout } from "@/components/auth/auth-layout"

export default function SignInPage() {
  return (
    <AuthLayout>
      {/* SignIn reads the URL, so it needs a boundary under Cache Components. */}
      <Suspense>
        <SignIn />
      </Suspense>
    </AuthLayout>
  )
}
