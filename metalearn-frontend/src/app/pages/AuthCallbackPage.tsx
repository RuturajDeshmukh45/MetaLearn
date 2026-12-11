import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

// ==========================================
// FIXED: this page didn't exist before — there was nowhere for the
// Google/GitHub redirect to land. The backend now sends the browser here
// with ?accessToken=...&refreshToken=... after a successful OAuth
// sign-in; this page stores those tokens, loads the profile, and routes
// the person to the right place (or back to /login with a clear error).
// ==========================================
export function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { completeOAuthLogin } = useAuth();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const accessToken = params.get("accessToken");
    const refreshToken = params.get("refreshToken");

    if (!accessToken || !refreshToken) {
      toast.error("Sign-in did not complete. Please try again.");
      navigate("/login", { replace: true });
      return;
    }

    completeOAuthLogin(accessToken, refreshToken)
      .then((user) => {
        toast.success(`Welcome, ${user.firstName}!`);
        navigate(user.role === "instructor" ? "/instructor/dashboard" : "/", { replace: true });
      })
      .catch(() => {
        toast.error("Could not complete sign-in. Please try again.");
        navigate("/login", { replace: true });
      });
  }, [params, navigate, completeOAuthLogin]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50">
      <Loader2 className="animate-spin text-blue-600" size={40} />
      <p className="text-gray-500">Signing you in...</p>
    </div>
  );
}