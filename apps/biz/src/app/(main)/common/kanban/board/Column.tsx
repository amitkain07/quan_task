import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Deal, DrawerTab, Status } from '../../../proposal/deals/Types';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';

interface ColumnProps {
    id: Status;
    title: string;
    deals: Deal[];
    onDealClick: (deal: Deal, tab?: DrawerTab) => void;
    onAddDeal: (status: Status) => void;
    updatingDealId?: string | null;
    totalValue?: number;
}

export const Column: React.FC<ColumnProps> = ({
    id,
    title,
    deals,
    onDealClick,
    onAddDeal,
    updatingDealId = null,
    totalValue,
}) => {
    const { setNodeRef, isOver } = useDroppable({
        id,
    });

    return (
        <div className="flex flex-col h-full bg-[#F2F3F9] rounded-xl p-4 min-w-[270px]">
            <div className='flex flex-col gap-1 mb-5'>
                <div className="flex items-center justify-between ">
                    <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                            {title}
                        </h2>
                        <span className="bg-slate-200 text-slate-600 text-xs font-semibold px-2 py-0.5 rounded-full">
                            {deals.length}
                        </span>
                    </div>
                </div>
                <div className="flex justify-between items-center px-2">
                    <span className='font-semibold text-[12px] text-[#525866]'>$ {totalValue}</span>
                    <span className='font-medium text-[12px] text-[#525866]'>FORCAST:
                        <span className='font-semibold text-[12px] text-[#525866]'> $ {totalValue}</span>
                    </span>
                </div>
            </div>

            <div
                ref={setNodeRef}
                className={`
          flex-1 overflow-y-auto scrollbar-thin pr-1
          ${isOver ? 'bg-primary-50 rounded-lg' : ''}
          transition-colors duration-200
        `}
            >
                <SortableContext
                    items={deals.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {deals.map((deal) => (
                        <TaskCard
                            key={deal.id}
                            deal={deal}
                            onTaskClick={onDealClick}
                            isUpdating={updatingDealId === String(deal.id)}
                        />
                    ))}
                </SortableContext>

                {deals.length === 0 && (
                    <div className="flex items-center justify-center h-32 text-slate-400 text-sm">
                        No Deals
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