"use client";

import { KanbanBoard } from "../../common/kanban/board/KanbanBoard";
import {
  Project,
  ProjectStatus,
  Status,
} from "../../common/kanban/board/Types";

export type KanbanItem<T = Project> = {
  id: string | number;
  title: string;
  status: Status;
  owner?: string;
  client?: string;
  startDate?: Date;
  endDate?: Date;
  progress?: number;
  proposal?: string;
  raw: T;
};

const projectStatusToStatus: Record<ProjectStatus, Status> = {
  NotStarted: "New Lead",
  InProgress: "Prospecting",
  OnHold: "Negotiating",
  Ended: "Won",
};

const projectColumns: { id: Status; title: string }[] = [
  { id: "New Lead", title: "Not Started" },
  { id: "Prospecting", title: "In Progress" },
  { id: "Negotiating", title: "On Hold" },
  { id: "Won", title: "Ended" },
];

interface KanbanViewProps {
  projects: Project[];
}

export default function KanbanView({ projects }: KanbanViewProps) {
  const items: KanbanItem<Project>[] = projects.map((project) => ({
    id: project.id,
    title: project.title,
    status: projectStatusToStatus[project.status],
    owner: project.owner.name,
    client: project.client.name,
    startDate: new Date(project.startDate),
    endDate: new Date(project.endDate),
    progress: project.progress,
    proposal: project.proposal,

    raw: project,
  }));

  return (
    <div className="w-full overflow-x-auto">
      <KanbanBoard
        mode="project"
        items={items}
        columns={projectColumns}
        style={{
          showHeader: false,
          showStats: false,
        }}
      />
    </div>
  );
}
