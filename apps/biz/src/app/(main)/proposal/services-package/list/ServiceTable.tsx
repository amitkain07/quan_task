import { formatUSD } from "@/lib/utils";
import { TableContent } from "./TableContent";
import { Spinner } from "@spmfrontend/ui-components";

const serviceColumns = [
  "Service",
  "Billing Mode",
  "Price Type",
  "Amount",
  "Discount",
  "Total",
];

export type Price = {
  type:
    | "Fixed Price"
    | "Unit Price"
    | "Minimum Price"
    | "Price Range"
    | "Included";
  amount?: number;
  unit?: "day" | "month" | "hour";
  min?: number;
  max?: number;
  quantity?: number;
};

export default function ServiceTable({
  data,
  loading,
  pagination,
  handlePageChange,
  getPriceChargeType
}: {
  data: any;
  loading: boolean;
  pagination: { page: number; limit: number; totalPage: number };
  handlePageChange: (data: any) => void;
  getPriceChargeType: (priceChargeType: string) => string;
}) {

  const formatPrice = (item: any) => {
    switch (item.price_type) {
      case "Fixed Price":
        return `Qty: ${item.quantity} X ${formatUSD(item.price)}`;

      case "Unit Price":
        return `${formatUSD(item?.price)}/${getPriceChargeType(item?.price_charge_type)}`;;

      case "Minimum Price":
        return `From: ${formatUSD(item.price)}`;

      case "Price Range":
        return `${formatUSD(item.price_range_start)} - ${formatUSD(item.price_range_end)}`;

      case "Included":
        return `Qty: ${item.quantity}`;

      default:
        return "---";
    }
  };

  const getTotal = (item: any) => {
    switch (item?.price_type) {
      case "Fixed Price":
        let total = 0;
        total = item.quantity * item.price;
        if (item.discount) {
          if (item.discount_type === "PERCENTAGE") {
            total = total - (total * item.discount) / 100;
          } else if (item.discount_type === "FIXED") {
            total = total - item.discount;
          }
        }
        return `${formatUSD(total)}`;
      case "Unit Price":
        return '$0.00';
      case "Minimum Price":
        return `${formatUSD(item.price)}`;
      case "Price Range":
        return `${formatUSD(item.price_range_start)}`;
      case "Included":
        return `$0.00`;
      default:
        return `$0.00`
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 text-sm text-gray-500 flex items-center gap-2 justify-center">
        <Spinner className="" />
        Loading...
      </div>
    );
  }

  return (
    <TableContent
      columns={serviceColumns}
      data={data.services}
      pagination={pagination}
      onPageChange={handlePageChange}
      enablePagination={false}
      checkBox={false}
      containerClass="bg-[#F2F3F9]  rounded-xl border border-[#E5E5E5] overflow-hidden flex flex-col p-3"
      headClass="px-5 py-3 text-left font-normal  text-[12px]  bg-[#FAFAFA]"
      headCellClass={(col) => (col === "Total" ? "text-right" : "")}
      headerContent={
        <div className="flex items-center gap-2  ">
          <h3 className="text-md font-medium text-[#0A0D14]">
            {data.service_type}
          </h3>
          <span className="bg-[#EEF2FF] text-[#375DFB]  text-xs px-2 py-0.5 rounded-md font-medium border border-[#D9E2FF]">
            {data.service_tag}
          </span>
        </div>
      }
      footerContainerClass ="mx-4 my-1 rounded-md"
      footerContent={
        <div className="flex justify-end items-center gap-4 bg-[#F6F8FA] my-2 -mx-3 p-4 border-1 rounded-md">
          <span className="text-xs text-[#525866]">Total:</span>
          <span className="text-sm text-[#0A0D14]">
            ${data.service_subtotal} AUD
          </span>
        </div>
      }
      headerContainerClass="px-5 py-4 border-t border-r border-l  shadow-md border-[#E5E5E5] rounded-t-md bg-white "
      renderRow={(item: any) => (
        <tr key={item.id} className="hover:bg-[#FAFAFA] border-b border-[#E5E5E5]">
          <td className="px-5 py-4 text-sm font-medium text-[#0A0A0A]">
            {item.service_name}
          </td>
          <td className="px-5 py-4 text-sm font-medium text-[#0A0A0A]">
            {item.billing_mode}
          </td>
          <td className="px-5 py-4 text-sm font-medium text-[#0A0A0A]">
            {item.price_type}
          </td>
          <td className="px-5 py-4 text-sm text-[#525866]">
            {formatPrice(item)}
          </td>
          <td className="px-5 py-4 text-sm text-[#525866]">{item.discount || 0}%</td>
          <td className="px-5 py-4 text-sm text-[#525866] text-right">
            {getTotal(item)}
          </td>
        </tr>
      )}
    />
  );
}
