"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarTrigger,
} from "./sidebar";
import { Separator } from "./separator";
import { useClerk } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible";
import { ChevronUp, LogOut } from "lucide-react";
import {
  DashboardIcon,
  ProposalIcon,
  DocumentHubIcon,
  JobManagementIcon,
} from "./icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";
import { getFullName, getInitials } from "@/lib/utils";
import Link from "next/link";

const items = [
  {
    title: "Dashboard",
    url: "/dashboard",
    innerRoutes: [],
    icon: DashboardIcon,
    hasChild: false,
  },
  // {
  //     title: "Jobs",
  //     url: "/jobs",
  //     icon: 'assets/components/dashboard.svg',
  //     hasChild: false
  // },
  // {
  //     title: "Timesheets",
  //     url: "/timesheets",
  //     icon: 'assets/components/dashboard.svg',
  //     hasChild: false
  // },
  {
    title: "Docs",
    url: "/documents",
    icon: DocumentHubIcon,
    innerRoutes: [],
    hasChild: false,
  },
  {
    title: "Proposal",
    url: "/proposal",
    innerRoutes: [
      "/proposal/overview",
      "/proposal/list",
      "/proposal/create",
      "/proposal/deals",
      "/proposal/services",
      "/proposal/services/create",
      "/proposal/services/details",
      "/proposal/services-package",
    ],
    icon: ProposalIcon,
    hasChild: true,
    children: [
      {
        title: "Overview",
        url: "/proposal/overview",
        innerRoutes: [],
        hasChild: false,
      },
      {
        title: "Proposals",
        url: "/proposal/list",
        innerRoutes: ["/proposal/create"],
        hasChild: false,
      },
      {
        title: "Deals",
        url: "/proposal/deals/list",
        innerRoutes: [],
        hasChild: false,
      },
      {
        title: "Services",
        url: "/proposal/services/list",
        innerRoutes: [],
        hasChild: false,
      },
      {
        title: "Services Package",
        url: "/proposal/services-package/list",
        innerRoutes: [
          "/proposal/services-package/edit",
          "/proposal/services-package/create",
        ],
        hasChild: false,
      },
    ],
  },
  {
    title: "Job Management",
    url: "/job-management",
    icon: JobManagementIcon,
    innerRoutes: [],
    hasChild: false,
  },
];

export function AppSidebar() {
  const { signOut } = useClerk();
  const router = useRouter();
  const pathname = usePathname();
  const [userData, setUserData] = useState<any>(null);

  useEffect(() => {
    let currentUser: string = Cookies.get("currentUser") || "";
    currentUser = currentUser ? JSON.parse(currentUser) : null;
    setUserData(currentUser || null);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    Cookies.remove("__session");
    Cookies.remove("__org_session");
    Cookies.remove("orgId");
    Cookies.remove("currentUser");
    router.replace("/signup");
  };

  const isSelectedMenu = (item: any) => {
    if (pathname === item.url || item.innerRoutes?.includes(pathname)) {
      return true;
    }

    if (item.hasChild) {
      return item.children?.some(
        (child: any) =>
          pathname === child.url || child.innerRoutes?.includes(pathname),
      );
    }
    return false;
  };

  const getIcon = (icon: any, color: string) => {
    let Icon = icon;
    return <Icon fill={color} />;
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex gap-2 items-center justify-between py-4 me-3">
          <img
            src="/assets/login/sole-practice-logo.svg"
            alt="Main logo"
            className="group-data-[state=collapsed]:w-0"
          />
          <SidebarTrigger className="group-data-[state=collapsed]:rotate-[180deg]" />
        </div>
      </SidebarHeader>
      <Separator />
      <SidebarContent>
        <SidebarGroup className="px-3">
          <SidebarGroupLabel className="mb-2">MENU</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) =>
                item?.hasChild ? (
                  <Collapsible
                    key={item.title}
                    asChild
                    className="group/collapsible"
                  >
                    <SidebarMenuItem className="">
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          className={`w-full justify-between rounded-[8px] h-[36px] py-[10px] px-[6px] transition-colors duration-200
                                                    ${
                                                      isSelectedMenu(item)
                                                        ? "bg-[#4D4DFF] text-white"
                                                        : "hover:bg-[#d4d7d9] text-[#525866]"
                                                    }`}
                        >
                          <div className="flex items-center gap-3">
                            {getIcon(
                              item.icon,
                              !isSelectedMenu(item) ? "#525866" : "#fff",
                            )}
                            <span
                              className={`text-[14px] ${
                                isSelectedMenu(item) ? "text-white" : ""
                              }`}
                            >
                              {item.title}
                            </span>
                          </div>
                          {item.hasChild && (
                            <ChevronUp className="rotate-[90deg] h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-[0deg]" />
                          )}
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub className="m-0 p-0">
                          {item.children?.map((child) => (
                            <SidebarMenuSubItem key={child.title}>
                              <SidebarMenuSubButton
                                asChild
                                className={`px-[2.6rem] py-[6px] h-[36px] rounded-[8px] ${
                                  isSelectedMenu(child)
                                    ? "bg-[#EBF1FF] text-[#4D4DFF]"
                                    : "text-[#525866] hover:bg-[#d4d7d9]"
                                }`}
                              >
                                <Link href={child.url}>
                                  <span className="text-[14px]">
                                    {child.title}
                                  </span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={`rounded-[8px] h-[36px] py-[10px] px-[6px] ${
                        isSelectedMenu(item)
                          ? "bg-[#4D4DFF] text-white font-[500]"
                          : "text-[#525866] hover:bg-[#d4d7d9]"
                      }`}
                    >
                      <Link href={item.url} className="flex items-center gap-3">
                        {getIcon(
                          item.icon,
                          !isSelectedMenu(item) ? "#525866" : "#fff",
                        )}
                        <span className="text-[14px]">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ),
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <Separator />
      <SidebarFooter className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-3 cursor-pointer group-data-[state=collapsed]:justify-center">
              {/* Avatar */}
              {/* <img
          src="/assets/components/avatar.svg"
          alt="User avatar"
          className="w-10 rounded-full object-cover shrink-0 
                     transition-all duration-200
                     group-data-[state=collapsed]:w-12"
        /> */}

              <div
                className="
            w-10 h-10 shrink-0 rounded-full
            bg-[#d1d9ee] text-[#4d4dff]
            flex items-center justify-center
            font-semibold text-sm
            transition-all duration-200
            group-data-[state=collapsed]:w-12 group-data-[state=collapsed]:h-12
            "
              >
                {userData && getInitials(userData)}
              </div>

              {/* User Info - Hidden when collapsed */}
              <div
                className="flex flex-col overflow-hidden transition-all duration-200
                        group-data-[state=collapsed]:w-0 group-data-[state=collapsed]:opacity-0 group-data-[state=collapsed]:pointer-events-none"
              >
                <span className="text-[12px] font-semibold truncate">
                  {userData && getFullName(userData)}
                </span>
                <span className="text-[10px] text-muted-foreground truncate">
                  {userData && userData?.email}
                </span>
              </div>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuItem onClick={() => handleSignOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
