import React, { useState, useMemo } from 'react';
import {
    DndContext,
    type DragEndEvent,
    DragOverlay,
    type DragStartEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { Deal, Status, Priority, DrawerTab } from '../../../Types';
import { Spinner, Skeleton } from '@spmfrontend/ui-components';
import {
    Search,
    Filter,
    LayoutGrid,
    List,
    Plus,
    Settings,
    Bell,
} from 'lucide-react';

const columns: { id: Status; title: string }[] = [
    { id: 'New Lead', title: 'New Lead' },
    { id: 'Prospecting', title: 'Prospecting' },
    { id: 'Qualified', title: 'Qualified' },
    { id: 'Proposal Sent', title: 'Proposal Sent' },
    { id: 'Negotiating', title: 'Negotiating' },
    { id: 'Won', title: 'Won' },
    { id: 'Lost', title: 'Lost' },
];

type ViewMode = 'board' | 'list';

export interface KanbanBoardProps {
    // Required props
    deals: Deal[];

    // Callbacks for CRUD operations
    onDealCreate?: (deal: Deal) => void | Promise<void>;
    onDealMove?: (dealId: string, newStatus: Status, oldStatus: Status) => void | Promise<void>;
    onAddDeal?: (status: Status) => void | Promise<void>;
    onDealClick: (deal: Deal, tab?: DrawerTab) => void;

    // Optional customization
    columns?: { id: Status; title: string }[];
    enableSearch?: boolean;
    enableFilters?: boolean;
    enableViewToggle?: boolean;
    enableCreateTask?: boolean;
    style?: {
        boardTitle?: string;
        boardSubtitle?: string;
        showHeader?: boolean;
        showStats?: boolean;
    };

    // Advanced customization
    renderTaskCard?: (deal: Deal, defaultCard: React.ReactNode) => React.ReactNode;
    renderHeader?: (defaultHeader: React.ReactNode) => React.ReactNode;

    // Loading state for status update
    isStatusUpdating?: boolean;
    updatingDealId?: string | null;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
    deals,
    onDealCreate,
    onDealMove,
    onAddDeal,
    onDealClick,
    columns: customColumns,
    enableSearch = true,
    enableFilters = true,
    enableViewToggle = true,
    enableCreateTask = true,
    style = {},
    isStatusUpdating = false,
    updatingDealId = null,
    // renderTaskCard, // TODO: Implement custom task card rendering
    renderHeader,
}) => {
    const {
        boardTitle = 'Kanban Board',
        boardSubtitle = 'Project Management Dashboard',
        showHeader = true,
        showStats = true,
    } = style;

    const boardColumns = customColumns || columns;

    const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
    const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);
    const [addDealStatus, setAddDealStatus] = useState<Status>('New Lead');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
    // const [filterType, setFilterType] = useState<IssueType | 'all'>('all');
    const [filterAssignee, setFilterAssignee] = useState<string>('all');
    const [viewMode, setViewMode] = useState<ViewMode>('board');

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    // Get unique assignees for filter
    const assignees = useMemo(() => {
        const unique = new Set(deals.map((d) => d.owner).filter(Boolean));
        return Array.from(unique) as string[];
    }, [deals]);

    // Filter tasks
    // const filteredTasks = useMemo(() => {
    //     return deals.filter((task) => {
    //         const matchesSearch =
    //             !enableSearch ||
    //             task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    //             task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    //             task.id.toLowerCase().includes(searchQuery.toLowerCase());

    //         const matchesPriority = !enableFilters || filterPriority === 'all' || task.priority === filterPriority;
    //         const matchesType = !enableFilters || filterType === 'all' || task.type === filterType;
    //         const matchesAssignee =
    //             !enableFilters ||
    //             filterAssignee === 'all' ||
    //             (filterAssignee === 'unassigned' && !task.assignee) ||
    //             task.assignee === filterAssignee;

    //         return matchesSearch && matchesPriority && matchesType && matchesAssignee;
    //     });
    // }, [deals, searchQuery, filterPriority, filterType, filterAssignee, enableSearch, enableFilters]);

    // Group tasks by status
    const tasksByStatus = useMemo(() => {
        const grouped: Record<Status, Deal[]> = {
            'New Lead': [],
            'Prospecting': [],
            'Qualified': [],
            'Proposal Sent': [],
            'Negotiating': [],
            'Won': [],
            'Lost': [],
        };

        deals.forEach((task) => {
            if (grouped[task.status]) {
                grouped[task.status].push(task);
            }
        });

        return grouped;
    }, [deals]);

    const handleDragStart = (event: DragStartEvent) => {
        const deal = deals.find((t) => t.id === event.active.id);
        setActiveDeal(deal || null);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveDeal(null);

        if (!over) return;

        const dealId = active.id as string;
        const deal = deals.find((t) => t.id === dealId);
        if (!deal) return;

        // Determine the new status
        // If dropped on a column, over.id will be the status
        // If dropped on a task, we need to find which column that task is in
        let newStatus: Status;

        // Check if over.id is a valid status (column)
        const validStatuses: Status[] = ['New Lead', 'Prospecting', 'Qualified', 'Proposal Sent', 'Negotiating', 'Won', 'Lost'];
        if (validStatuses.includes(over.id as Status)) {
            newStatus = over.id as Status;
        } else {
            // Dropped on a task - find the task's column
            const droppedOnTask = deals.find((t) => t.id === over.id);
            if (!droppedOnTask) return;
            newStatus = droppedOnTask.status;
        }

        // Don't do anything if dropped in same column
        if (deal.status === newStatus) return;

        const oldStatus = deal.status;

        // Call the callback if provided
        if (onDealMove) {
            try {
                await onDealMove(dealId, newStatus, oldStatus);
            } catch (error) {
                console.error('Error moving deal:', error);
                // Deal will remain in original position since parent controls the data
            }
        }
    };

    const handleAddDeal = (status: Status) => {
        if (onAddDeal) {
            onAddDeal(status);
            return;
        }

        setAddDealStatus(status);
        setIsAddDealModalOpen(true);
    };

    const handleDealAdded = async (newDeal: Deal) => {
        if (onDealCreate) {
            try {
                await onDealCreate(newDeal);
            } catch (error) {
                console.error('Error creating deal:', error);
            }
        }
    };

    // const activeFiltersCount = [
    //     filterPriority !== 'all',
    //     filterType !== 'all',
    //     filterAssignee !== 'all',
    // ].filter(Boolean).length;

    const headerContent = (
        <>
            {showHeader && (
                <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-sm">
                    <div className="max-w-[1800px] mx-auto px-6 py-4">
                        <div className="flex items-center justify-between">
                            {/* Left Section */}
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg">
                                        <LayoutGrid className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-bold text-slate-900">{boardTitle}</h1>
                                        <p className="text-sm text-slate-500">{boardSubtitle}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Section */}
                            <div className="flex items-center gap-3">
                                {/* View Mode Toggle */}
                                {enableViewToggle && (
                                    <div className="flex bg-slate-100 rounded-lg p-1">
                                        <button
                                            onClick={() => setViewMode('board')}
                                            className={`px-3 py-1.5 rounded-md flex items-center gap-2 transition-all ${viewMode === 'board'
                                                ? 'bg-white text-primary-600 shadow-sm'
                                                : 'text-slate-600 hover:text-slate-900'
                                                }`}
                                        >
                                            <LayoutGrid className="w-4 h-4" />
                                            <span className="text-sm font-medium">Board</span>
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            className={`px-3 py-1.5 rounded-md flex items-center gap-2 transition-all ${viewMode === 'list'
                                                ? 'bg-white text-primary-600 shadow-sm'
                                                : 'text-slate-600 hover:text-slate-900'
                                                }`}
                                        >
                                            <List className="w-4 h-4" />
                                            <span className="text-sm font-medium">List</span>
                                        </button>
                                    </div>
                                )}

                                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors relative">
                                    <Bell className="w-5 h-5 text-slate-600" />
                                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                                </button>

                                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                    <Settings className="w-5 h-5 text-slate-600" />
                                </button>

                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-semibold cursor-pointer hover:shadow-lg transition-shadow">
                                    CU
                                </div>
                            </div>
                        </div>

                        {/* Search and Filters */}
                        {(enableSearch || enableFilters) && (
                            <div className="mt-4 flex items-center gap-3">
                                {/* Search */}
                                {enableSearch && (
                                    <div className="flex-1 max-w-md relative">
                                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search tasks..."
                                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
                                        />
                                    </div>
                                )}

                                {/* Filters */}
                                {/* {enableFilters && (
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1 text-slate-600">
                                            <Filter className="w-4 h-4" />
                                            <span className="text-sm font-medium">Filters:</span>
                                            {activeFiltersCount > 0 && (
                                                <span className="bg-primary-100 text-primary-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                                                    {activeFiltersCount}
                                                </span>
                                            )}
                                        </div>

                                        <select
                                            value={filterPriority}
                                            onChange={(e) => setFilterPriority(e.target.value as Priority | 'all')}
                                            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
                                        >
                                            <option value="all">All Priorities</option>
                                            <option value="highest">Highest</option>
                                            <option value="high">High</option>
                                            <option value="medium">Medium</option>
                                            <option value="low">Low</option>
                                            <option value="lowest">Lowest</option>
                                        </select>

                                        <select
                                            value={filterType}
                                            onChange={(e) => setFilterType(e.target.value as IssueType | 'all')}
                                            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
                                        >
                                            <option value="all">All Types</option>
                                            <option value="task">Task</option>
                                            <option value="bug">Bug</option>
                                            <option value="story">Story</option>
                                            <option value="epic">Epic</option>
                                        </select>

                                        <select
                                            value={filterAssignee}
                                            onChange={(e) => setFilterAssignee(e.target.value)}
                                            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
                                        >
                                            <option value="all">All Assignees</option>
                                            <option value="unassigned">Unassigned</option>
                                            {assignees.map((assignee) => (
                                                <option key={assignee} value={assignee}>
                                                    {assignee}
                                                </option>
                                            ))}
                                        </select>

                                        {activeFiltersCount > 0 && (
                                            <button
                                                onClick={() => {
                                                    setFilterPriority('all');
                                                    setFilterType('all');
                                                    setFilterAssignee('all');
                                                }}
                                                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                                            >
                                                Clear
                                            </button>
                                        )}
                                    </div>
                                )}

                                {enableCreateTask && (
                                    <button
                                        onClick={() => handleAddDeal('New Lead')}
                                        className="ml-auto px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 font-medium shadow-md hover:shadow-lg"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Create Deal
                                    </button>
                                )} */}
                            </div>
                        )}

                        {/* Stats */}
                        {showStats && (
                            <div className="mt-4 flex items-center gap-6 text-sm">
                                <div className="flex items-center gap-2">
                                    <span className="text-slate-600">Total:</span>
                                    {/* <span className="font-semibold text-slate-900">{filteredTasks.length}</span> */}
                                </div>
                                {boardColumns.map((col) => (
                                    <div key={col.id} className="flex items-center gap-2">
                                        <span className="text-slate-600">{col.title}:</span>
                                        <span className="font-semibold text-slate-900">
                                            {tasksByStatus[col.id]?.length || 0}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </header>
            )}
        </>
    );

    return (
        <div className="max-w-[1228px] h-[calc(100vh-350px)] min-h-[450px] overflow-hidden overflow-x-auto relative">
            {/* Header */}
            {renderHeader ? renderHeader(headerContent) : headerContent}

            {/* Board Content */}
            <main className="max-w-[3000px] min-w-[100px] w-full h-full overflow-x-auto">
                <div className="h-full px-6 py-2 overflow-y-auto relative">
                    {viewMode === 'board' ? (
                        <DndContext
                            sensors={sensors}
                            onDragStart={handleDragStart}
                            onDragEnd={handleDragEnd}
                        >
                            <div className="flex gap-4 pb-4 scrollbar-thin ">
                                {boardColumns.map((column) => (
                                    <Column
                                        key={column.id}
                                        id={column.id}
                                        title={column.title}
                                        deals={tasksByStatus[column.id] || []}
                                        onDealClick={onDealClick}
                                        onAddDeal={handleAddDeal}
                                        updatingDealId={updatingDealId}
                                    />
                                ))}
                            </div>

                            {/* Loading overlay with spinner and shimmer */}
                            {isStatusUpdating && (
                                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-[2px]">
                                    <div className="relative flex flex-col items-center gap-4">
                                        <div className="relative">
                                            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-primary-200/80 to-transparent animate-shimmer" />
                                            <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-white shadow-lg border border-slate-200">
                                                <Spinner className="w-7 h-7 text-primary-600" />
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-slate-600">Updating status...</span>
                                    </div>
                                </div>
                            )}

                            <DragOverlay>
                                {activeDeal && (
                                    <div className="rotate-3 scale-105">
                                        <TaskCard deal={activeDeal} onTaskClick={onDealClick} />
                                    </div>
                                )}
                            </DragOverlay>
                        </DndContext>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            {/* <table className="w-full">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                            Task
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                            Priority
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                            Type
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                            Assignee
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                            Due Date
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {deals.map((deal) => (
                                        <tr
                                            key={deal.id}
                                            onClick={() => handleDealClick(deal)}
                                            className="hover:bg-slate-50 cursor-pointer transition-colors"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs text-slate-500">{deal.id.toUpperCase()}</span>
                                                    <span className="text-sm font-medium text-slate-900">{deal.title}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                                                    {deal.status.replace('-', ' ').toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-slate-700 capitalize">{deal.priority}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-slate-700 capitalize">{deal.type}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-slate-700">{deal.assignee || 'Unassigned'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-slate-700">
                                                    {deal.dueDate ? new Date(deal.dueDate).toLocaleDateString() : '-'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table> */}
                        </div>
                    )}
                </div>
            </main>


            {/* {isAddTaskModalOpen && enableCreateTask && (
                <AddTaskModal
                    status={addTaskStatus}
                    onClose={() => setIsAddTaskModalOpen(false)}
                    onAdd={handleTaskAdded}
                />
            )} */}
        </div>
    );
};