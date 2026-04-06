import { createClient } from '@/lib/supabase/server'
import type { ProjectFull } from '@/types/database'

export default async function ExplorePage() {
  const supabase = await createClient()

  const { data: projects } = await supabase
    .from('v_projects_full')
    .select('*')
    .eq('status', 'published')
    .eq('visibility', 'public')
    .order('project_date', { ascending: false })

  const { data: pathways } = await supabase
    .from('pathways')
    .select('id, slug, title')
    .eq('status', 'published')
    .eq('visibility', 'public')
    .order('display_order')

  return (
    <main className="surface-public min-h-screen">
      {/* Signal bar */}
      <div className="h-1 w-full bg-signal" />

      {/* Header */}
      <header className="px-8 py-6 flex items-baseline justify-between border-b border-[#E0E0D8]">
        <h1 className="font-display text-2xl tracking-tight text-void">
          PATHWAYS
        </h1>
        <nav className="flex gap-6">
          {pathways?.map(p => (
            <a
              key={p.id}
              href={`/${p.slug}`}
              className="font-mono text-xs uppercase tracking-widest text-smoke hover:text-void transition-colors"
            >
              {p.title}
            </a>
          ))}
        </nav>
      </header>

      {/* Archive grid */}
      <section className="px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map(project => (
            <ProjectCard key={project.id} project={project as ProjectFull} />
          ))}
        </div>

        {(!projects || projects.length === 0) && (
          <div className="text-center py-32">
            <p className="font-mono text-sm text-smoke">No published work yet.</p>
          </div>
        )}
      </section>
    </main>
  )
}

function ProjectCard({ project }: { project: ProjectFull }) {
  const href = project.pathway_slug
    ? `/${project.pathway_slug}/${project.slug}`
    : `/projects/${project.slug}`

  return (
    <a
      href={href}
      className="group block rounded-lg overflow-hidden border border-[#E0E0D8] hover:border-[#A0A09A] transition-colors"
      style={project.dominant_color
        ? { '--card-accent': project.dominant_color } as React.CSSProperties
        : undefined}
    >
      {/* Cover */}
      <div className="aspect-video bg-[#E0E0D8] overflow-hidden">
        {project.cover_url ? (
          <img
            src={project.cover_url}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div
            className="w-full h-full flex items-end p-4"
            style={{ backgroundColor: project.dominant_color ?? '#E0E0D8' }}
          >
            <span className="font-display text-lg text-void/60">{project.title}</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h2 className="font-display text-base font-medium text-void leading-tight">
            {project.title}
          </h2>
          {project.pathway_title && (
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-smoke border border-[#E0E0D8] px-2 py-0.5 rounded-sm">
              {project.pathway_title}
            </span>
          )}
        </div>

        <time className="font-mono text-[11px] text-smoke">
          {new Date(project.project_date).toLocaleDateString('en-GB', {
            year: 'numeric', month: 'long'
          })}
        </time>

        {project.description && (
          <p className="mt-2 font-body text-sm text-smoke line-clamp-2">
            {project.description}
          </p>
        )}

        <div className="mt-3 flex items-center gap-3">
          <span className="font-mono text-[10px] text-smoke/60">
            {project.asset_count} asset{project.asset_count !== 1 ? 's' : ''}
          </span>
          {project.tags?.slice(0, 3).map(tag => (
            <span key={tag} className="font-mono text-[10px] text-smoke/60">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </a>
  )
}
