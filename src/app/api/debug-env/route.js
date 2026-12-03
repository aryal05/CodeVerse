import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Debug endpoint to check environment variables in Vercel
 * DELETE THIS FILE after debugging!
 * 
 * Visit: https://codeversebuild.com/api/debug-env
 */
export async function GET() {
  const envCheck = {
    NEXT_PUBLIC_SUPABASE_URL: {
      exists: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      value: process.env.NEXT_PUBLIC_SUPABASE_URL
        ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.substring(0, 30)}...`
        : "MISSING",
      length: process.env.NEXT_PUBLIC_SUPABASE_URL?.length || 0,
    },
    NEXT_PUBLIC_SUPABASE_ANON_KEY: {
      exists: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      value: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ? `${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 30)}...`
        : "MISSING",
      length: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.length || 0,
    },
    SUPABASE_SERVICE_ROLE_KEY: {
      exists: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      value: process.env.SUPABASE_SERVICE_ROLE_KEY
        ? `${process.env.SUPABASE_SERVICE_ROLE_KEY.substring(0, 30)}...`
        : "MISSING",
      length: process.env.SUPABASE_SERVICE_ROLE_KEY?.length || 0,
    },
    JWT_SECRET: {
      exists: !!process.env.JWT_SECRET,
      value: process.env.JWT_SECRET
        ? `${process.env.JWT_SECRET.substring(0, 15)}...`
        : "MISSING",
      length: process.env.JWT_SECRET?.length || 0,
    },
    NEXT_PUBLIC_SITE_URL: {
      exists: !!process.env.NEXT_PUBLIC_SITE_URL,
      value: process.env.NEXT_PUBLIC_SITE_URL || "MISSING",
    },
    NODE_ENV: process.env.NODE_ENV,
    VERCEL: !!process.env.VERCEL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    VERCEL_URL: process.env.VERCEL_URL,
  };

  // Check for common issues
  const issues = [];

  if (!envCheck.NEXT_PUBLIC_SUPABASE_URL.exists) {
    issues.push("❌ NEXT_PUBLIC_SUPABASE_URL is missing");
  }
  if (!envCheck.NEXT_PUBLIC_SUPABASE_ANON_KEY.exists) {
    issues.push("❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is missing");
  }
  if (!envCheck.SUPABASE_SERVICE_ROLE_KEY.exists) {
    issues.push("❌ SUPABASE_SERVICE_ROLE_KEY is missing");
  }
  if (!envCheck.JWT_SECRET.exists) {
    issues.push("❌ JWT_SECRET is missing");
  }

  // Check for incorrect values (common mistakes)
  if (
    envCheck.NEXT_PUBLIC_SUPABASE_URL.value.includes("NEXT_PUBLIC_SUPABASE_URL=")
  ) {
    issues.push(
      "⚠️ NEXT_PUBLIC_SUPABASE_URL contains 'NEXT_PUBLIC_SUPABASE_URL=' prefix (remove it)"
    );
  }

  const allVarsPresent = issues.length === 0;

  return NextResponse.json({
    status: allVarsPresent ? "ok" : "error",
    message: allVarsPresent
      ? "All environment variables are present"
      : "Some environment variables are missing or incorrect",
    environment: envCheck,
    issues,
    help: "If variables are missing, add them in Vercel Dashboard → Settings → Environment Variables, then redeploy.",
    timestamp: new Date().toISOString(),
  });
}
