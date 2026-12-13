import Link from "next/link";
import { AuthShell } from "../components/auth-shell";

export default function SignupPage() {
  return (
    <>
      <AuthShell mode="signup" />
      <div className="signup-preview-link">
        <Link href="/profile/create">Preview the profile creation experience →</Link>
      </div>
    </>
  );
}
