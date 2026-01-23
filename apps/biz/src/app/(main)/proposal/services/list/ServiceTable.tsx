import { Button, ListTable, RowActionMenu } from '@spmfrontend/ui-components';
import StatusBadge from './StatusBadge';
import { Copy, MoreVertical, PencilLine, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { uniqBy } from 'lodash';

const columns = [
    "Services Name",
    "Price Type",
    "Billing Type",
    "Active Proposals",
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
    duplicateService,
    getPriceType,
    getBillingMode,
    getPriceData
}: {
    data: any[];
    loading: boolean;
    pagination: { page: number; limit: number, totalPage: number };
    handlePageChange: (data: any) => void;
    onEditService: (id: string ) => void;
    onDeleteService: (service_id: string) => void;
    duplicateService: (service_id: string) => void;
    getPriceType: (priceType: string) => string;
    getBillingMode: (billingMode: string) => string;
    getPriceData: (priceData: any) => string;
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
            <div className="w-full overflow-x-auto ">
                <div className="">
                    <ListTable
                        columns={columns}
                        showCheckBox={false}
                        data={data}
                        pagination={pagination}
                        onPageChange={handlePageChange}
                        renderRow={(item: any) => (
                            <tr key={item.id} className="hover:bg-gray-50 border border-[#E5E5E5] ">
                                {/* <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                    <Checkbox />
                                </td> */}
                                <td className="px-4 py-3 ">
                                    <div className='font-medium'>{item.service_name}</div>
                                    <div className="text-[12px] text-[#525252] capitalize">
                                        {item.tags?.join(", ")?.toLowerCase()}
                                    </div>
                                </td>

                                <td className="px-4 py-3 font-medium text-[#525252] text-[13px]">
                                    {getPriceType(item.price_type)}
                                </td>
                                <td className="px-4 py-3 text-[#525252] text-[13px]">
                                    {getBillingMode(item.billing_type)}
                                </td>
                                <td className="px-4 py-3 text-[#525252] text-[13px]">
                                    {uniqBy(item?.proposal_services, 'proposal_id').length}

                                </td>
                                <td className="px-4 py-3 text-[13px]">
                                    <StatusBadge status={item.status} />
                                </td>
                                <td className="px-4 py-3 text-[#525252] text-[13px]">
                                    {item.tax_rate == 'custom' ? `${item?.tax_custom_rate}%` : `${item?.tax_rate}%`}
                                </td>
                                <td className="px-4 py-3 text-[#525252] text-[13px]">
                                    {getPriceData(item)}
                                </td>
                                <td className="px-4 py-3 text-[#525252] whitespace-nowrap text-[13px]">
                                    {item.created_at ? format(item?.created_at, "dd MMM yyyy") : "--"}
                                </td>
                                <td className="px-4 py-3 text-[#525252] whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                        <div className="h-8 w-8 flex items-center justify-center rounded-full bg-[#C2EFFF] text-[#164564]">
                                            {item.created_by_user?.first_name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className='text-[13px]'>{item.created_by_user?.first_name}</div>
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
                                                visible: true,
                                            },
                                            {
                                                label: "Duplicate",
                                                onClick: () => duplicateService(item.id),
                                                icon: <Copy size={16} />,
                                                visible: true,
                                            },
                                            {
                                                label: "Delete",
                                                onClick: () => onDeleteService(item.id),
                                                icon: <Trash2 size={16} />,
                                                variant: "danger",
                                                separatorBefore: true,
                                                visible: true,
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