export type ProjectStatus =
  | "NotStarted"
  | "InProgress"
  | "OnHold"
  | "Ended";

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


export const Projects:Project[]= [
  {
    id: "p1",
    title: "Website Redesign",
    status: "NotStarted",
    startDate: "2026-01-01",
    endDate: "2026-03-31",
    client: {
      name: "Jonathan Banks",
      avatar: "/avatars/jonathan.png",
    },
    owner: {
      name: "Jesse",
      avatar: "J",
    },
    proposal: "Website Redesign Proposal",
    progress: 0,
  },
  {
    id: "p2",
    title: "Mobile App Launch",
    status: "NotStarted",
    startDate: "2026-02-15",
    endDate: "2026-06-15",
    client: {
      name: "Emily Carter",
      avatar: "/avatars/emily.png",
    },
    owner: {
      name: "Evelyn",
      avatar: "E",
    },
    proposal: "Mobile App Launch Plan",
    progress: 0,
  },
  {
    id: "p3",
    title: "Revamp Website",
    status: "InProgress",
    startDate: "2026-02-15",
    endDate: "2026-04-28",
    client: {
      name: "Olivia Rodrigo",
      avatar: "/avatars/olivia.png",
    },
    owner: {
      name: "Omar",
      avatar: "M",
    },
    proposal: "Revamp Website Docs",
    progress: 40,
  },
  {
    id: "p4",
    title: "User Experience Testing",
    status: "OnHold",
    startDate: "2026-02-15",
    endDate: "2026-05-15",
    client: {
      name: "Emily Chen",
      avatar: "/avatars/emily-chen.png",
    },
    owner: {
      name: "Ethan",
      avatar: "A",
    },
    proposal: "UX Testing Report",
    progress: 30,
  },
  {
    id: "p5",
    title: "Mobile App Development",
    status: "OnHold",
    startDate: "2026-03-01",
    endDate: "2026-08-30",
    client: {
      name: "Michael Lee",
      avatar: "/avatars/michael.png",
    },
    owner: {
      name: "Maria",
      avatar: "A",
    },
    proposal: "Mobile App Development",
    progress: 10,
  },
  {
    id: "p6",
    title: "E-commerce Integration",
    status: "Ended",
    startDate: "2026-03-01",
    endDate: "2026-05-15",
    client: {
      name: "Michael Lee",
      avatar: "/avatars/michael.png",
    },
    owner: {
      name: "Maya",
      avatar: "N",
    },
    proposal: "E-commerce Integration",
    progress: 100,
  },
  {
    id: "p7",
    title: "SEO Optimization",
    status: "Ended",
    startDate: "2026-01-20",
    endDate: "2026-02-20",
    client: {
      name: "Sarah Kim",
      avatar: "/avatars/sarah.png",
    },
    owner: {
      name: "Sam",
      avatar: "S",
    },
    proposal: "SEO Optimization Plan",
    progress: 100,
  },
  {
    id: "p8",
    title: "Quarterly Financial Review",
    status: "Ended",
    startDate: "2026-03-01",
    endDate: "2026-05-15",
    client: {
      name: "Michael Smith",
      avatar: "/avatars/michael-smith.png",
    },
    owner: {
      name: "Sarah Johnson",
      avatar: "A",
    },
    proposal: "Financial Review Q1",
    progress: 100,
  },
  {
    id: "p9",
    title: "Vendor Contract Negotiation",
    status: "NotStarted",
    startDate: "2026-07-18",
    endDate: "2026-09-30",
    client: {
      name: "Chris Martin",
      avatar: "/avatars/chris.png",
    },
    owner: {
      name: "Nora",
      avatar: "E",
    },
    proposal: "Vendor Contracts",
    progress: 0,
  },
  {
    id: "p10",
    title: "New Feature Development",
    status: "InProgress",
    startDate: "2026-12-20",
    endDate: "2027-01-30",
    client: {
      name: "Sophie Taylor",
      avatar: "/avatars/sophie.png",
    },
    owner: {
      name: "Tom Harris",
      avatar: "J",
    },
    proposal: "Vendor Contracts",
    progress: 55,
  },
];
