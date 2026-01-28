import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@spmfrontend/ui-components";
import { ArrowRightLeft, Copy, CornerLeftDown, EllipsisVertical, GripVertical, Trash2 } from "lucide-react";

const ShortableRow = ({
    item,
    index,
    columns,
    bodyRowClassName,
    bodyCellClassName,
    renderTableData,
    addedPackageList,
    handleDuplicateService,
    serviceListIndex,
    serviceData,
    removeService,
    handleMoveService,
    showTaxRates
}: {
    item: any;
    index: number;
    columns: any;
    bodyRowClassName?: any;
    bodyCellClassName?: any;
    renderTableData: any;
    addedPackageList: any;
    handleDuplicateService: any;
    serviceListIndex: any;
    serviceData: any;
    removeService: any;
    handleMoveService: any;
    showTaxRates: any;
}) => {

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <tr 
            ref={setNodeRef}
            style={style}
            key={`${item.id}_${index}`}
            className={cn(
            "group border-b border-[#E5E5E5] transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
            bodyRowClassName,
            isDragging && "opacity-80 bg-primary/5 shadow-lg z-10"
        )}>
            <td
                className="w-[10px] opacity-0 group-hover:opacity-[1]"
            >
                <GripVertical
                    {...attributes}
                    {...listeners}
                    className="cursor-grab ms-2"
                    size={16}
                />
            </td>
            {columns.map((column: any) => (
                <td
                    key={`${column.accessorKey}_${item.id}`}
                    className={cn(
                        "px-4 py-2 align-middle [&:has([role=checkbox])]:pr-0",
                        bodyCellClassName,
                        column.cellClassName,
                        !showTaxRates && column.accessorKey === "tax" && "hidden"
                    )}
                >
                    {renderTableData(column.accessorKey, item, index)}
                </td>
            ))}
            <td>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <EllipsisVertical className="cursor-pointer" size={16} />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        className="w-[13rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                    >
                        <DropdownMenuItem
                            onClick={() => handleDuplicateService(item, serviceListIndex)}
                            className={`rounded-[8px] py-2 px-3`}
                        >
                            <div className="flex items-center gap-2">
                                <Copy size={16} />
                                <span>Duplicate</span>
                            </div>
                        </DropdownMenuItem>
                        {addedPackageList.length > 1 &&
                            <DropdownMenuItem>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <div className="flex items-center gap-2">
                                            <ArrowRightLeft size={16} />
                                            <span>Move</span>
                                        </div>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent
                                        align="end"
                                        className="w-full border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                                    >
                                        {addedPackageList?.filter((filterPack: any) => filterPack !== serviceData?.package).map((pack: any, packIndex: any) => (
                                            <DropdownMenuItem
                                                key={`${pack}_${packIndex}`}
                                                onClick={() => handleMoveService(item, index, pack, serviceListIndex)}
                                                className={`rounded-[8px] py-2 px-4`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <CornerLeftDown className="rotate-[-85deg]" size={16} />
                                                    <span>{pack}</span>
                                                </div>
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </DropdownMenuItem>
                            
                            }
                        <DropdownMenuItem
                            onClick={() => removeService(index, serviceListIndex)}
                            className={`rounded-[8px] py-2 px-3`}
                        >
                            <div className="flex items-center gap-2">
                                <Trash2 color="#DF1C41" size={16} />
                                <span className="text-[#DF1C41]">Delete</span>
                            </div>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </td>
        </tr>
    )
}

export default ShortableRow;