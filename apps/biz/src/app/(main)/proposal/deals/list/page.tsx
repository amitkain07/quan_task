"use client";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  ExportIcon,
  Input,
  Label,
  SearchableSelect,
  useToast,
} from "@spmfrontend/ui-components";
import {
  Check,
  ChevronDown,
  Dot,
  Grid,
  ListFilter,
  Loader2,
  Plus,
  Search,
  SortAsc,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { apiDelete, apiGet, apiPost, apiPut } from "@/app/helper/api";
import Cookies from "js-cookie";
import { useDataStore } from "@/app/store/data.store";
import DealsTable from "./DealsTable";
import { KanbanBoard } from "../../../common/kanban/board/KanbanBoard";
import type { Status, Priority, DrawerTab, Option } from "../Types";
import {
  statusOptions,
  priorityOptions,
  tabs,
  sortOptions,
  recentActivityOptions,
} from "../MockData";
import { initialDealForm, Deal, type DealForm } from "../Types";
import AddDealDrawer from "../create/AddDealDrawer";
import DealDetailsDrawer from "../details/DealDetailsDrawer";
import { format } from "date-fns";

const DEAL_EXPORT_HEADERS = [
  { label: "Deal Name", key: "deal_name" },
  { label: "Client", key: "company_name" },
  { label: "Status", key: "deal_status" },
  { label: "Proposal", key: "proposal_count" },
  { label: "Owner", key: "deal_owner" },
  { label: "Value", key: "deal_value" },
];

type ApiDeal = {
  id: string;
  deal_name: string;
  deal_status: string;
  deal_value: string;
  deal_owner?: { first_name: string; last_name: string };
  company_name?: string | null;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  contact_phone_code?: string;
  proposal_ids?: string[];
  proposals?: { id: string; proposal_name: string; status: string }[];
  priority?: string;
  projected_close_date?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
};

const statusToApiMap: Record<Status, string> = {
  "New Lead": "NEW_LEAD",
  Prospecting: "PROSPECTING",
  Qualified: "QUALIFIED",
  "Proposal Sent": "PROPOSAL_SENT",
  Negotiating: "NEGOTIATING",
  Won: "WON",
  Lost: "LOST",
};

const priorityToApiMap: Record<Priority, string> = {
  Low: "LOW",
  Medium: "MEDIUM",
  High: "HIGH",
};

function mapApiDealToDeal(apiDeal: ApiDeal): Deal {
  const statusMap: Record<string, string> = {
    NEW_LEAD: "New Lead",
    PROSPECTING: "Prospecting",
    QUALIFIED: "Qualified",
    PROPOSAL_SENT: "Proposal Sent",
    NEGOTIATING: "Negotiating",
    WON: "Won",
    CLOSED_WON: "Won",
    LOST: "Lost",
  };
  const priorityMap: Record<string, string> = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
  };
  const ownerName = apiDeal.deal_owner
    ? `${apiDeal.deal_owner.first_name} ${apiDeal.deal_owner.last_name}`.trim()
    : "";
  const clientName = apiDeal.company_name || apiDeal.contact_name || "";
  const proposalNames = apiDeal.proposals?.map((p) => p.proposal_name) || [];
  return {
    id: apiDeal.id,
    dealName: apiDeal.deal_name || "",
    company: apiDeal.company_name || "",
    client: clientName,
    status: (statusMap[apiDeal.deal_status] ||
      apiDeal.deal_status) as Deal["status"],
    value: parseFloat(apiDeal.deal_value) || 0,
    owner: ownerName,
    proposal: proposalNames,
    priority: (priorityMap[apiDeal.priority || ""] ||
      apiDeal.priority) as Deal["priority"],
    contactName: apiDeal.contact_name || "",
    email: apiDeal.contact_email || "",
    phone: apiDeal.contact_phone || "",
    projectedCloseDate: apiDeal.projected_close_date
      ? new Date(apiDeal.projected_close_date)
      : new Date(),
    createdAt: apiDeal.created_at ? new Date(apiDeal.created_at) : new Date(),
    updatedAt: apiDeal.updated_at ? new Date(apiDeal.updated_at) : new Date(),
    otherDocs: apiDeal.other_doc_data
      ? {
          originalName: apiDeal.other_doc_data.originalName,
          size: apiDeal.other_doc_data.size,
          url: apiDeal.other_doc_data.url,
        }
      : null,
    uploadedAt: apiDeal.uploaded_at || "",
    uploadedBy: apiDeal.uploaded_by,
  };
}

const priorityMap: Record<string, Priority | ""> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  Low: "Low",
  Medium: "Medium",
  High: "High",
};

function toDealFormPriority(priority: string | undefined): Priority | "" {
  if (!priority) return "";
  return (priorityMap[priority] || priority) as Priority | "";
}

function mapApiDealToDealForm(apiDeal: ApiDeal): DealForm {
  const mapped = mapApiDealToDeal(apiDeal);
  return {
    ...initialDealForm,
    deal_id: apiDeal.id,
    company: mapped.company,
    contactName: mapped.contactName,
    email: mapped.email,
    phone: mapped.phone,
    contactCountryCode: apiDeal.contact_phone_code || "+61",
    dealName: mapped.dealName,
    status: mapped.status,
    proposal: apiDeal.proposal_ids || [],
    clientId: apiDeal.client_id || "",
    ownerId: apiDeal.deal_owner_id || "",
    value: mapped.value,
    projectedCloseDate: mapped.projectedCloseDate,
    priority: toDealFormPriority(apiDeal.priority),
    attachDocs: null,
  };
}

