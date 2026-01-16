import { Button, Checkbox, ListTable, RowActionMenu } from '@spmfrontend/ui-components';
import StatusBadge from './StatusBadge';
import { Copy, MoreVertical, PencilLine, Trash2 } from 'lucide-react';


const columns = [
    "Services Name",
    "Price Type",
    "Billing mode",
    "Active services",
    "Status",
    "Tax rate",
    "Price",
    "Create On",
    "Create By",
];

export default function ServiceTable({
    data,
    loading,
    pagination,
    handlePageChange,
    onEditService,
    onDeleteService,
}: {
    data: any[];
    loading: boolean;
    pagination: { page: number; limit: number, totalPage: number };
    handlePageChange: (data: any) => void;
    onEditService: (id: string ) => void;
    onDeleteService: () => void;
}) {
    if (loading) {
        return (
            <div className="bg-white rounded-xl p-6 text-sm text-gray-500">
                Loading services...
            </div>
        );
    }
    return (
        <>
            <div className="w-full max-w-[1200px] overflow-x-auto ">
                <div className="min-w-[1300px] ">
                    <ListTable
                        columns={columns}
                        data={data}
                        pagination={pagination}
                        onPageChange={handlePageChange}
                        renderRow={(item: any) => (
                            <tr key={item.id} className="hover:bg-gray-50 border border-[#E5E5E5] ">
                                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                    <Checkbox />
                                </td>
                                <td className="px-4 py-3 ">
                                    <div className='font-medium'>{item.serviceName}</div>
                                    <div className="text-xs text-[#525252]">
                                        {item.serviceName?.trim().split(" ").pop()}
                                    </div>
                                </td>

                                <td className="px-4 py-3 font-medium text-[#525252]">
                                    {item.priceType}
                                </td>
                                <td className="px-4 py-3 text-[#525252]">
                                    {item.billingMode}
                                </td>
                                <td className="px-4 py-3 text-[#525252]">
                                    {item.activeServices}

                                </td>
                                <td className="px-4 py-3">
                                    <StatusBadge status={item.status} />
                                </td>
                                <td className="px-4 py-3 text-[#525252]">
                                    {item.taxRate}
                                </td>
                                <td className="px-4 py-3 text-[#525252]">
                                    {item.price}
                                </td>
                                <td className="px-4 py-3 text-[#525252] whitespace-nowrap">
                                    {item.createdOn ? new Date(item.createdOn).toLocaleDateString() : "--"}
                                </td>
                                <td className="px-4 py-3 text-[#525252] whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                        <div className="h-8 w-8 flex items-center justify-center rounded-full bg-[#C2EFFF] text-[#164564]">
                                            {item.createdBy?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>{item.createdBy}</div>
                                    </div>
                                </td>
                                <td onClick={(e) => e.stopPropagation()}>
                                    <RowActionMenu
                                        trigger={
                                            <Button
                                                variant="ghost"
                                                className="h-8 w-8 mr-2 rounded-md border flex items-center justify-center border-[#525866]"
                                            >
                                                <MoreVertical size={16} className="text-[#525866]" />
                                            </Button>
                                        }
                                        actions={[
                                            {
                                                label: "Edit",
                                                onClick: () => onEditService(item.id),
                                                icon: <PencilLine size={16} />,
                                            },
                                            {
                                                label: "Duplicate",
                                                onClick: () => console.log("Duplicate", item.id),
                                                icon: <Copy size={16} />,
                                            },
                                            {
                                                label: "Delete",
                                                onClick: () => onDeleteService(),
                                                icon: <Trash2 size={16} />,
                                                variant: "danger",
                                                separatorBefore: true,
                                            },
                                        ]}
                                    />
                                </td>
                            </tr>
                        )}
                    />
                </div>
            </div>
        </>
    )
}