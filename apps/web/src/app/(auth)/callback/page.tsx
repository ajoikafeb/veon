"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Suspense } from "react";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");
    const role = searchParams.get("role");
    const error = searchParams.get("error");

    if (error) {
      router.replace("/login");
      return;
    }

    if (token) {
      localStorage.setItem("token", token);
      const roleRoute = role?.toLowerCase() || "customer";
      router.replace(`/${roleRoute}`);
      return;
    }

    const code = searchParams.get("code");
    if (code) {
      login(code)
        .then(() => {
          const stored = localStorage.getItem("user");
          if (stored) {
            const user = JSON.parse(stored);
            router.replace(`/${user.role.toLowerCase()}`);
          } else {
            router.replace("/customer");
          }
        })
        .catch(() => {
          router.replace("/login");
        });
    } else {
      router.replace("/login");
    }
  }, [searchParams, login, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-950">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-dark-300">
          Signing you in...
        </p>
      </div>
    </div>
  );
}

export default function CallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-950">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