export default function DealsListPage() {
  const toast = useToast();
  const filterTriggeredByUser = useRef(false);
  const customfetch = useDataStore((s: any) => s.fetch);
  const cache = useDataStore((s: any) => s.cache);
  const [DealsList, setDealsList] = useState<any>({
    data: [],
    loading: false,
    error: null,
  });
  const [kanbanPagination, setKanbanPagination] = useState({
    page: 1,
    limit: 20,
    totalPage: 1,
    hasMore: true,
  });
  const [kanbanLoadingMore, setKanbanLoadingMore] = useState(false);
  const [tableList, setTableList] = useState<any>({
    data: [],
    loading: false,
    error: null,
  });
  const [openDealDrawer, setOpenDealDrawer] = useState(false);
  const [drawerView, setDrawerView] = useState("New_Client");
  const [dealForm, setDealForm] = useState<DealForm>(initialDealForm);
  const [pagination, setPagination] = useState<{
    page: number;
    limit: number;
    totalPage: number;
  }>({ page: 1, limit: 10, totalPage: 1 });
  const [view, setView] = useState("kanban");
  const [openFilter, setOpenFilter] = useState(false);
  const [selectedSort, setSelectedSort] = useState("TITLE_ASC");
  const [selectedStatuses, setSelectedStatuses] = useState<Status[]>([]);
  const [selectedPriority, setSelectedPriority] = useState<Priority | null>(
    null,
  );
  const [recentActivity, setRecentActivity] = useState<string>("");
  const [selectedProposal, setSelectedProposal] = useState<string>("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "uploading" | "success"
  >("idle");
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [activeDrawerTab, setActiveDrawerTab] = useState<DrawerTab>("contact");
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [selectedDealRaw, setSelectedDealRaw] = useState<ApiDeal | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);
  const [updatingDealId, setUpdatingDealId] = useState<string | null>(null);
  const [minValue, setMinValue] = useState<number>(0);
  const [maxValue, setMaxValue] = useState<number>(560);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterVersion, setFilterVersion] = useState(0);
  const [isFilterLoading, setIsFilterLoading] = useState(false);
  const [ownerOptions, setOwnerOptions] = useState<Option[]>([]);
  const [clientOptions, setClientOptions] = useState<Option[]>([]);
  const [exportLoading, setExportLoading] = useState(false);
  const [proposalOptionsForMultiSelect, setProposalOptionsForMultiSelect] =
    useState<Option<string>[]>([]);
  const MIN = 0;
  const MAX = 1000;
  const STEP = 10;

  const getBusinessUserList = async () => {
    const selected_keys = {
      id: true,
      email: true,
      first_name: true,
      last_name: true,
    };
    customfetch("userList", () =>
      apiGet<any>(`/users/list?selected_keys=${JSON.stringify(selected_keys)}`)
        .then((r) => r.data)
        .catch((err) => {
          console.log("error in getting user list", err);
        }),
    );
  };

  const getProposalList = async () => {
    customfetch("dealProposalList", () =>
      apiGet<any>(`/proposal/list?page=1&limit=500&status=All`)
        .then((r) => r.data)
        .catch((err) => {
          console.log("error in getting proposal list", err);
        }),
    );
  };

  const getClientList = async () => {
    customfetch("clientList", () =>
      apiGet<any>("/clients/list")
        .then((r) => r.data)
        
        .catch((err) => {
          console.log("error in getting client list", err);
        }),
    );
  };

  const apiStatusToStatus: Record<string, Status> = {
    NEW_LEAD: "New Lead",
    PROSPECTING: "Prospecting",
    QUALIFIED: "Qualified",
    PROPOSAL_SENT: "Proposal Sent",
    NEGOTIATING: "Negotiating",
    WON: "Won",
    CLOSED_WON: "Won",
    LOST: "Lost",
  };

  const kanbanDeals: Deal[] = useMemo(() => {
    const data = DealsList?.data;
    if (!data) return [];
    let flat: ApiDeal[];
    if (Array.isArray(data)) {
      flat = data;
    } else {
      flat = Object.values(data).flatMap(
        (v: any) => v?.items || (Array.isArray(v) ? v : []),
      ) as ApiDeal[];
    }
    return flat.map(mapApiDealToDeal);
  }, [DealsList?.data]);

  const forecastValuesByStatus = useMemo(() => {
    const data = DealsList?.data;
    if (!data || Array.isArray(data)) return {};
    const result: Record<Status, number> = {
      "New Lead": 0,
      Prospecting: 0,
      Qualified: 0,
      "Proposal Sent": 0,
      Negotiating: 0,
      Won: 0,
      Lost: 0,
    };
    Object.entries(data).forEach(([apiStatus, col]: [string, any]) => {
      const status = apiStatusToStatus[apiStatus];
      if (status && col?.forecast_value != null) {
        result[status] = Number(col.forecast_value);
      }
    });
    return result;
  }, [DealsList?.data]);

  const hasTableData =
    Array.isArray(tableList?.data) && tableList.data.length > 0;
  const hasKanbanData = kanbanDeals.length > 0;

  const isCurrentViewLoading =
    view === "table" ? tableList.loading : DealsList.loading;

  const hasData = view === "table" ? hasTableData : hasKanbanData;

  const showTableOrKanban = hasData || isFilterLoading || isCurrentViewLoading;

  useEffect(() => {
    if (openDealDrawer) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }, [openDealDrawer]);

  useEffect(() => {
    getBusinessUserList();
    getProposalList();
    getClientList();
  }, []);

  const userListCache = cache["userList"];
  const clientListCache = cache["clientList"];
  const proposalListCache = cache["dealProposalList"];

  useEffect(() => {
    if (userListCache?.data?.data?.length > 0) {
      const options = userListCache.data.data.map((user: any) => ({
        label:
          `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
          user.email ||
          String(user.id),
        value: String(user.id),
      }));
      setOwnerOptions(options);
    }
  }, [userListCache]);

  const clientMap = useMemo(() => {
    const data = clientListCache?.data?.data ?? clientListCache?.data;
    const list = Array.isArray(data) ? data : [];
    const map: Record<
      string,
      {
        client_name: string;
        client_contacts?: any[];
        company_information?: any;
      }
    > = {};
    list.forEach((client: any) => {
      map[String(client.id)] = {
        client_name: client.client_name,
        client_contacts: client.client_contacts,
        company_information: client.company_information,
      };
    });
    return map;
  }, [clientListCache]);

  useEffect(() => {
    const data = clientListCache?.data?.data ?? clientListCache?.data;
    const list = Array.isArray(data) ? data : [];
    if (list.length > 0) {
      const options = list.map((client: any) => ({
        label: client.client_name || `Client ${client.id}`,
        value: String(client.id),
      }));
      setClientOptions(options);
    }
  }, [clientListCache]);

  useEffect(() => {
    const data = proposalListCache?.data?.data ?? proposalListCache?.data;
    const list = Array.isArray(data) ? data : [];
    if (list.length > 0) {
      const options = list.map((p: any) => ({
        label: p.proposal_name || `Proposal ${p.id}`,
        value: String(p.id),
      }));
      setProposalOptionsForMultiSelect(options);
    }
  }, [proposalListCache]);

  const fetchDealsKanbanList = async (append = false) => {
    const page = append ? kanbanPagination.page : 1;
    if (append) setKanbanLoadingMore(true);
    else setDealsList((prev: any) => ({ ...prev, loading: true, error: null }));
    const filterParams = buildFilterParams();
    const url = `/deal/kanban/list?page=${page}&limit=${
      kanbanPagination.limit
    }${filterParams ? `&${filterParams}` : ""}`;
    await apiGet<any>(url)
      .then((res) => {
        const data = res?.data?.data ?? res?.data ?? [];
        const paginationRes = res?.data?.pagination;
        const isArray = Array.isArray(data);
        setDealsList((prev: any) => ({
          data: append && isArray ? [...(prev.data || []), ...data] : data,
          loading: false,
          error: null,
        }));
        if (paginationRes) {
          setKanbanPagination((prev) => ({
            page: paginationRes.currentPage ?? prev.page,
            limit: paginationRes.limit ?? prev.limit,
            totalPage: paginationRes.totalPage ?? prev.totalPage,
            hasMore:
              (paginationRes.currentPage ?? 1) < (paginationRes.totalPage ?? 1),
          }));
        } else {
          setKanbanPagination((prev) => ({ ...prev, hasMore: false }));
        }
      })
      .catch((err) => {
        setDealsList({ data: [], loading: false, error: err });
      })
      .finally(() => setKanbanLoadingMore(false));
  };

  const loadMoreKanban = () => {
    if (DealsList?.loading || kanbanLoadingMore || !kanbanPagination.hasMore)
      return;
    setKanbanPagination((prev) => ({ ...prev, page: prev.page + 1 }));
  };

  const buildFilterParams = () => {
    const params = new URLSearchParams();
    if (searchTerm?.trim()) params.set("search_term", searchTerm.trim());
    if (selectedStatuses?.length)
      params.set(
        "status",
        selectedStatuses.map((s) => statusToApiMap[s] || s).join(","),
      );
    if (selectedPriority)
      params.set(
        "priority",
        priorityToApiMap[selectedPriority] || selectedPriority,
      );
    if (
      minValue != null &&
      maxValue != null &&
      (minValue > 0 || maxValue < 1000)
    ) {
      params.set("min_value_range", String(minValue));
      params.set("max_value_range", String(maxValue));
    }
    if (recentActivity) params.set("recent_activity", recentActivity);
    if (selectedProposal) params.set("proposal_id", selectedProposal);
    return params.toString();
  };

  const fetchDealsTableList = async () => {
    setTableList((prev: any) => ({ ...prev, loading: true, error: null }));
    const filterParams = buildFilterParams();
    const url = `/deal/table/list?page=${pagination.page}&limit=${
      pagination.limit
    }${filterParams ? `&${filterParams}` : ""}`;
    await apiGet<any>(url)
      .then((res) => {
        const data = res?.data?.data ?? res?.data ?? [];
        const paginationRes = res?.data?.pagination;
        if (paginationRes) {
          setPagination((prev) => ({
            ...prev,
            page: paginationRes.currentPage ?? prev.page,
            totalPage: paginationRes.totalPage ?? prev.totalPage,
          }));
        }
        setTableList({
          data: Array.isArray(data) ? data : [],
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        setTableList({ data: [], loading: false, error: err });
      });
  };

  useEffect(() => {
    if (!filterTriggeredByUser.current) return;

    setIsFilterLoading(true);

    const fetch =
      view === "kanban" ? fetchDealsKanbanList(false) : fetchDealsTableList();

    Promise.resolve(fetch).finally(() => {
      setIsFilterLoading(false);
      filterTriggeredByUser.current = false;
    });
  }, [filterVersion]);

  useEffect(() => {
    if (view === "kanban") {
      fetchDealsKanbanList(kanbanPagination.page > 1);
    }
  }, [view, kanbanPagination.page]);

  useEffect(() => {
    if (view === "table") {
      fetchDealsTableList();
    }
  }, [view, pagination.page, pagination.limit]);

  const handlePageChange = (data: any) => {
    setPagination({ ...pagination, page: data?.page || 1 });
  };

  const openNewDealDrawer = () => {
    setSelectedDeal(null);
    setDealForm(initialDealForm);
    setOpenDealDrawer(true);
    setDrawerView("New_Client");
    setMode("add");
  };

  const handleAddDealFromColumn = (status: Status) => {
    setDealForm({
      ...initialDealForm,
      status,
    });
    setOpenDealDrawer(true);
  };

  const handleEditDeal = (deal: Deal | ApiDeal) => {
    setSelectedDeal(null);
    const isApiDeal = "deal_name" in deal;
    const rawDeal = isApiDeal
      ? (deal as ApiDeal)
      : selectedDealRaw ?? getRawDealFromId(String((deal as Deal).id));
    const form = rawDeal
      ? mapApiDealToDealForm(rawDeal)
      : {
          ...initialDealForm,
          ...deal,
          deal_id: String((deal as Deal).id),
          priority: toDealFormPriority(
            (deal as Deal).priority ?? (deal as ApiDeal).priority,
          ),
        };
    setDealForm(form);
    if (rawDeal?.client_id || form.clientId) {
      setDrawerView("Saved_Client");
    } else {
      setDrawerView("New_Client");
    }
    setMode("edit");
    setOpenDealDrawer(true);
  };

  const handleDeleteDeal = async (dealId: string) => {
    try {
      const res = await apiDelete<any>(`/deal?deal_id=${dealId}`);
      if (!res?.data?.success) {
        throw new Error(res?.data?.message || "Failed to delete deal");
      }
      toast.push({ message: "Deal deleted successfully", type: "success" });
      if (view === "table") fetchDealsTableList();
      else {
        setKanbanPagination((prev) => ({ ...prev, page: 1, hasMore: true }));
        fetchDealsKanbanList(false);
      }
    } catch (err: any) {
      toast.push({
        message: err?.message || "Failed to delete deal",
        type: "error",
      });
    }
  };

  const [saveLoading, setSaveLoading] = useState(false);

  const buildDealUpdatePayloadFromRaw = (
    rawDeal: ApiDeal,
    newProposalIds: string[],
  ): Record<string, any> => {
    const projectedDate = rawDeal.projected_close_date
      ? new Date(rawDeal.projected_close_date)
      : new Date();
    const dealOwner = rawDeal.deal_owner as { id?: string } | undefined;
    return {
      deal_id: rawDeal.id,
      client_id: rawDeal.client_id || "",
      client_type: rawDeal.client_type === "EXISTING" ? "existing" : "new",
      contact_name: rawDeal.contact_name || "",
      company_name: rawDeal.company_name || undefined,
      contact_email: rawDeal.contact_email || "",
      contact_phone: rawDeal.contact_phone || "",
      contact_phone_code: rawDeal.contact_phone_code || "+61",
      proposal_ids: newProposalIds,
      deal_name: rawDeal.deal_name || "",
      deal_status: rawDeal.deal_status || "NEW_LEAD",
      deal_owner_id: rawDeal.deal_owner_id || dealOwner?.id || "",
      deal_value: String(rawDeal.deal_value ?? 0),
      projected_close_date: projectedDate.toISOString().split("T")[0],
      priority: rawDeal.priority || "MEDIUM",
      note_text: (rawDeal as any).note_text ?? "",
    };
  };

  const buildDealPayload = (isCreate: boolean): Record<string, any> | null => {
    const clientType = drawerView === "New_Client" ? "new" : "existing";
    if (clientType === "existing" && !dealForm.clientId) {
      toast.push({ message: "Please select a client", type: "error" });
      return null;
    }
    if (!dealForm.dealName?.trim()) {
      toast.push({ message: "Deal name is required", type: "error" });
      return null;
    }
    if (!dealForm.status) {
      toast.push({ message: "Status is required", type: "error" });
      return null;
    }
    if (!dealForm.ownerId) {
      toast.push({ message: "Deal owner is required", type: "error" });
      return null;
    }
    if (
      clientType === "new" &&
      (!dealForm.contactName?.trim() ||
        !dealForm.email?.trim() ||
        !dealForm.phone?.trim())
    ) {
      toast.push({
        message: "Contact name, email and phone are required for new client",
        type: "error",
      });
      return null;
    }
    if (!dealForm.proposal?.length) {
      toast.push({
        message: "At least one proposal is required",
        type: "error",
      });
      return null;
    }
    const projectedDate = dealForm.projectedCloseDate
      ? dealForm.projectedCloseDate instanceof Date
        ? dealForm.projectedCloseDate
        : new Date(dealForm.projectedCloseDate)
      : new Date();
    const payload: Record<string, any> = {
      client_id: dealForm.clientId || "",
      client_type: clientType,
      contact_name: dealForm.contactName || "",
      company_name: dealForm.company || undefined,
      contact_email: dealForm.email || "",
      contact_phone: dealForm.phone || "",
      contact_phone_code: dealForm.contactCountryCode || "+61",
      proposal_ids: dealForm.proposal || [],
      deal_name: dealForm.dealName.trim(),
      deal_status: statusToApiMap[dealForm.status as Status] || dealForm.status,
      deal_owner_id: dealForm.ownerId,
      deal_value: String(dealForm.value ?? 0),
      projected_close_date: projectedDate.toISOString().split("T")[0],
      priority: dealForm.priority
        ? priorityToApiMap[dealForm.priority as Priority] || dealForm.priority
        : "MEDIUM",
      note_text: dealForm.notes?.html || dealForm.notes?.json || "",
    };
    if (!isCreate && dealForm.deal_id) {
      payload.deal_id = dealForm.deal_id;
    }
    return payload;
  };

  const sendDealWithFile = async (
    payload: Record<string, any>,
    method: "POST" | "PUT",
  ) => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (key === "proposal_ids") {
        const ids = Array.isArray(value)
          ? value
          : value != null && value !== ""
          ? [value]
          : [];
        ids.forEach((id) => formData.append("proposal_ids", id));
      } else if (Array.isArray(value)) {
        formData.append(key, JSON.stringify(value));
      } else if (value != null && value !== "") {
        formData.append(key, String(value));
      }
    });
    formData.append("files", dealForm.attachDocs!);
    const token =
      Cookies.get("__session") ||
      Cookies.get("__org_session") ||
      Cookies.get("clerk_session");
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/deal`,
      {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      },
    );
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(
        data.message ||
          `Failed to ${method === "POST" ? "create" : "update"} deal`,
      );
    }
    return data;
  };

  const handleSaveDeal = async () => {
    const isCreate = mode === "add";
    const payload = buildDealPayload(isCreate);
    if (!payload) return;

    setSaveLoading(true);
    try {
      const hasFile = dealForm.attachDocs && dealForm.attachDocs.size > 0;
      if (hasFile) {
        await sendDealWithFile(payload, isCreate ? "POST" : "PUT");
      } else {
        if (isCreate) {
          const res = await apiPost<any>("/deal", payload);
          if (!res?.data?.success) {
            throw new Error(res?.data?.message || "Failed to create deal");
          }
        } else {
          const res = await apiPut<any>("/deal", payload);
          if (!res?.data?.success) {
            throw new Error(res?.data?.message || "Failed to update deal");
          }
        }
      }
      setOpenDealDrawer(false);
      setDealForm(initialDealForm);
      toast.push({
        message: isCreate
          ? "Deal has been successfully created."
          : "Deal has been successfully updated.",
        type: "success",
      });
      if (view === "table") fetchDealsTableList();
      else {
        setKanbanPagination((prev) => ({ ...prev, page: 1, hasMore: true }));
        fetchDealsKanbanList(false);
      }
    } catch (err: any) {
      toast.push({
        message:
          err?.message ||
          (isCreate ? "Failed to create deal" : "Failed to update deal"),
        type: "error",
      });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCancelDeal = () => {
    console.log("Cancel Deals");
    setOpenDealDrawer(false);
  };

  const getRawDealFromId = (id: string): ApiDeal | null => {
    if (view === "table" && tableList?.data?.length) {
      const found = (tableList.data as ApiDeal[]).find((d) => d.id === id);
      if (found) return found;
    }
    const data = DealsList?.data;
    if (!data) return null;
    let flat: ApiDeal[];
    if (Array.isArray(data)) {
      flat = data;
    } else {
      flat = Object.values(data).flatMap(
        (v: any) => v?.items || (Array.isArray(v) ? v : []),
      ) as ApiDeal[];
    }
    return flat.find((d) => d.id === id) || null;
  };

  const handleDealClick = (
    deal: Deal | ApiDeal,
    tab: DrawerTab = "contact",
  ) => {
    setOpenDealDrawer(false);
    const isApiDeal = "deal_name" in deal;
    const mappedDeal = isApiDeal ? mapApiDealToDeal(deal as ApiDeal) : deal;
    const raw = isApiDeal
      ? (deal as ApiDeal)
      : getRawDealFromId(String((deal as Deal).id));
    setSelectedDeal(mappedDeal);
    setSelectedDealRaw(raw);
    setActiveDrawerTab(tab);
  };

  const handleDealUpdate = (updatedDeal: Deal) => {
    setSelectedDeal(updatedDeal);
    if (view === "table") fetchDealsTableList();
    else {
      setKanbanPagination((prev) => ({ ...prev, page: 1, hasMore: true }));
      fetchDealsKanbanList(false);
    }
  };

  const handleAttachProposals = async (
    dealId: string,
    proposalIds: string[],
    rawDealFromDrawer?: ApiDeal,
  ) => {
    const raw =
      rawDealFromDrawer ?? selectedDealRaw ?? getRawDealFromId(dealId);
    if (!raw) {
      toast.push({ message: "Deal data not found", type: "error" });
      return;
    }
    const payload = buildDealUpdatePayloadFromRaw(raw, proposalIds);
    const res = await apiPut<any>("/deal", payload);
    if (!res?.data?.success) {
      throw new Error(res?.data?.message || "Failed to attach proposal");
    }
    const newProposalNames = proposalIds
      .map(
        (id) =>
          proposalOptionsForMultiSelect.find((p) => p.value === id)?.label,
      )
      .filter(Boolean) as string[];
    const updatedRaw = { ...raw, proposal_ids: proposalIds };
    setSelectedDealRaw(updatedRaw);
    setSelectedDeal((prev) =>
      prev ? { ...prev, proposal: newProposalNames } : prev,
    );
    if (view === "table") fetchDealsTableList();
    else {
      setKanbanPagination((prev) => ({ ...prev, page: 1, hasMore: true }));
      fetchDealsKanbanList(false);
    }
  };

  const handleDealMove = async (
    dealId: string,
    newStatus: Status,
    _oldStatus: Status,
  ) => {
    setIsStatusUpdating(true);
    setUpdatingDealId(dealId);
    try {
      const apiStatus = statusToApiMap[newStatus];
      await apiPost<any>("/deal/status", {
        deal_id: dealId,
        status: apiStatus,
      });
      toast.push({
        message: "Deal status updated successfully",
        type: "success",
      });
      setKanbanPagination((prev) => ({ ...prev, page: 1, hasMore: true }));
      await fetchDealsKanbanList(false);
    } catch (err: any) {
      toast.push({
        message: err?.message || "Failed to update deal status",
        type: "error",
      });
    } finally {
      setIsStatusUpdating(false);
      setUpdatingDealId(null);
    }
  };

  const handleDealDelete = async (dealId: string) => {
    try {
      const res = await apiDelete<any>(`/deal?deal_id=${dealId}`);
      if (!res?.data?.success) {
        throw new Error(res?.data?.message || "Failed to delete deal");
      }
      setSelectedDeal(null);
      setSelectedDealRaw(null);
      toast.push({ message: "Deal deleted successfully", type: "success" });
      if (view === "table") fetchDealsTableList();
      else {
        setKanbanPagination((prev) => ({ ...prev, page: 1, hasMore: true }));
        fetchDealsKanbanList(false);
      }
    } catch (err: any) {
      toast.push({
        message: err?.message || "Failed to delete deal",
        type: "error",
      });
    }
  };

  const resetFilters = () => {
    filterTriggeredByUser.current = true;
    setSelectedStatuses([]);
    setSelectedPriority(null);
    setRecentActivity("");
    setSelectedProposal("");
    setMinValue(0);
    setMaxValue(560);
    setSearchTerm("");
    setOpenFilter(false);
    setKanbanPagination((prev) => ({ ...prev, page: 1, hasMore: true }));
    setPagination((prev) => ({ ...prev, page: 1 }));
    setFilterVersion((v) => v + 1);
  };

  const applyFilters = () => {
    filterTriggeredByUser.current = true;
    setOpenFilter(false);
    setKanbanPagination((prev) => ({ ...prev, page: 1, hasMore: true }));
    setPagination((prev) => ({ ...prev, page: 1 }));
    setFilterVersion((v) => v + 1);
  };

  const convertDealsToCSV = (data: any[]) => {
    if (!data.length) return "";

    const headerRow = DEAL_EXPORT_HEADERS.map((h) => `"${h.label}"`).join(",");

    const rows = data.map((item) =>
      DEAL_EXPORT_HEADERS.map((h) => {
        let value = "";

        switch (h.key) {
          case "client":
            value = item.company_name || item.contact_name || "";
            break;

          case "proposal":
            value =
              item.proposals?.map((p: any) => p.proposal_name).join(" | ") ||
              "";
            break;

          case "deal_owner":
            value = item.deal_owner
              ? `${item.deal_owner.first_name} ${item.deal_owner.last_name}`
              : "";
            break;

          default:
            value = item[h.key] ?? "";
        }

        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(","),
    );

    return [headerRow, ...rows].join("\n");
  };

  const downloadCSV = (csv: string, fileName: string) => {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportDeals = async () => {
    setExportLoading(true);

    try {
      const filterParams = buildFilterParams();

      const endpoint =
        view === "kanban" ? "/deal/kanban/list" : "/deal/table/list";

      const res = await apiGet<any>(
        `${endpoint}?is_export=true${filterParams ? `&${filterParams}` : ""}`,
      );

      let data = res?.data?.data || res?.data || [];

      if (view === "kanban" && !Array.isArray(data)) {
        data = Object.values(data).flatMap((v: any) => v?.items || []);
      }

      if (!data.length) {
        toast.push({ message: "No deals to export", type: "error" });
        return;
      }

      const csv = convertDealsToCSV(data);

      downloadCSV(
        csv,
        `deal_${view}_list_${format(new Date(), "yyyy-MM-dd_HH-mm")}.csv`,
      );

      toast.push({ message: "Deals exported successfully", type: "success" });
    } catch (err: any) {
      toast.push({
        message: err?.message || "Failed to export deals",
        type: "error",
      });
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen h-screen w-full max-w-full min-w-0 flex flex-col overflow-y-auto overflow-x-hidden md:overflow-hidden">
        <div className="py-3 px-6 sm:px-10 flex sm:flex-row flex-col justify-between items-center w-full min-w-0">
          <div className="flex flex-col gap-2 sm:auto w-full">
            <Label className="font-[500] text-lg ">Deals</Label>
            <span className="text-[#525866] text-[14px]">
              Track, manage, and convert your proposals into active clients.
            </span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto mt-3 sm:mt-0">
            <Button
              disabled={exportLoading}
              onClick={exportDeals}
              variant="outline"
              className="w-full sm:w-auto justify-center group border-[#E2E4E9] text-[#525866]
                            hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
            >
              {exportLoading ? (
                <Loader2 className="mr-1 animate-spin" size={14} />
              ) : (
                <ExportIcon
                  size={14}
                  className="fill-[#525866] group-hover:fill-[#375DFB]"
                />
              )}
              {exportLoading ? "Exporting..." : "Export"}
            </Button>

            <Button
              onClick={() => openNewDealDrawer()}
              variant="primary"
              className="w-full sm:w-auto justify-center flex gap-2 items-center bg-[#375DFB]
                            hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7] text-white text-sm"
            >
              <Plus size={14} />
              New Deals
            </Button>
          </div>
        </div>
        <div className="py-3 px-6 sm:px-10 flex sm:flex-row flex-col gap-4 justify-between items-center w-full min-w-0">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              className="flex sm:flex-col justify-between gap-1 border border-[#E5E5E5] p-4 w-full rounded-2xl"
            >
              <Label className="font-[500] text-[14px] ">{tab.label}</Label>
              <span className="font-[600] sm:text-[26px] text-[16px]">
                ${tab.value}
              </span>
            </div>
          ))}
        </div>
        <div className="py-3 px-6 sm:px-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full min-w-0">
          <div className="relative w-full sm:max-w-96">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
            />
            <Input
              placeholder="Search Deals"
              className="w-full pl-10 bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") applyFilters();
              }}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-2 w-full sm:w-auto">
            <div className="flex w-full sm:w-auto">
              <Button
                onClick={() => setView("kanban")}
                variant="outline"
                className={`w-1/2 sm:w-auto rounded-l-xl rounded-r-none justify-center border-[#E2E4E9]
                                     ${
                                       view === "kanban"
                                         ? "bg-white text-[#0A0A0A] border-[#E5E5E5] shadow-[0px_1px_2px_0px_#5258660F]"
                                         : "bg-[#F2F3F9] text-[#525866] hover:bg-white hover:border-[#375DFB] hover:text-[#375DFB]"
                                     }`}
              >
                <span className="truncate">Kanban Board</span>
              </Button>

              <Button
                onClick={() => setView("table")}
                variant="outline"
                className={`w-1/2 sm:w-auto rounded-r-xl rounded-l-none justify-center border-[#E2E4E9]
                                    ${
                                      view === "table"
                                        ? "bg-white text-[#0A0A0A] border-[#E5E5E5] shadow-[0px_1px_2px_0px_#5258660F]"
                                        : "bg-[#F5F5F5] text-[#525866] hover:bg-white hover:border-[#375DFB] hover:text-[#375DFB]"
                                    }`}
              >
                <span className="truncate">Table List</span>
              </Button>
            </div>

            <div className="flex w-auto gap-2">
              {view === "table" && (
                <div className="flex gap-2 w-full">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="secondary"
                        className="w-auto xs:w-auto border border-[#E5E5E5] bg-white flex items-center justify-center xs:justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <SortAsc size={16} />
                          <span className="hidden lg:inline truncate">
                            Sort by
                          </span>
                        </div>
                        <ChevronDown
                          size={16}
                          className="hidden xs:block lg:inline "
                        />
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                      align="end"
                      className="w-[220px] border-[#E2E4E9] max-w-[calc(100vw-2rem)]"
                    >
                      {sortOptions.map((item) => {
                        const isActive = selectedSort === item.value;

                        return (
                          <DropdownMenuItem
                            key={item.value}
                            onClick={() => setSelectedSort(item.value)}
                            className={`px-4 py-3 rounded-md cursor-pointer text-[14px]
                                                        ${
                                                          isActive
                                                            ? "bg-[#EBF1FF]"
                                                            : "text-[#525866] hover:bg-[#EEF2FF] hover:text-[#375DFB]"
                                                        }`}
                          >
                            {item.label}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button
                    variant="secondary"
                    className="w-full xs:w-auto border border-[#E5E5E5] bg-white flex gap-2 justify-center"
                  >
                    <Grid size={16} />
                    <span className="sm:hidden lg:inline truncate">
                      Custom Column
                    </span>
                  </Button>
                </div>
              )}

              <DropdownMenu open={openFilter} onOpenChange={setOpenFilter}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    className="w-full xs:w-auto border border-[#E5E5E5] bg-white flex gap-2 justify-center"
                  >
                    <ListFilter size={16} />
                    <span className="inline sm:hidden lg:inline truncate">
                      Filter
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  collisionPadding={12}
                  className="flex flex-col max-w-80 md:w-auto rounded-xl border border-[#E2E4E9] overflow-hidden "
                >
                  <div className="flex items-center justify-between px-4 py-3">
                    <Label className="text-[16px] font-medium">Filter</Label>
                    <button className="p-1 rounded-md hover:bg-gray-100">
                      <X
                        size={20}
                        className="text-[#525866]"
                        onClick={() => setOpenFilter(false)}
                      />
                    </button>
                  </div>

                  <DropdownMenuSeparator />

                  <div className="px-4 py-2 space-y-4 max-h-[230px] overflow-y-auto">
                    <div className="space-y-2">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Status</Label>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#E2E4E9] bg-white text-sm"
                            >
                              <span className="truncate text-[#868C98]">
                                {selectedStatuses.length > 0
                                  ? statusOptions
                                      .filter((x) =>
                                        selectedStatuses.includes(x.value),
                                      )
                                      .map((x) => x.label)
                                      .join(", ")
                                  : "Select Status"}
                              </span>
                              <ChevronDown
                                size={16}
                                className="text-[#525866]"
                              />
                            </button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent
                            align="center"
                            className="min-w-[250px] sm:w-full border-[#E2E4E9] rounded-2xl"
                          >
                            {statusOptions.map((item) => {
                              const isChecked = selectedStatuses.includes(
                                item.value,
                              );

                              return (
                                <div
                                  key={item.value}
                                  onClick={() => {
                                    setSelectedStatuses((prev) =>
                                      prev.includes(item.value)
                                        ? prev.filter((v) => v !== item.value)
                                        : [...prev, item.value],
                                    );
                                  }}
                                  className={`flex items-center justify-between px-3 py-2 rounded-md cursor-pointer text-sm
                                                                    ${
                                                                      isChecked
                                                                        ? "bg-[#EEF2FF] text-[#375DFB]"
                                                                        : "hover:bg-[#F2F3F9] text-[#0A0A0A]"
                                                                    }`}
                                >
                                  <span>{item.label}</span>

                                  <span
                                    className={`h-5 w-5 rounded-md border flex items-center justify-center
                                                                        ${
                                                                          isChecked
                                                                            ? "border-[#375DFB] bg-[#375DFB] text-white"
                                                                            : "border-[#D0D5DD] bg-white text-transparent"
                                                                        }`}
                                  >
                                    <Check size={14} />
                                  </span>
                                </div>
                              );
                            })}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Priority</Label>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#E2E4E9] bg-white text-sm">
                            <span className="inline-flex items-center gap-2">
                              {selectedPriority ? (
                                <span
                                  className={`flex items-center gap-1 px-2 py-1 rounded-[6px] text-[12px] font-medium
                                                                    ${
                                                                      selectedPriority ===
                                                                      "Low"
                                                                        ? "bg-[#C2D6FF] text-[#162664]"
                                                                        : selectedPriority ===
                                                                          "Medium"
                                                                        ? "bg-[#FFDAC2] text-[#6E330C]"
                                                                        : "bg-[#F8C9D2] text-[#710E21]"
                                                                    }`}
                                >
                                  <Dot
                                    size={16}
                                    className={`w-4 h-4
                                                                        ${
                                                                          selectedPriority ===
                                                                          "Low"
                                                                            ? "text-[#162664]"
                                                                            : selectedPriority ===
                                                                              "Medium"
                                                                            ? "text-[#6E330C]"
                                                                            : "text-[#710E21]"
                                                                        }`}
                                  />
                                  {
                                    priorityOptions.find(
                                      (p) => p.value === selectedPriority,
                                    )?.label
                                  }
                                </span>
                              ) : (
                                <span className="px-3 py-1 text-[12px] font-medium text-[#868C98]">
                                  Choose Priority
                                </span>
                              )}
                            </span>
                            <ChevronDown size={16} className="text-[#525866]" />
                          </button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                          align="center"
                          className="min-w-[250px] sm:w-full border-[#E2E4E9] rounded-2xl"
                        >
                          {priorityOptions.map((item) => {
                            const isChecked = selectedPriority === item.value;
                            return (
                              <div
                                key={item.value}
                                onClick={() => setSelectedPriority(item.value)}
                                className={`flex items-center justify-between px-3 py-2 rounded-md cursor-pointer`}
                              >
                                <div
                                  className={`flex items-center justify-center ${
                                    item.value === "Low"
                                      ? "bg-[#C2D6FF] text-[#162664]"
                                      : item.value === "Medium"
                                      ? "bg-[#FFDAC2] text-[#6E330C]"
                                      : "bg-[#F8C9D2] text-[#710E21]"
                                  } px-2 py-1 rounded-[6px]`}
                                >
                                  <Dot
                                    size={16}
                                    className={`${
                                      item.value === "Low"
                                        ? "text-[#162664]"
                                        : item.value === "Medium"
                                        ? "text-[#6E330C]"
                                        : "text-[#710E21]"
                                    } w-4 h-4`}
                                  />
                                  <span className="text-[12px]">
                                    {item.label}
                                  </span>
                                </div>
                                <span
                                  className={`h-5 w-5 rounded-md border flex items-center justify-center
                                                                    ${
                                                                      isChecked
                                                                        ? "border-[#375DFB] bg-[#375DFB] text-white"
                                                                        : "border-[#D0D5DD] bg-white text-transparent"
                                                                    }`}
                                >
                                  <Check size={14} />
                                </span>
                              </div>
                            );
                          })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Value Range</Label>

                      <div className="flex items-center">
                        <div className="flex flex-1 min-w-0 items-center gap-2 px-3 py-2 rounded-lg border border-[#E2E4E9] bg-white">
                          <span className="text-[#525866] text-sm">$</span>
                          <Input
                            type="number"
                            readOnly
                            value={minValue}
                            onChange={(e) =>
                              setMinValue(Number(e.target.value))
                            }
                            className="pointer-events-none border-0 p-0 h-auto w-full bg-transparent outline-none focus:outline-none focus:ring-0 focus-visible:ring-0 shadow-none"
                          />
                        </div>

                        <span className="text-[#525866]">—</span>

                        <div className="flex flex-1 min-w-0 items-center gap-2 px-3 py-2 rounded-lg border border-[#E2E4E9] bg-white">
                          <span className="text-[#525866] text-sm">$</span>
                          <Input
                            type="number"
                            readOnly
                            value={maxValue}
                            onChange={(e) =>
                              setMaxValue(Number(e.target.value))
                            }
                            className="pointer-events-none border-0 p-0 h-auto w-full bg-transparent outline-none focus:outline-none focus:ring-0 focus-visible:ring-0 shadow-none"
                          />
                        </div>
                      </div>

                      <div className="pt-3">
                        <div className="relative w-full h-6">
                          <div className="absolute top-1/2 -translate-y-1/2 w-full h-[6px] rounded-full bg-[#E6E8F0]" />

                          <div
                            className="absolute top-1/2 -translate-y-1/2 h-[6px] rounded-full bg-[#375DFB]"
                            style={{
                              left: `${(minValue / MAX) * 100}%`,
                              width: `${((maxValue - minValue) / MAX) * 100}%`,
                            }}
                          />

                          <input
                            type="range"
                            min={MIN}
                            max={MAX}
                            step={STEP}
                            value={minValue}
                            onChange={(e) => {
                              const value = Number(e.target.value);
                              setMinValue(value > maxValue ? maxValue : value);
                            }}
                            className="absolute w-full h-6 appearance-none bg-transparent pointer-events-auto"
                          />

                          <input
                            type="range"
                            min={MIN}
                            max={MAX}
                            step={STEP}
                            value={maxValue}
                            onChange={(e) => {
                              const value = Number(e.target.value);
                              setMaxValue(value < minValue ? minValue : value);
                            }}
                            className="absolute w-full h-6 appearance-none bg-transparent pointer-events-auto"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Recent Activity
                      </Label>
                      <SearchableSelect
                        options={recentActivityOptions}
                        value={recentActivity}
                        onValueChange={setRecentActivity}
                        placeholder="Choose Time"
                        selectClassName="w-full"
                        showAsDropdown={true}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Proposal</Label>
                      <SearchableSelect
                        options={proposalOptionsForMultiSelect}
                        value={selectedProposal}
                        onValueChange={setSelectedProposal}
                        placeholder="Select Proposal"
                        selectClassName="w-full"
                        showAsDropdown={true}
                      />
                    </div>
                  </div>

                  <DropdownMenuSeparator />

                  <div className="p-4 flex gap-3">
                    <Button
                      variant="outline"
                      className="w-1/2 border-[#E2E4E9] bg-white"
                      onClick={resetFilters}
                    >
                      Reset Filter
                    </Button>

                    <Button
                      variant="primary"
                      className="w-1/2 bg-[#375DFB] hover:bg-[#2d4ed7]"
                      onClick={applyFilters}
                    >
                      Apply Filter
                    </Button>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0 px-6 sm:px-8 py-3 flex flex-col sm:min-h-0 overflow-hidden relative">
          {(isFilterLoading ||
            (view === "table" ? tableList.loading : DealsList.loading)) && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-white/60 backdrop-blur-[2px]">
              <div className="flex flex-col items-center gap-3">
                <div className="h-10 w-10 rounded-full border-4 border-[#375DFB] border-t-transparent animate-spin" />
                <span className="text-sm text-[#525866]">
                  {isFilterLoading
                    ? "Applying filters…"
                    : `Loading ${view === "table" ? "table" : "kanban"} view…`}
                </span>
              </div>
            </div>
          )}
          {showTableOrKanban ? (
            view === "table" ? (
              <div className="bg-[#F2F3F9] rounded-[22px] p-4 flex flex-col overflow-y-auto ">
                <div className="w-full sm:flex-1 sm:min-h-0 sm:overflow-y-auto ">
                  <DealsTable
                    data={tableList?.data ?? []}
                    loading={tableList?.loading}
                    pagination={pagination}
                    handlePageChange={handlePageChange}
                    onEditDeal={handleEditDeal}
                    onDeleteDeal={handleDeleteDeal}
                    onDealClick={handleDealClick}
                  />
                </div>
              </div>
            ) : (
              <div className="w-full min-w-0 flex-1 flex flex-col min-h-0 overflow-hidden">
                <div className="w-full min-w-0 flex-1 min-h-0 overflow-x-auto overflow-y-hidden">
                  <KanbanBoard
                   mode="deal"
                    deals={kanbanDeals}
                    forecastValuesByStatus={forecastValuesByStatus}
                    onDealMove={handleDealMove}
                    onAddDeal={handleAddDealFromColumn}
                    onDealClick={handleDealClick}
                    isStatusUpdating={isStatusUpdating}
                    updatingDealId={updatingDealId}
                    onLoadMore={loadMoreKanban}
                    hasMore={kanbanPagination.hasMore}
                    isLoadingMore={kanbanLoadingMore}
                    enableSearch={false}
                    enableFilters={false}
                    enableViewToggle={false}
                    enableCreateTask={false}
                    style={{
                      showHeader: false,
                      showStats: false,
                    }}
                  />
                </div>
              </div>
            )
          ) : (
            <div className="bg-[#F2F3F9] rounded-[22px] p-4 flex-1 flex justify-center items-center">
              <div className="flex flex-col justify-center items-center text-center max-w-full lg:max-w-lg 2xl:max-w-2xl px-6 ">
                <div>
                  <img
                    src="/assets/components/empty_deal.svg"
                    alt="No Deals"
                    className="mx-auto mb-4"
                  />
                </div>
                <div className="flex flex-col items-center">
                  <Label className="font-medium text-[18px] mb-2">
                    No Deals Yet
                  </Label>
                  <span className="text-[#525866] text-[14px]">
                    Create, send, and track client deals all in one place. Start
                    by adding your first deal to streamline your engagement
                    process.
                  </span>
                </div>
                <Button
                  onClick={() => openNewDealDrawer()}
                  variant="primary"
                  className="mt-6 text-[14px] bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]"
                >
                  <Plus size={16} color="white" />
                  Add Deals
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <AddDealDrawer
        open={openDealDrawer}
        setOpen={setOpenDealDrawer}
        onCancel={handleCancelDeal}
        onSave={handleSaveDeal}
        loading={saveLoading}
        mode={mode}
        drawerView={drawerView}
        setDrawerView={setDrawerView}
        dealForm={dealForm}
        setDealForm={setDealForm}
        clientOptions={clientOptions}
        clientMap={clientMap}
        ownerOptions={ownerOptions}
        statusOptions={statusOptions}
        priorityOptions={priorityOptions}
        proposals={proposalOptionsForMultiSelect}
        calendarOpen={calendarOpen}
        setCalendarOpen={setCalendarOpen}
        uploadStatus={uploadStatus}
        setUploadStatus={setUploadStatus}
        uploadProgress={uploadProgress}
        setUploadProgress={setUploadProgress}
      />
      {selectedDeal && (
        <DealDetailsDrawer
          dealId={String(selectedDeal.id)}
          open={!!selectedDeal}
          setOpen={() => {
            setSelectedDeal(null);
            setSelectedDealRaw(null);
          }}
          onUpdate={handleDealUpdate}
          onDelete={handleDealDelete}
          onEdit={(deal: Deal) => {
            handleEditDeal(deal);
            setSelectedDeal(null);
          }}
          onAttachProposals={handleAttachProposals}
          activeTab={activeDrawerTab}
          proposals={proposalOptionsForMultiSelect}
        />
      )}
    </>
  );
}
