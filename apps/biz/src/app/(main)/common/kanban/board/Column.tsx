import React from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Deal, DrawerTab, Status, KanbanItem } from "./Types";
import { TaskCard } from "./TaskCard";
import { EllipsisVertical, Plus, PlusIcon } from "lucide-react";

const projectStatusDotMap: Record<string, string> = {
  "Not Started": "bg-gray-400",
  "In Progress": "bg-yellow-500",
  "On Hold": "bg-blue-500",
  Ended: "bg-green-600",
};
interface ColumnProps {
  id: Status;
  title: string;
  deals: Deal[];
  projects: KanbanItem[];
  onDealClick: (deal: Deal, tab?: DrawerTab) => void;
  onAddDeal: (status: Status) => void;
  updatingDealId?: string | null;
  totalValue?: number;
  forecastValue?: number;
  mode?: "project" | "deal";
}

export const Column: React.FC<ColumnProps> = ({
  id,
  title,
  deals,
  projects,
  onDealClick,
  onAddDeal,
  updatingDealId = null,
  totalValue = 0,
  forecastValue,
  mode = "deal",
}) => {
  const displayForecast = forecastValue ?? totalValue;
  const { setNodeRef, isOver } = useDroppable({
    id,
  });
  const itemCount = mode === "deal" ? deals.length : projects.length;

  return (
    <div className="flex flex-col h-full bg-[#F2F3F9] rounded-xl p-4 min-w-[270px]">
      <div className="flex flex-col gap-1 mb-5">
        <div className="flex items-center justify-between ">
          <div className="flex items-center gap-2">
            <div className="flex items-center  gap-2">
              {mode === "project" && (
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    projectStatusDotMap[title] ?? "bg-slate-300"
                  }`}
                />
              )}
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                {title}
              </h2>
            </div>
            <p className="bg-slate-200 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full">
              {itemCount}
            </p>
          </div>
          {mode === "project" && (
            <div className="flex gap-1">
              <button>
                <PlusIcon size={18} className="text-gray-600" />
              </button>
              <button>
                <EllipsisVertical size={18} className="text-gray-600" />
              </button>
            </div>
          )}
        </div>
        {mode === "deal" && (
          <div className="flex justify-between items-center px-2">
            <span className="font-semibold text-[12px] text-[#525866]">
              $ {totalValue}
            </span>
            <span className="font-medium text-[12px] text-[#525866]">
              FORECAST:
              <span className="font-semibold text-[12px] text-[#525866]">
                {" "}
                $ {displayForecast}
              </span>
            </span>
          </div>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`
          flex-1 overflow-y-auto scrollbar-thin pr-1
          ${isOver ? "bg-primary-50 rounded-lg" : ""}
          transition-colors duration-200
        `}
      >
        {mode === "deal" ? (
          <SortableContext
            items={deals.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            {deals.map((deal) => (
              <TaskCard
                key={deal.id}
                deal={deal}
                mode="deal"
                onTaskClick={onDealClick}
                isUpdating={updatingDealId === String(deal.id)}
              />
            ))}
          </SortableContext>
        ) : (
          projects.map((project) => (
            <TaskCard
              key={project.id}
              project={project}
              mode="project"
              onTaskClick={() => {}}
            />
          ))
        )}

        {itemCount === 0 && (
          <div className="flex items-center justify-center h-32 text-slate-400 text-sm">
            {mode === "deal" ? "No Deals" : "No Projects"}
          </div>
        )}
      </div>

      <button
        onClick={() => onAddDeal(id)}
        className="mt-4 w-full flex items-center justify-center gap-2 py-2 px-4 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-all hover:text-slate-800 border-2 border-dashed border-slate-300 hover:border-slate-400"
      >
        <Plus className="w-4 h-4" />
        Add
      </button>
    </div>
  );
};
