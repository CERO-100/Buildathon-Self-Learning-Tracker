// app/editor/[id]/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import EditorPage from "@/components/editor/EditorPage";

interface EditorProps {
  params: {
    id: string;
  };
}

export default async function Editor({ params }: EditorProps) {
  const token = cookies().get("access")?.value; // JWT or session token

  // 🧠 1. Auth check — redirect if not logged in
  if (!token) {
    redirect("/login");
  }

  // 🧠 2. Fetch page data from Django backend
  let pageData = null;
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/pages/${params.id}/`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store", // prevent stale data
      }
    );

    if (!res.ok) {
      console.error("Failed to fetch page:", res.statusText);
      redirect("/dashboard"); // fallback if invalid
    }

    pageData = await res.json();
  } catch (error) {
    console.error("Error loading page:", error);
    redirect("/dashboard");
  }

  // 🧠 3. Render client-side editor
  return <EditorPage page={pageData} />;
}
