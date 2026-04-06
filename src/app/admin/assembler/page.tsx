import { createClient } from '@/lib/supabase/server'
import type { InboxItem, ProjectFull } from '@/types/database'

export default async function AssemblerPage() {
  const supabase = await createClient()

  const [{ data: inbox }, { data: recent }] = await Promise.all([
    supabase
      .from('v_inbox_pending')
      .select('*')
      .limit(20),
    supabase
      .from('v_projects_full')
      .select('*')
      .in('status', ['inbox', 'assembling', 'review'])
      .order('updated_at', { ascending: false })
      .limit(10),
  ])

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-2xl tracking-tight text-paper mb-1">
          Assembler
        </h1>
        <p className="font-mono text-xs text-smoke uppercase tracking-widest">
          Capture · Organise · Build
        </p>
      </div>

      {/* Quick capture */}
      <div className="admin-card p-5 mb-8">
        <p className="font-mono text-xs text-smoke uppercase tracking-widest mb-3">
          Quick capture
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Paste a URL, Behance link, or ArtStation project..."
            className="flex-1 bg-[#0A0A0A] border border-[#2A2A2A] rounded-md
                       px-4 py-2.5 font-mono text-sm text-paper
                       placeholder:text-smoke/40
                       focus:outline-none focus:border-signal transition-colors"
          />
          <button className="px-4 py-2.5 bg-signal text-void font-mono text-xs
                             uppercase tracking-widest rounded-md hover:opacity-90
                             transition-opacity shrink-0">
            Capture
          </button>
        </div>
        <div className="flex gap-3 mt-3">
          <button className="px-3 py-1.5 border border-[#2A2A2A] rounded-md
                             font-mono text-[10px] uppercase tracking-widest text-smoke
                             hover:border-smoke hover:text-paper transition-colors">
            Upload file
          </button>
          <button className="px-3 py-1.5 border border-[#2A2A2A] rounded-md
                             font-mono text-[10px] uppercase tracking-widest text-smoke
                             hover:border-smoke hover:text-paper transition-colors">
            Import Behance
          </button>
          <button className="px-3 py-1.5 border border-[#2A2A2A] rounded-md
                             font-mono text-[10px] uppercase tracking-widest text-smoke
                             hover:border-smoke hover:text-paper transition-colors">
            Import ArtStation
          </button>
          <button className="px-3 py-1.5 border border-[#2A2A2A] rounded-md
                             font-mono text-[10px] uppercase tracking-widest text-smoke
                             hover:border-smoke hover:text-paper transition-colors">
            New project
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Inbox */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-smoke">
              Inbox
            </h2>
            {inbox && inbox.length > 0 && (
              <span className="font-mono text-[10px] text-signal">
                {inbox.length} pending
              </span>
            )}
          </div>

          <div className="space-y-2">
            {inbox?.map(item => (
              <InboxCard key={item.id} item={item as InboxItem} />
            ))}
            {(!inbox || inbox.length === 0) && (
              <div className="admin-card p-6 text-center">
                <p className="font-mono text-xs text-smoke">Inbox empty</p>
              </div>
            )}
          </div>
        </div>

        {/* In progress */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-smoke">
              In progress
            </h2>
          </div>

          <div className="space-y-2">
            {recent?.map(project => (
              <ProjectCard key={project.id} project={project as ProjectFull} />
            ))}
            {(!recent || recent.length === 0) && (
              <div className="admin-card p-6 text-center">
                <p className="font-mono text-xs text-smoke">No projects in progress</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function InboxCard({ item }: { item: InboxItem }) {
  const preview = item.preview_data as Record<string, string>
  return (
    <div className="admin-card p-4 flex gap-3">
      {preview?.og_image && (
        <img
          src={preview.og_image}
          alt=""
          className="w-12 h-12 object-cover rounded-sm shrink-0"
        />
      )}
      <div className="flex-1 min-w-0">
        <p className="font-body text-sm text-paper truncate">
          {preview?.og_title ?? item.file_name ?? item.raw_url ?? 'Untitled'}
        </p>
        <p className="font-mono text-[10px] text-smoke mt-0.5">
          {item.source_type} · {new Date(item.captured_at).toLocaleDateString('en-GB')}
        </p>
        {item.suggested_project_title && (
          <p className="font-mono text-[10px] text-signal mt-1">
            → {item.suggested_project_title}
          </p>
        )}
      </div>
      <button className="shrink-0 font-mono text-[10px] uppercase tracking-wider
                         text-signal border border-signal/30 rounded-sm px-2 py-1
                         hover:bg-signal/10 transition-colors">
        Assign
      </button>
    </div>
  )
}

function ProjectCard({ project }: { project: ProjectFull }) {
  const statusColor: Record<string, string> = {
    inbox:      'text-ember',
    assembling: 'text-signal',
    review:     'text-smoke',
  }

  return (
    <a
      href={`/admin/curator/${project.id}`}
      className="admin-card p-4 flex gap-3 hover:border-[#3A3A3A] transition-colors block"
    >
      {project.cover_url && (
        <img
          src={project.cover_url}
          alt=""
          className="w-12 h-12 object-cover rounded-sm shrink-0"
        />
      )}
      <div className="flex-1 min-w-0">
        <p className="font-body text-sm text-paper truncate">{project.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={`font-mono text-[10px] uppercase ${statusColor[project.status] ?? 'text-smoke'}`}>
            {project.status}
          </span>
          <span className="font-mono text-[10px] text-smoke/40">·</span>
          <span className="font-mono text-[10px] text-smoke">
            {project.asset_count} asset{project.asset_count !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </a>
  )
}
