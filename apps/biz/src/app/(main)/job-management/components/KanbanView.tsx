"use client";

import { KanbanBoard } from "../../common/kanban/board/KanbanBoard";
import {
  Project,
  ProjectStatus,
  Status,
} from "../../common/kanban/board/Types";
import { useToast } from "@spmfrontend/ui-components";
import { useState } from "react";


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
  const toast = useToast();

  
  const [items, setItems] = useState<KanbanItem<Project>[]>(() =>
    projects.map((project) => ({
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
    })),
  );

  
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);
  const [updatingProjectId, setUpdatingProjectId] = useState<string | null>(null);

  
  const handleProjectMove = async (
    projectId: string | number,
    newStatus: Status,
    _oldStatus: Status,
  ) => {
    setIsStatusUpdating(true);
    setUpdatingProjectId(String(projectId));

    try {
      setItems((prev) =>
        prev.map((item) =>
          item.id === projectId
            ? { ...item, status: newStatus }
            : item,
        ),
      );

      toast.push({
        message: "Project status updated.",
        type: "success",
      });
    } catch (err: any) {
      toast.push({
        message: err?.message || "Failed to update project status",
        type: "error",
      });
    } finally {
      setIsStatusUpdating(false);
      setUpdatingProjectId(null);
    }
  };

  return (
    <div className="w-full overflow-x-auto">
      <KanbanBoard
        mode="project"
        items={items}
        columns={projectColumns}
        onDealMove={handleProjectMove}  
        isStatusUpdating={isStatusUpdating}   
        updatingDealId={updatingProjectId}     
        style={{
          showHeader: false,
          showStats: false,
        }}
      />
    </div>
  );
}
