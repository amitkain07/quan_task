import { Priority, Status } from "./Types";


export const tabs = [
    {
        id: 1,
        label: "Open",
        value: "0",
    },
    {
        id: 2,
        label: "Likely to Win",
        value: "0",
    },
    {
        id: 3,
        label: "At Risk",
        value: "0",
    },
    {
        id: 4,
        label: "Avg. Deal Value",
        value: "0",
    },
];

export const sortOptions = [
    { label: "Title: A-Z", value: "TITLE_ASC" },
    { label: "Title: Z-A", value: "TITLE_DESC" },
    { label: "Newest Deals", value: "NEWEST" },
    { label: "Oldest Deals", value: "OLDEST" },
    { label: "Value: Low to High", value: "VALUE_ASC" },
    { label: "Value: High to Low", value: "VALUE_DESC" },
    { label: "Client: A-Z", value: "CLIENT_ASC" },
    { label: "Client: Z-A", value: "CLIENT_DESC" },
    { label: "Most Proposals", value: "MOST_PROPOSALS" },
    { label: "Fewest Proposals", value: "FEWEST_PROPOSALS" },
];

export const statusOptions: { label: string; value: Status }[] = [
    { label: "New Lead", value: "New Lead" },
    { label: "Prospecting", value: "Prospecting" },
    { label: "Qualified", value: "Qualified" },
    { label: "Proposal Sent", value: "Proposal Sent" },
    { label: "Negotiating", value: "Negotiating" },
    { label: "Won", value: "Won" },
    { label: "Lost", value: "Lost" },
];

export const priorityOptions: { label: string; value: Priority }[] = [
    { label: "Low", value: "Low" },
    { label: "Medium", value: "Medium" },
    { label: "High Priority", value: "High" },
];

export const recentActivityOptions = [
    { label: "Last 24 hours", value: "last_24_hours" },
    { label: "Last 7 days", value: "last_7_days" },
    { label: "Last 30 days", value: "last_30_days" },
]

export const proposalOptions = [
    { label: "With Proposal", value: "proposal_1" },
    { label: "Without Proposal", value: "proposal_2" },
    { label: "Proposal ≥ 1", value: "proposal_3" }
]

export const otherDocs = [
    {
        id: 1,
        name: "Monthly Bookkeeping.pdf",
        size: "4.23 MB",
        uploadedBy: "Marcus Green",
        uploadedDate: "11 July, 2023",
        status: "Completed",
    },
];

export const notes = [
    {
        id: 1,
        author: "Marcus Green",
        avatar: null,
        date: "11 Jan",
        time: "09:26 AM",
        message:
            "Client interested in automation add-on. Follow up after proposal meeting.",
    },
    {
        id: 2,
        author: "Emma Watson",
        avatar: null,
        date: "12 Jan",
        time: "10:23 AM",
        message:
            "Thanks for the update. I’ll follow up with the client after the proposal discussion later today.",
    },
];

export const activities = [
  {
    id: "1",
    author: "Jordan",
    avatar: null,
    action: "Deals updated",
    date: "12 Jan 2025, 06:27 AM",
  },
  {
    id: "2",
    author: "Emma Watson",
    avatar: null,
    action: "Changed status from New Lead → Prospecting",
    date: "12 Jan 2025, 03:12 AM",
  },
  {
    id: "3",
    author: "Marcus Green",
    avatar: null,
    action: "Viewed deals",
    date: "11 Jan 2025, 09:02 AM",
  },
  {
    id: "4",
    author: "Jordan",
    avatar: null,
    action: "Deals created",
    date: "9 Jan 2025, 11:23 AM",
  },
];
