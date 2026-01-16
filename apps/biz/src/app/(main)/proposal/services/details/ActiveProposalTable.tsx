import { Button, Checkbox, ListTable } from '@spmfrontend/ui-components';
import { Copy, Eye } from 'lucide-react';
import React from 'react'
import StatusBadge from '../../list/StatusBadge';

export default function ActiveProposalTable({ columns, data, pagination, handlePageChange }: { columns: any; data: any; pagination: any; handlePageChange: any }) {
    return (
        <div >
            <div className="min-w-[300px] ">
                <ListTable
                    columns={columns}
                    data={data || []}
                    pagination={pagination}
                    onPageChange={handlePageChange}
                    renderRow={(item: any) => (
                        <tr key={item.id} className="hover:bg-gray-50 border border-[#E5E5E5]">
                            <td className="px-4 py-3">
                                <Checkbox />
                            </td>

                            <td className="px-4 py-3 font-medium">
                                {item.client?.client_name}
                            </td>

                            <td className="px-4 py-3">
                                <div className="font-medium">{item.proposal_name}</div>
                                <div className="text-xs text-gray-400">
                                    {item.id.slice(0, 8)}
                                </div>
                            </td>

                            <td className="px-4 py-3">
                                <StatusBadge status={item.status} />
                            </td>

                            <td className='pr-4'>
                                <div className="flex items-center justify-end">
                                    <Button
                                        variant="ghost"
                                        className="h-8 w-8 rounded-md border flex items-center justify-center border-[#525866]"
                                    >
                                        <Eye size={16} className="text-[#525866]" />
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    )}
                />
            </div>
        </div>
    )
}
