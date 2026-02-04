import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Deal, DrawerTab } from '../../../proposal/deals/Types';
import { Button, Skeleton } from '@spmfrontend/ui-components';
import {
    MoreVertical,
    Flag,
    Plus,
} from 'lucide-react';

interface TaskCardProps {
    deal: Deal;
    onTaskClick: (deal: Deal, tab?: DrawerTab) => void;
    isUpdating?: boolean;
}

const priorityConfig = {
    High: { icon: Flag, color: 'text-[#710E21]', bg: 'bg-[#F8C9D2]' },
    Medium: { icon: Flag, color: 'text-[#6E330C]', bg: 'bg-[#FFDAC2]' },
    Low: { icon: Flag, color: 'text-[#162664]', bg: 'bg-[#C2D6FF]' },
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

const timeAgo = (date: Date) => {
    const now = Date.now();
    const diffMs = now - date.getTime();

    if (diffMs < 0) return "just now";

    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;

    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
};

export const TaskCard: React.FC<TaskCardProps> = ({ deal, onTaskClick, isUpdating = false }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: deal.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    // const TypeIcon = typeConfig[task.type].icon;
    const PriorityIcon = priorityConfig[deal.priority].icon;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onTaskClick(deal, 'contact')}
            className={`
        relative bg-white rounded-2xl border border-slate-200 p-5 mb-3 cursor-pointer
        transition-all duration-200 hover:shadow-lg hover:border-primary-400
        ${isDragging ? 'opacity-50 shadow-2xl scale-105' : 'opacity-100'}
        ${isUpdating ? 'pointer-events-none' : ''}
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
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div>
                    <div className={`flex items-center gap-1 ${priorityConfig[deal.priority].bg} px-2 py-1 rounded-lg`}>
                        <PriorityIcon className={`w-3 h-3 ${priorityConfig[deal.priority].color}`} />
                        <span className={`text-[12px] font-semibold ${priorityConfig[deal.priority].color}`}>
                            {deal.priority}
                        </span>
                    </div>
                </div>

            </div>

            <h3 className="text-[16px]  font-medium text-slate-800 mb-2 line-clamp-2 leading-snug">
                {deal.dealName}
            </h3>

            <div className="flex items-center gap-2 mb-3 text-[#525866]">
                <span className="text-[12px] font-medium">
                    ${deal.value}
                </span>

                <span className="text-[12px] text-[#868C98]">•</span>

                <span className="text-[12px]">
                    {timeAgo(deal.createdAt)}
                </span>
            </div>

            <div className="flex items-center justify-between pt-5 border-t border-slate-100">
                <div className="flex flex-col gap-2 w-full">
                    <div className="flex items-center justify-between w-full">
                        <span className="text-[12px] text-[#525866]">Client</span>
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-slate-400"></div>
                            <span className="text-[12px] font-medium text-[#0A0A0A]">
                                {deal.client}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between w-full">
                        <span className="text-[12px] text-[#525866]">Owner</span>
                        <div className="flex items-center gap-2">
                            <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-semibold ${getAvatarColor(
                                    deal.owner
                                )}`}
                            >
                                {deal.owner?.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-[12px] font-medium text-[#0A0A0A]">
                                {deal.owner}
                            </span>
                        </div>
                    </div>
                    <div className='flex items-center justify-between pt-4'>
                        <Button
                            onClick={(e) => {
                                e.stopPropagation();
                                onTaskClick(deal, 'files');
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
        </div>
    );
};