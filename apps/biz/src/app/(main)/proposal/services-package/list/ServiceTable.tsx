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

const isUndef = (v: any) => v === undefined || v === null;

const formatPrice = (item: any) => {
  switch (item.price_type) {
    case "Fixed Price":
      if (isUndef(item.quantity) || isUndef(item.price)) return "---";
      return `Qty:${item.quantity} x $${item.price}`;

    case "Unit Price":
      if (isUndef(item.price) || isUndef(item.quantity)) return "---";
      return `$${item.price} / ${item.quantity}`;

    case "Minimum Price":
      if (isUndef(item.price)) return "---";
      return `From:$${item.price}`;

    case "Price Range":
      if (isUndef(item.price)) return "---";
      return `$${item.price}`;

    case "Included":
      if (isUndef(item.quantity)) return "---";
      return `Qty:${item.quantity}`;

    default:
      return "---";
  }
};

export default function ServiceTable({
  data,
  loading,
  pagination,
  handlePageChange,
  multipleViews,
}: {
  data: any;
  loading: boolean;
  pagination: { page: number; limit: number; totalPage: number };
  handlePageChange: (data: any) => void;
  multipleViews?: boolean;
}) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 text-sm text-gray-500">
        Loading packages...
      </div>
    );
  }

  console.log(data.services , 'data service' ,data , 'this is data')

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
          <td className="px-5 py-4 text-sm text-[#525866]">{item.discount}%</td>
          <td className="px-5 py-4 text-sm text-[#525866] text-right">
            ${item.total_price.toFixed(2)}
          </td>
        </tr>
      )}
    />
  );
}
