"use client";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Switch,
} from "@spmfrontend/ui-components";
import { Check, ChevronDown, Minus, PenLine, Plus, X } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import ShortableRow from "./ShortableRow";

const ProposalServiceTable = ({
  className,
  columns,
  serviceData,
  data,
  showTaxRates,
  headerRowClassName,
  headerCellClassName,
  bodyRowClassName,
  bodyCellClassName,
  handleServiceDataChange,
  getBillingModeLabel,
  getPriceTypeLabel,
  getDiscountTypeLabel,
  serviceListIndex,
  price_charge_types,
  getPriceChargeTypeLabel,
  handleDuplicateService,
  removeService,
  addedPackageList,
  handleMoveService,
  reCalculateServiceSubtotal,
  handleDragEnd,
  calcIndividualServiceTotal,
}: {
  className?: string;
  columns: any;
  serviceData: any;
  data: any[];
  showTaxRates?: boolean;
  headerRowClassName?: string;
  headerCellClassName?: string;
  bodyRowClassName?: string;
  bodyCellClassName?: string;
  handleServiceDataChange: any;
  getBillingModeLabel: any;
  getPriceTypeLabel: any;
  getDiscountTypeLabel: any;
  serviceListIndex: any;
  price_charge_types: any;
  getPriceChargeTypeLabel: any;
  handleDuplicateService: any;
  removeService: any;
  addedPackageList: any;
  handleMoveService: any;
  reCalculateServiceSubtotal: any;
  handleDragEnd: any;
  calcIndividualServiceTotal: any;
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const getSubTotalAfterDiscount = (serviceData: any) => {
    let currentSubTotal = serviceData?.service_subtotal;
    let totalDiscount = 0;
    let percentDiscountServices = serviceData?.services?.filter(
      (service: any) =>
        service?.discount_type === "PERCENTAGE" &&
        parseFloat(service?.discount) > 0,
    );
    let fixedDiscountServices = serviceData?.services?.filter(
      (service: any) =>
        service?.discount_type === "FIXED" && parseFloat(service?.discount) > 0,
    );
    percentDiscountServices?.forEach((service: any) => {
      totalDiscount += (currentSubTotal * parseFloat(service?.discount)) / 100;
    });
    fixedDiscountServices?.forEach((service: any) => {
      totalDiscount += parseFloat(service?.discount);
    });
    return currentSubTotal - totalDiscount;
  };

  const renderTableData = (columnKey: any, item: any, index: any) => {
    switch (columnKey) {
      case "service_name":
        return (
          <div className="flex items-center gap-1 max-w-[200px]">
            <div className="text-[13px] font-normal truncate w-[90%]">
              {item.service_name}
            </div>
            <PenLine size={16} className="ml-2 cursor-pointer w-[10%]" />
          </div>
        );
      case "billing_mode":
        return (
          <div className="">
            <DropdownMenu>
              <DropdownMenuTrigger
                className={`${
                  item?.price_type !== "FIXED" &&
                  "cursor-not-allowed opacity-[0.5]"
                }`}
                asChild
                disabled={item?.price_type !== "FIXED"}
              >
                <div
                  className={`capitalize flex text-[13px] items-center gap-1 ${
                    item?.price_type !== "FIXED"
                      ? "cursor-not-allowed opacity-[0.5]"
                      : "cursor-pointer"
                  }`}
                >
                  {item?.billing_mode
                    ? getBillingModeLabel(item?.billing_mode)
                    : getBillingModeLabel("AUTOMATIC")}
                  <ChevronDown size={14} />
                </div>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="start"
                className="w-[16rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
              >
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "billing_mode",
                      "AUTOMATIC",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.billing_mode == "AUTOMATIC" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className={`flex flex-col gap-1`}>
                      <span className="text-[13px]">Automatic</span>
                      <span className="text-[#525866] text-[12px]">
                        Bill this services for me
                      </span>
                    </div>
                    {item?.billing_mode == "AUTOMATIC" && (
                      <span>
                        <Check size={16} color="#375DFB" />
                      </span>
                    )}
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "billing_mode",
                      "MANUAL",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.billing_mode == "MANUAL" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex flex-col gap-1">
                      <span className="text-[13px]">Manual</span>
                      <span className="text-[#525866] text-[12px]">
                        I’ll bill this services
                      </span>
                    </div>
                    {item?.billing_mode == "MANUAL" && (
                      <span>
                        <Check size={16} color="#375DFB" />
                      </span>
                    )}
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      case "price_type":
        return (
          <div>
            <DropdownMenu>
              <DropdownMenuTrigger
                asChild
                disabled={item?.service_billing_type === "DEPOSIT"}
                className={`${
                  item?.service_billing_type === "DEPOSIT" &&
                  "cursor-not-allowed opacity-[0.5]"
                }`}
              >
                <div
                  className={`capitalize flex text-[13px] items-center gap-1 ${
                    item?.service_billing_type == "DEPOSIT"
                      ? "cursor-not-allowed opacity-[0.5]"
                      : "cursor-pointer"
                  }`}
                >
                  {item?.price_type
                    ? getPriceTypeLabel(item?.price_type)
                    : "N/A"}
                  <ChevronDown size={14} />
                </div>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="start"
                className="w-[18rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
              >
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "price_type",
                      "FIXED",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.price_type == "FIXED" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className={`flex flex-col gap-1`}>
                      <span className="text-[13px]">Fixed</span>
                      <span className="text-[#525866] text-[12px]">
                        Charge an exact amount
                      </span>
                    </div>
                    {item?.price_type == "FIXED" && (
                      <span>
                        <Check size={16} color="#375DFB" />
                      </span>
                    )}
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "price_type",
                      "UNIT_PRICE",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.price_type == "UNIT_PRICE" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex flex-col gap-1">
                      <span className="text-[13px]">Unit price</span>
                      <span className="text-[#525866] text-[12px]">
                        Quote a price per unit
                      </span>
                    </div>
                    {item?.price_type == "UNIT_PRICE" && (
                      <span>
                        <Check size={16} color="#375DFB" />
                      </span>
                    )}
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "price_type",
                      "MINIMUM_PRICE",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.price_type == "MINIMUM_PRICE" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex flex-col gap-1">
                      <span className="text-[13px]">Minimum price</span>
                      <span className="text-[#525866] text-[12px]">
                        Quote a minimum price
                      </span>
                    </div>
                    {item?.price_type == "MINIMUM_PRICE" && (
                      <span>
                        <Check size={16} color="#375DFB" />
                      </span>
                    )}
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "price_type",
                      "PRICE_RANGE",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.price_type == "PRICE_RANGE" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex flex-col gap-1">
                      <span className="text-[13px]">Price range</span>
                      <span className="text-[#525866] text-[12px]">
                        Quote a minimum and maximum price
                      </span>
                    </div>
                    {item?.price_type == "PRICE_RANGE" && (
                      <span>
                        <Check size={16} color="#375DFB" />
                      </span>
                    )}
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "price_type",
                      "INCLUDED",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.price_type == "INCLUDED" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex flex-col gap-1">
                      <span className="text-[13px]">Included</span>
                      <span className="text-[#525866] text-[12px]">
                        No charge
                      </span>
                    </div>
                    {item?.price_type == "INCLUDED" && (
                      <span>
                        <Check size={16} color="#375DFB" />
                      </span>
                    )}
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      case "dynamic_column":
        return (
          <>
            {item?.price_type == "FIXED" && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#737373] text-[12px]">Qty</span>
                <div className="flex items-center justify-center gap-2">
                  <span
                    onClick={() =>
                      item?.quantity > 1 &&
                      handleServiceDataChange(
                        "quantity",
                        item?.quantity - 1,
                        index,
                        serviceListIndex,
                      )
                    }
                    className={`text-white flex items-center justify-center rounded-[50%] p-[2px] bg-[#525866] ${
                      item?.quantity == 1
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    <Minus size={10} />
                  </span>
                  <span>
                    <input
                      type="text"
                      className="w-[20px] text-[13px] text-center border-b border-[#E5E5E5] focus:outline-none py-3"
                      value={item?.quantity}
                      onChange={(e) =>
                        handleServiceDataChange(
                          "quantity",
                          e.target.value,
                          index,
                          serviceListIndex,
                        )
                      }
                    />
                  </span>
                  <span
                    onClick={() =>
                      handleServiceDataChange(
                        "quantity",
                        item?.quantity + 1,
                        index,
                        serviceListIndex,
                      )
                    }
                    className="text-white flex items-center justify-center bg-[#525866] rounded-[50%] p-[2px] cursor-pointer"
                  >
                    <Plus size={10} />
                  </span>
                </div>
                <span className="mx-4">
                  <X size={14} />
                </span>
                <div>
                  <span>$</span>
                  <input
                    type="text"
                    className="w-[50px] text-[13px] text-center border-b border-[#E5E5E5] focus:outline-none py-3"
                    value={item?.price}
                    onChange={(e) =>
                      handleServiceDataChange(
                        "price",
                        e.target.value,
                        index,
                        serviceListIndex,
                      )
                    }
                    onBlur={() => reCalculateServiceSubtotal(serviceListIndex)}
                  />
                </div>
              </div>
            )}
            {item?.price_type == "UNIT_PRICE" && (
              <div className="flex items-center justify-between">
                <div>
                  <span>$</span>
                  <input
                    type="text"
                    className="w-[50px] text-[13px] text-center border-b border-[#E5E5E5] focus:outline-none py-3"
                    value={item?.price}
                    onChange={(e) =>
                      handleServiceDataChange(
                        "price",
                        e.target.value,
                        index,
                        serviceListIndex,
                      )
                    }
                  />
                </div>
                <div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <div className="capitalize flex text-[13px] items-center gap-1 cursor-pointer">
                        {item?.price_charge_type
                          ? getPriceChargeTypeLabel(item?.price_charge_type)
                          : "N/A"}
                        <ChevronDown size={14} />
                      </div>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                      align="start"
                      className="w-[16rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                    >
                      {price_charge_types.map(
                        (chargeItem: any, chargeIndex: any) => (
                          <DropdownMenuItem
                            key={`${chargeItem.value}_${chargeIndex}`}
                            onClick={() =>
                              handleServiceDataChange(
                                "price_charge_type",
                                chargeItem.value,
                                index,
                                serviceListIndex,
                              )
                            }
                            className={`rounded-[8px] py-2 px-3 ${
                              item?.price_charge_type == chargeItem.value &&
                              "bg-[#EBF1FF]"
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <div className={`flex flex-col gap-1`}>
                                <span className="text-[13px]">
                                  {chargeItem.label}
                                </span>
                              </div>
                              {item?.price_charge_type == chargeItem.value && (
                                <span>
                                  <Check size={16} color="#375DFB" />
                                </span>
                              )}
                            </div>
                          </DropdownMenuItem>
                        ),
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            )}
            {item?.price_type == "MINIMUM_PRICE" && (
              <div className="flex items-center gap-2 w-full">
                <span className="w-25 text-[#525866] font-[350]">From</span>
                <div className="flex items-center gap-1 w-full">
                  <span>$</span>
                  <input
                    type="text"
                    className="w-full text-[13px] border-b border-[#E5E5E5] focus:outline-none py-3"
                    value={item?.price}
                    onChange={(e) =>
                      handleServiceDataChange(
                        "price",
                        e.target.value,
                        index,
                        serviceListIndex,
                      )
                    }
                    onBlur={() => reCalculateServiceSubtotal(serviceListIndex)}
                  />
                </div>
              </div>
            )}
            {item?.price_type == "PRICE_RANGE" && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span>$</span>
                  <input
                    type="text"
                    className="w-[75px] text-[13px] border-b border-[#E5E5E5] focus:outline-none py-3"
                    value={item?.price_range_start || ""}
                    onChange={(e) =>
                      handleServiceDataChange(
                        "price_range_start",
                        e.target.value,
                        index,
                        serviceListIndex,
                      )
                    }
                    onBlur={() => reCalculateServiceSubtotal(serviceListIndex)}
                  />
                </div>
                <span className="mx-3">
                  <Minus size={14} />
                </span>
                <div className="flex items-center gap-1">
                  <span>$</span>
                  <input
                    type="text"
                    className="w-[75px] text-[13px] border-b border-[#E5E5E5] focus:outline-none py-3"
                    value={item?.price_range_end || ""}
                    onChange={(e) =>
                      handleServiceDataChange(
                        "price_range_end",
                        e.target.value,
                        index,
                        serviceListIndex,
                      )
                    }
                  />
                </div>
              </div>
            )}
            {item?.price_type == "INCLUDED" && (
              <div className="flex items-center gap-2">
                <span className="text-[#737373] text-[12px]">Qty</span>
                <div className="flex items-center justify-center gap-2">
                  <span
                    onClick={() =>
                      item?.quantity > 1 &&
                      handleServiceDataChange(
                        "quantity",
                        item?.quantity - 1,
                        index,
                        serviceListIndex,
                      )
                    }
                    className={`text-white flex items-center justify-center rounded-[50%] p-[2px] bg-[#525866] ${
                      item?.quantity == 1
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    <Minus size={10} />
                  </span>
                  <span>
                    <input
                      type="text"
                      className="w-[20px] text-[13px] text-center border-b border-[#E5E5E5] focus:outline-none py-3"
                      value={item?.quantity}
                      onChange={(e) =>
                        handleServiceDataChange(
                          "quantity",
                          e.target.value,
                          index,
                          serviceListIndex,
                        )
                      }
                    />
                  </span>
                  <span
                    onClick={() =>
                      handleServiceDataChange(
                        "quantity",
                        item?.quantity + 1,
                        index,
                        serviceListIndex,
                      )
                    }
                    className="text-white flex items-center justify-center bg-[#525866] rounded-[50%] p-[2px] cursor-pointer"
                  >
                    <Plus size={10} />
                  </span>
                </div>
              </div>
            )}
          </>
        );
      case "discount":
        return (
          <div className="flex items-center gap-1">
            <input
              type="text"
              className="w-[30px] text-[13px] border-b border-[#E5E5E5] focus:outline-none py-3"
              value={item?.discount || ""}
              onChange={(e) =>
                handleServiceDataChange(
                  "discount",
                  e.target.value,
                  index,
                  serviceListIndex,
                )
              }
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-1">
                  <span>{getDiscountTypeLabel(item?.discount_type)}</span>
                  <ChevronDown size={16} />
                </div>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="start"
                className="w-[16rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
              >
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "discount_type",
                      "PERCENTAGE",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.discount_type == "PERCENTAGE" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className={`flex flex-col gap-1`}>
                      <span className="text-[13px]">Percent %</span>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    handleServiceDataChange(
                      "discount_type",
                      "FIXED",
                      index,
                      serviceListIndex,
                    )
                  }
                  className={`rounded-[8px] py-2 px-3 ${
                    item?.discount_type == "FIXED" && "bg-[#EBF1FF]"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex flex-col gap-1">
                      <span className="text-[13px]">Fixed $</span>
                    </div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      case "tax":
        return `(${
          item?.tax
            ? item?.tax
            : item.tax_rate == "custom"
            ? item.tax_custom_rate
            : item.tax_rate
        })`;
      case "deposit_amount":
        return (
          <div className="flex items-center gap-1">
            <span>$</span>
            <input
              disabled={item?.price_type == "INCLUDED" || item?.is_optional || serviceData?.type == 'ONE_OFF'}
              type="text"
              className="w-[75px] text-[13px] border-b border-[#E5E5E5] focus:outline-none py-3"
              value={
                item?.deposit_amount == null ? 0 : item?.deposit_amount || ""
              }
              onChange={(e) =>
                handleServiceDataChange(
                  "deposit_amount",
                  e.target.value,
                  index,
                  serviceListIndex,
                )
              }
              onBlur={() => reCalculateServiceSubtotal(serviceListIndex)}
            />
          </div>
        );
      case "is_optional":
        return (
          <div>
            <Switch
              checked={item?.is_optional}
              onCheckedChange={(checked) =>
                handleServiceDataChange(
                  "is_optional",
                  checked,
                  index,
                  serviceListIndex,
                )
              }
            />
          </div>
        );
      case "total":
        return `$${calcIndividualServiceTotal(item)}`;
      default:
        return item[columnKey];
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="overflow-x-auto w-full border-y border-[#E5E5E5] bg-background ">
        <div >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={(e) => handleDragEnd(e, serviceListIndex, data)}
          >
            <table className={cn("w-full caption-bottom  text-sm ")}>
              <thead>
                <tr className={cn("[&_tr]:border-b", headerRowClassName)}>
                  <th></th>
                  {columns.map((column: any, index: any) => (
                    <th
                      key={`${column.accessorKey}_${index}`}
                      className={cn(
                        "h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0",
                        headerCellClassName,
                        column.headerClassName,
                        !showTaxRates &&
                          column.accessorKey == "tax" &&
                          "hidden",
                      )}
                    >
                      {column.header}
                    </th>
                  ))}
                  <th></th>
                </tr>
              </thead>
              <SortableContext
                items={data.map((item) => item.id)}
                strategy={verticalListSortingStrategy}
              >
                <tbody>
                  {data?.map((item: any, index: any) => (
                    <ShortableRow
                      key={`${item.id}_${index}`}
                      item={item}
                      index={index}
                      columns={columns}
                      bodyRowClassName={bodyRowClassName}
                      bodyCellClassName={bodyCellClassName}
                      renderTableData={renderTableData}
                      addedPackageList={addedPackageList}
                      handleDuplicateService={handleDuplicateService}
                      serviceListIndex={serviceListIndex}
                      serviceData={serviceData}
                      removeService={removeService}
                      handleMoveService={handleMoveService}
                      showTaxRates={showTaxRates}
                    />
                  ))}
                </tbody>
              </SortableContext>
            </table>
          </DndContext>
          {data?.length > 0 && (
            <div className="flex items-center justify-end bg-[#F6F8FA] p-4">
              <div className="flex flex-col items-end">
                <div className="me-5 mb-2">
                  {serviceData?.services?.some(
                    (service: any) => parseFloat(service?.discount) > 0,
                  ) && (
                    <span>
                      <s className="text-[#525866] text-[11px]">
                        {data?.every((item: any) =>
                          ["FIXED", "UNIT_PRICE", "INCLUDED"].includes(
                            item?.price_type,
                          ),
                        )
                          ? ""
                          : "From"}{" "}
                        ${serviceData?.service_subtotal} AUD
                      </s>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-5 px-5">
                  <span className="text-[#525866] text-[12px]">Total:</span>
                  <span>
                    {data?.every((item: any) =>
                      ["FIXED", "UNIT_PRICE", "INCLUDED"].includes(
                        item?.price_type,
                      ),
                    )
                      ? ""
                      : "From"}{" "}
                    ${getSubTotalAfterDiscount(serviceData)} AUD
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProposalServiceTable;
