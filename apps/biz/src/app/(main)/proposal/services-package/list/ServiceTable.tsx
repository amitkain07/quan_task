
import { TableContent } from "./TableContent";

const serviceColumns = [
  "Service",
  "Billing Mode",
  "Price Type",
  "",
  "Discount",
  "Total",
];

export type Price = {
  type: "Fixed Price" | "Unit Price" | "Minimum Price" | "Price Range" | "Included";
  amount?: number;
  unit?: "day" | "month" | "hour";
  min?: number;
  max?: number;
  quantity?: number;
};

const isUndef = (v: any) => v === undefined || v === null;

const formatPrice = (price: Price) => {
    switch (price.type) {
        case "Fixed Price":
            if (isUndef(price.quantity) || isUndef(price.amount)) return "---";
            return `Qty:${price.quantity} x $${price.amount}`;

        case "Unit Price":
            if (isUndef(price.amount) || isUndef(price.unit)) return "---";
            return `$${price.amount} / ${price.unit}`;

        case "Minimum Price":
            if (isUndef(price.amount)) return "---";
            return `From:$${price.amount}`;

        case "Price Range":
            if (isUndef(price.min) || isUndef(price.max)) return "---";
            return `$${price.min} – $${price.max}`;

        case "Included":
            if (isUndef(price.quantity)) return "---";
            return `Qty:${price.quantity}`;

        default:
            return "---";
    }
};


export default function ServiceTable({
  data,
  loading,
  pagination,
  handlePageChange,
}: {
  data: any;
  loading: boolean;
  pagination: { page: number; limit: number; totalPage: number };
  handlePageChange: (data: any) => void;
}) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 text-sm text-gray-500">
        Loading packages...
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
      containerClass ="bg-[#F2F3F9] rounded-xl border border-[#E5E5E5] overflow-hidden flex flex-col p-3"
      headClass="px-5 py-3 text-left font-normal text-[12px] text-[#737373] bg-[#FAFAFA]"
      headCellClass={(col) =>
    col === "Total" ? "text-right" : ""
  }
      headerContent={
        <div className="flex items-center gap-2">
          <h3 className="text-md font-medium text-[#0A0D14]">{data.service_type}</h3>
          <span className="bg-[#EEF2FF] text-[#375DFB] text-xs px-2 py-0.5 rounded font-medium border border-[#D9E2FF]">
            {data.service_tag}
          </span>
        </div>
      }
      footerContent={
        <div className="flex justify-end items-center gap-4 bg-[#F6F8FA] my-2 -mx-3 p-4 border-1 rounded-md">
          <span className="text-xs text-[#525866]">Total:</span>
          <span className="text-sm text-[#0A0D14]">
            ${data?.services?.reduce((sum: number, i: any) => sum + i.total, 0).toFixed(2)} AUD
          </span>
        </div>
      }
      headerContainerClass="px-5 py-4 border-[#E5E5E5] rounded-md bg-white"
      footerContainerClass="border-1 border-[#E5E5E5]"
      renderRow={(item: any) => (
        <tr key={item.id} className="hover:bg-[#FAFAFA]">
          <td className="px-5 py-4 text-sm font-medium text-[#0A0A0A]">{item.service_name}</td>
          <td className="px-5 py-4 text-sm font-medium text-[#0A0A0A]">{item.billing_mode}</td>
          <td className="px-5 py-4 text-sm font-medium text-[#0A0A0A]">{item.price.type}</td>
          <td className="px-5 py-4 text-sm text-[#525866]">{formatPrice(item.price)}</td>
          <td className="px-5 py-4 text-sm text-[#525866]">{item.discount}%</td>
          <td className="px-5 py-4 text-sm text-[#525866] text-right">
            ${item.total.toFixed(2)}
          </td>
        </tr>
      )}
    />
  );
}