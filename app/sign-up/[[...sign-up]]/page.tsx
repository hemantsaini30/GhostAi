import { Suspense } from "react"
import { SignUp } from "@clerk/nextjs"

import { AuthLayout } from "@/components/auth/auth-layout"

export default function SignUpPage() {
  return (
    <AuthLayout>
      {/* SignUp reads the URL, so it needs a boundary under Cache Components. */}
      <Suspense>
        <SignUp />
      </Suspense>
    </AuthLayout>
  )
}
