// mockFolders
export const foldersData = [
  {
    id: "folder_1",
    name: "Invoices",
    totalFiles: 12,
  },
  {
    id: "folder_2",
    name: "Tax Reports",
    totalFiles: 8,
  },
  {
    id: "folder_3",
    name: "Compliance",
    totalFiles: 5,
  },
  {
    id: "folder_4",
    name: "Payroll",
    totalFiles: 10,
  },
];

// mockDocuments
export const documents = [
  {
    id: "doc_1",
    name: "BAS Q1 2025 Report.pdf",
    folderId: "folder_1",
    assignedClient: {
      name: "Dianne Russell",
      avatar: "/avatars/dianne.png",
    },
    assignedJob: "BAS",
    status: "Approved",
    uploadedAt: "2025-09-23T04:29:00Z",
    uploadedBy: "Lisa",
    size: "2.4 MB",
    type: "pdf",
  },
  {
    id: "doc_2",
    name: "BAS Q2 2025 Report.pdf",
    folderId: "folder_1",
    assignedClient: {
      name: "Dianne Russell",
      avatar: "/avatars/dianne.png",
    },
    assignedJob: "BAS",
    status: "Approved",
    uploadedAt: "2025-09-23T04:29:00Z",
    uploadedBy: "Lisa",
    size: "2.1 MB",
    type: "pdf",
  },
  {
    id: "doc_3",
    name: "Company Tax Return 2025.pdf",
    folderId: "folder_2",
    assignedClient: {
      name: "Albert Flores",
      avatar: "/avatars/albert.png",
    },
    assignedJob: "Tax",
    status: "Pending",
    uploadedAt: "2025-09-22T11:10:00Z",
    uploadedBy: "John",
    size: "3.8 MB",
    type: "pdf",
  },
  {
    id: "doc_4",
    name: "GST Summary.xlsx",
    folderId: "folder_2",
    assignedClient: {
      name: "Cody Fisher",
      avatar: "/avatars/cody.png",
    },
    assignedJob: "GST",
    status: "Approved",
    uploadedAt: "2025-09-21T09:45:00Z",
    uploadedBy: "Emma",
    size: "1.2 MB",
    type: "excel",
  },

  {
    id: "doc_5",
    name: "Payroll September.pdf",
    folderId: "folder_4",
    assignedClient: {
      name: "Kristin Watson",
      avatar: "/avatars/kristin.png",
    },
    assignedJob: "Payroll",
    status: "Approved",
    uploadedAt: "2025-09-20T08:00:00Z",
    uploadedBy: "Lisa",
    size: "900 KB",
    type: "pdf",
  },
  {
    id: "doc_6",
    name: "Employee Contracts.pdf",
    folderId: "folder_3",
    assignedClient: {
      name: "Jerome Bell",
      avatar: "/avatars/jerome.png",
    },
    assignedJob: "Compliance",
    status: "Rejected",
    uploadedAt: "2025-09-19T14:15:00Z",
    uploadedBy: "Mark",
    size: "1.7 MB",
    type: "pdf",
  },
  {
    id: "doc_7",
    name: "Employee Contracts.pdf",
    folderId: "folder_3",
    assignedClient: {
      name: "Jerome Bell",
      avatar: "/avatars/jerome.png",
    },
    assignedJob: "Compliance",
    status: "Rejected",
    uploadedAt: "2025-09-19T14:15:00Z",
    uploadedBy: "Mark",
    size: "1.7 MB",
    type: "pdf",
  },
  {
    id: "doc_8",
    name: "Employee Contracts.pdf",
    folderId: "folder_3",
    assignedClient: {
      name: "Jerome Bell",
      avatar: "/avatars/jerome.png",
    },
    assignedJob: "Compliance",
    status: "Rejected",
    uploadedAt: "2025-09-19T14:15:00Z",
    uploadedBy: "Mark",
    size: "1.7 MB",
    type: "pdf",
  },
  {
    id: "doc_9",
    name: "Employee Contracts.pdf",
    folderId: "folder_3",
    assignedClient: {
      name: "Jerome Bell",
      avatar: "/avatars/jerome.png",
    },
    assignedJob: "Compliance",
    status: "Rejected",
    uploadedAt: "2025-09-19T14:15:00Z",
    uploadedBy: "Mark",
    size: "1.7 MB",
    type: "pdf",
  },
  {
    id: "doc_10",
    name: "Employee Contracts.pdf",
    folderId: "folder_3",
    assignedClient: {
      name: "Jerome Bell",
      avatar: "/avatars/jerome.png",
    },
    assignedJob: "Compliance",
    status: "Rejected",
    uploadedAt: "2025-09-19T14:15:00Z",
    uploadedBy: "Mark",
    size: "1.7 MB",
    type: "pdf",
  },
  

  {
    id: "doc_11",
    name: "Payroll September.pdf",
    folderId: "folder_4",
    assignedClient: {
      name: "Kristin Watson",
      avatar: "/avatars/kristin.png",
    },
    assignedJob: "Payroll",
    status: "Approved",
    uploadedAt: "2025-09-20T08:00:00Z",
    uploadedBy: "Lisa",
    size: "900 KB",
    type: "pdf",
  },

  {
    id: "doc_12",
    name: "Payroll September.pdf",
    folderId: "folder_4",
    assignedClient: {
      name: "Kristin Watson",
      avatar: "/avatars/kristin.png",
    },
    assignedJob: "Payroll",
    status: "Approved",
    uploadedAt: "2025-09-20T08:00:00Z",
    uploadedBy: "Lisa",
    size: "900 KB",
    type: "pdf",
  }
];

// mockDocumentDetails
export const documentDetails = {
  id: "doc_1",
  name: "BAS Q1 2025 Report.pdf",
  previewUrl: "/docs/bas-q1-preview.png",
  assignedClient: {
    name: "Dianne Russell",
    email: "dianne@example.com",
  },
  assignedJob: "BAS",
  uploadedBy: {
    name: "Lisa",
    role: "Accountant",
  },
  uploadedAt: "2025-09-23T04:29:00Z",
  status: "Approved",
  size: "2.4 MB",
  type: "PDF",

  actions: {
    canDelete: true,
    canDownload: true,
    canEdit: false,
  },

  activity: [
    {
      id: "act_1",
      action: "Uploaded document",
      by: "Lisa",
      at: "2025-09-23T04:29:00Z",
    },
    {
      id: "act_2",
      action: "Status changed to Approved",
      by: "Admin",
      at: "2025-09-23T05:00:00Z",
    },
    {
      id: "act_3",
      action: "Viewed document",
      by: "Dianne Russell",
      at: "2025-09-23T06:10:00Z",
    },
  ],

  version: [
    {
      id: "act_1",
      action: "Updated By",
      by: "Lisa",
      at: "2025-09-23T04:29:00Z",
    },
    {
      id: "act_2",
      action: "Updated By",
      by: "Admin",
      at: "2025-09-23T05:00:00Z",
    },
    {
      id: "act_3",
      action: "Updated By",
      by: "Dianne Russell",
      at: "2025-09-23T06:10:00Z",
    },
  ],

  notes: [
    {
      id: "note_1",
      message: "Reviewed and approved.",
      by: "Admin",
      at: "2025-09-23T05:05:00Z",
    },
  ],
};
