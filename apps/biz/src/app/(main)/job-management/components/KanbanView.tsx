"use client";
import type { Deal, Status, Priority } from "../../proposal/deals/Types";
import { ProjectStatus } from "../dummy";
import { KanbanBoard } from "../../common/kanban/board/KanbanBoard";

const projectStatusToKanbanStatus: Record<ProjectStatus, Status> = {
  NotStarted: "New Lead",
  InProgress: "Prospecting",
  OnHold: "Negotiating",
  Ended: "Won",
};

export function projectToDeal(project: {
  id: string;
  title: string;
  status: ProjectStatus;
  owner?: { name?: string };
  client?: { name?: string };
  progress?: number;
  proposal?: string;
  startDate?: string;
}): Deal {
  const now = new Date();

  return {
    id: project.id,
    dealName: project.title ?? "Untitled Project",
    company: project.client?.name ?? "—",
    client: project.client?.name ?? "—",
    status: projectStatusToKanbanStatus[project.status] ?? "New Lead",
    value: project.progress ?? 0,
    owner: project.owner?.name ?? "Unassigned",
    proposal: project.proposal ? [project.proposal] : [],
    priority: "Medium" as Priority,
    contactName: project.owner?.name ?? "—",
    email: "—",
    phone: "—",
    projectedCloseDate: now,
    createdAt: now,
    updatedAt: now,
    uploadedAt: now.toISOString(),
    uploadedBy: project.owner?.name ?? "System",
    otherDocs: null,
  };
}

export default function KanbanView({ projects }: { projects: any[] }) {
  const deals: Deal[] = projects.map(projectToDeal);

  return (
    <div className="w-full min-w-0 flex-1 min-h-0 overflow-x-auto">
      <KanbanBoard
        deals={deals}
        onDealClick={() => {}}
        onDealMove={() => {}}
        style={{
          showHeader: false,
          showStats: false,
        }}
      />
    </div>
  );
}
