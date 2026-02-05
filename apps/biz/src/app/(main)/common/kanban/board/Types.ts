export type Priority = "Low" | "Medium" | "High";
export type Status =
  | "New Lead"
  | "Prospecting"
  | "Qualified"
  | "Proposal Sent"
  | "Negotiating"
  | "Won"
  | "Lost";
export type ProjectStatus = "NotStarted" | "InProgress" | "OnHold" | "Ended";
export type UploadStatus = "idle" | "uploading" | "success";
export type DrawerTab = "contact" | "files" | "notes" | "activity";
export type Option<T = string> = { label: string; value: T };

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: Date;
}

export interface KanbanItem {
  id: string | number;
  title: string;
  status: string;
  owner?: string;
  client?: string;
  startDate?: Date;
  endDate?: Date;
  progress?: number;
  proposal?: string;
  raw?: unknown;
  
}

export type OtherDoc = {
  originalName: string;
  size: number;
  url: string;
};

export type Deal = {
  id: number | string;
  dealName: string;
  company: string;
  client: string;
  status: Status;
  value: number;
  owner: string;
  proposal: string[];
  otherDocs?: OtherDoc | null;
  priority: Priority;
  contactName: string;
  email: string;
  phone: string;
  projectedCloseDate: Date;
  createdAt: Date;
  updatedAt: Date;
  uploadedAt: string;
  uploadedBy: string;
};

export type Project = {
  id: string;
  title: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  client: {
    name: string;
    avatar: string;
  };
  owner: {
    name: string;
    avatar: string;
  };
  proposal: string;
  progress: number;
};

export interface Column {
  id: Status;
  title: string;
  deals: Deal[];
}

export type DealForm = {
  deal_id?: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  contactCountryCode: string;
  dealName: string;
  status: Status | "";
  proposal: string[];
  clientId: string;
  ownerId: string;
  value: number;
  projectedCloseDate: Date | "";
  priority: Priority | "";
  attachDocs: File | null;
  notes: { json: string; html: string };
};

export const initialDealForm: DealForm = {
  company: "",
  contactName: "",
  contactCountryCode: "+61",
  dealName: "",
  email: "",
  phone: "",
  status: "",
  proposal: [],
  clientId: "",
  ownerId: "",
  value: 0,
  projectedCloseDate: new Date(),
  priority: "",
  attachDocs: null,
  notes: { json: "", html: "" },
};

export type DealDetails = Pick<
  Deal,
  | "dealName"
  | "contactName"
  | "company"
  | "client"
  | "status"
  | "email"
  | "phone"
  | "proposal"
  | "owner"
  | "value"
  | "projectedCloseDate"
  | "priority"
  | "otherDocs"
  | "uploadedAt"
  | "uploadedBy"
>;
