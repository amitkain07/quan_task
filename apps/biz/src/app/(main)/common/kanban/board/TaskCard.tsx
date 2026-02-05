import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Deal, DrawerTab, Status, KanbanItem } from "./Types";
import {
  Button,
  Skeleton,
  Progress,
  RowActionMenu,
} from "@spmfrontend/ui-components";
import { cn } from "@spmfrontend/ui-components";

import {
  MoreVertical,
  Flag,
  Plus,
  PencilLine,
  Copy,
  Check,
  Trash2,
} from "lucide-react";
import Image from "next/image";

interface TaskCardProps {
  deal?: Deal;
  project?: KanbanItem;
  onTaskClick: (deal: Deal, tab?: DrawerTab) => void;
  isUpdating?: boolean;
  mode: "deal" | "project";
}

export const STATUS_PROGRESS_COLOR: Record<Status, string> = {
  "New Lead": "bg-gray-400",
  Prospecting: "bg-yellow-500",
  Qualified: "bg-indigo-500",
  "Proposal Sent": "bg-purple-500",
  Negotiating: "bg-blue-500",
  Won: "bg-green-500",
  Lost: "bg-red-500",
};

const priorityConfig = {
  High: { icon: Flag, color: "text-[#710E21]", bg: "bg-[#F8C9D2]" },
  Medium: { icon: Flag, color: "text-[#6E330C]", bg: "bg-[#FFDAC2]" },
  Low: { icon: Flag, color: "text-[#162664]", bg: "bg-[#C2D6FF]" },
};
const getAvatarColor = (name: string) => {
  const colors = [
    "bg-red-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-purple-500",
    "bg-yellow-500",
    "bg-pink-500",
    "bg-sky-500",
    "bg-teal-500",
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
};

export const timeAgo = (date: Date | string | null | undefined) => {
  if (!date) return "just now";

  const parsedDate = date instanceof Date ? date : new Date(date);

  if (isNaN(parsedDate.getTime())) return "just now";

  const now = Date.now();
  const diffMs = now - parsedDate.getTime();

  if (diffMs <= 0) return "just now";

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours > 1 ? "s" : ""} ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

export const TaskCard: React.FC<TaskCardProps> = ({
  deal,
  onTaskClick,
  isUpdating = false,
  mode,
  project,
}) => {
  const data = mode === "deal" ? deal : project;
  if (!data) return null;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: data.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const projectStatus = (project?.status ?? "New Lead") as Status;

  const progressColor = STATUS_PROGRESS_COLOR[projectStatus];

  // const TypeIcon = typeConfig[task.type].icon;
  const priority =
    mode === "deal"
      ? priorityConfig[deal!.priority as keyof typeof priorityConfig]
      : null;
  const PriorityIcon = priority?.icon;

  const badgeStyle =
    mode === "project"
      ? getOwnerBadgeStyle(projectStatus)
      : {
          bg: "bg-gray-200",
          text: "text-gray-700",
        };
  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        onClick={() => mode === "deal" && deal && onTaskClick(deal, "contact")}
        className={`
        relative bg-white rounded-2xl border border-slate-200 p-5 mb-3 cursor-pointer
        transition-all duration-200 hover:shadow-lg hover:border-primary-400
        ${isDragging ? "opacity-50 shadow-2xl scale-105" : "opacity-100"}
        ${isUpdating ? "pointer-events-none" : ""}
        group
      `}
      >
        {isUpdating && (
          <div className="absolute inset-0 z-10 rounded-2xl overflow-hidden">
            <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px]" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Skeleton className="h-8 w-8 rounded-full animate-pulse" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
          </div>
        )}
        {mode === "deal" ? (
          <>
            {/* Header */}
            <div className="flex items-start  justify-between mb-3">
              <div>
                <div
                  className={`flex items-center gap-1 ${priority?.bg} px-2 py-1 rounded-lg`}
                >
                  {PriorityIcon && (
                    <PriorityIcon className={`w-3 h-3 ${priority?.color}`} />
                  )}
                  <span
                    className={`text-[12px] font-semibold ${priority?.color}`}
                  >
                    {deal!.priority}
                  </span>
                </div>
              </div>
            </div>
            <h3 className="text-[16px] font-medium text-slate-800 mb-2">
              {deal?.dealName}
            </h3>

            <div className="flex items-center gap-2 mb-3 text-[#525866]">
              <span className="text-[12px] font-medium">${deal?.value}</span>

              <span className="text-[12px] text-[#868C98]">•</span>

              <span className="text-[12px]">{timeAgo(deal?.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between pt-5 border-t border-slate-100">
              <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center justify-between w-full">
                  <span className="text-[12px] text-[#525866]">Client</span>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-slate-400 flex items-center justify-center text-white text-[10px] font-semibold">{deal!.client?.charAt(0).toUpperCase()}</div>
                    <span className="text-[12px] font-medium text-[#0A0A0A]">
                      {deal?.client}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between w-full">
                  <span className="text-[12px] text-[#525866]">Owner</span>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-semibold ${getAvatarColor(
                        deal!.owner,
                      )}`}
                    >
                      {deal!.owner?.charAt(0).toUpperCase()}
                      
                    </div>
                    <span className="text-[12px] font-medium text-[#0A0A0A]">
                      {deal!.owner}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();

                      if (mode === "deal" && deal) {
                        onTaskClick(deal, "files");
                      }
                    }}
                    variant="secondary"
                    size="sm"
                    className="text-[14px] text-[#525866]"
                  >
                    <Plus size={16} />
                    Add Proposal
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="text-[14px] text-[#525866] w-10 "
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <MoreVertical className="w-4 h-4 text-slate-400" />
                  </Button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* header */}
            <div className=" flex items-start justify-between  ">
              <div className="flex flex-col gap-2 border-b pb-4 border-[#EAEEF1]">
                <h1 className="text-[#0E121B] text-lg font-medium truncate w-[90%]">
                  {project?.title}
                </h1>
                <div className="bg-[#F6F8FA] rounded-2xl w-[60%] flex items-center gap-2 p-1">
                  <Image
                    src="/assets/components/avatar.svg"
                    alt="profile"
                    width={20}
                    height={20}
                  />
                  <p className="text-xs text-[#0A0D14] font-medium truncate">
                    {project?.client}
                  </p>
                </div>
              </div>
              <button className="  ">
                <RowActionMenu
                  trigger={
                    <Button
                      variant="ghost"
                      className="h-8 w-8 rounded-full  flex items-center justify-center hover:bg-gray-200"
                    >
                      <MoreVertical size={16} className="text-[#525866]" />
                    </Button>
                  }
                  actions={[
                    {
                      label: "Edit",
                      icon: <PencilLine size={16} />,
                      onClick: () => {
                        console.log("Edit clicked");
                      },
                      visible: true,
                    },
                    {
                      label: "Duplicate",
                      icon: <Copy size={16} />,
                      onClick: () => {
                        console.log("Duplicate clicked");
                      },
                      visible: true,
                    },
                    {
                      label: "Mark As Ended",
                      icon: <Check size={16} />,
                      onClick: () => {
                        console.log("Mark As Ended clicked");
                      },
                      visible: true,
                    },
                    {
                      label: "Delete",
                      icon: <Trash2 size={16} />,
                      onClick: () => {
                        console.log("Delete clicked");
                      },
                      visible: true,
                      variant: "danger",
                      separatorBefore: true,
                    },
                  ]}
                />
              </button>
            </div>
            {/* body */}
            <div className="flex flex-col gap-2 border-b py-3 border-[#EAEEF1]">
              <div className="flex justify-between">
                <p className="text-[#525866] text-xs">Start</p>
                <p className="text-xs font-medium text-[#0A0D14]">
                  {new Intl.DateTimeFormat("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(project?.startDate)}
                </p>
              </div>
              <div className="flex justify-between">
                <p className="text-[#525866] text-xs">End</p>
                <p className="text-xs font-medium text-[#0A0D14]">
                  {new Intl.DateTimeFormat("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(project?.endDate)}
                </p>
              </div>
            </div>
            {/* footer */}
            <div className="flex flex-col gap-2  py-3 ">
              <div className="flex justify-between items-center">
                <p className="text-xs text-[#525866] font-normal">Owner</p>
                <div className="flex items-center gap-1">
                  <p
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium",
                      badgeStyle.bg,
                      badgeStyle.text,
                    )}
                  >
                    {project?.owner?.charAt(0).toUpperCase()}
                  </p>
                  <p className="text-xs font-medium text-[#0A0D14] truncate">
                    {project?.owner}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-[#525866] text-xs font-normal">Proposal</p>
                <div className="flex items-center gap-1 justify-center">
                  <Image
                    src="/assets/components/file-text-line.svg"
                    alt="file"
                    width={20}
                    height={20}
                  />
                  <p className="text-xs text-[#0A0D14] font-medium truncate">
                    {project?.proposal}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Progress
                  value={project?.progress ?? 0}
                  color={progressColor}
                />
                <p className="text-[#0A0D14] text-xs font-medium">
                  {project?.progress}%
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

function getOwnerBadgeStyle(status: Status) {
  switch (status) {
    case "New Lead":
      return {
        bg: "bg-gray-200",
        text: "text-gray-700",
      };

    case "Prospecting":
      return {
        bg: "bg-yellow-200",
        text: "text-yellow-700",
      };

    case "Qualified":
      return {
        bg: "bg-indigo-200",
        text: "text-indigo-700",
      };

    case "Proposal Sent":
      return {
        bg: "bg-purple-200",
        text: "text-purple-700",
      };

    case "Negotiating":
      return {
        bg: "bg-blue-200",
        text: "text-blue-700",
      };

    case "Won":
      return {
        bg: "bg-green-200",
        text: "text-green-700",
      };

    case "Lost":
      return {
        bg: "bg-red-200",
        text: "text-red-700",
      };

    default:
      return {
        bg: "bg-gray-200",
        text: "text-gray-700",
      };
  }
}
