import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { signOut, createProjectAction } from "@/lib/supabase/actions";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";

const STATUS_LABEL: Record<string, string> = {
  intake: "Intake",
  planning: "Planning",
  generating: "Generating",
  review: "Review",
  exported: "Exported",
};

const STATUS_COLOR: Record<string, string> = {
  intake: "bg-slate-100 text-slate-600",
  planning: "bg-blue-100 text-blue-700",
  generating: "bg-yellow-100 text-yellow-700",
  review: "bg-purple-100 text-purple-700",
  exported: "bg-green-100 text-green-700",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileRes, projectsRes] = await Promise.all([
    supabase.from("profiles").select("onboarding_complete").eq("id", user.id).single(),
    supabase.from("projects").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }),
  ]);

  const showOnboarding = !profileRes.data?.onboarding_complete;
  const projects = projectsRes.data ?? [];

  return (
    <>
      {showOnboarding && <OnboardingModal />}

      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="font-semibold text-lg text-slate-900">
            report-gen
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">{user.email}</span>
            <form action={signOut}>
              <Button variant="ghost" size="sm" type="submit">Sign out</Button>
            </form>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
          {/* Actions bar */}
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900">Your projects</h1>
            <form action={createProjectAction}>
              <Button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white">
                + New project
              </Button>
            </form>
          </div>

          {/* Project list */}
          {projects.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-200 bg-white p-12 text-center space-y-4">
              <p className="text-slate-500">No projects yet.</p>
              <form action={createProjectAction}>
                <Button type="submit" variant="outline">Create your first project</Button>
              </form>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/project/${project.id}/upload`}
                  className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-5 py-4 hover:border-blue-300 transition-colors"
                >
                  <div className="space-y-0.5">
                    <p className="font-medium text-slate-900">{project.name}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(project.updated_at).toLocaleDateString("en-GB", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLOR[project.status] ?? STATUS_COLOR.intake}`}>
                    {STATUS_LABEL[project.status] ?? project.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
