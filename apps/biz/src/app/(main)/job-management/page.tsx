"use client";
import {
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  ExportIcon,
  Input,
} from "@spmfrontend/ui-components";
import { ChevronDown, ListFilter, Plus, Search } from "lucide-react";
import { dummyProjects } from "./dummy";
import Image from "next/image";
import { useState } from "react";
import KanbanView from "./components/KanbanView";
import TableView from "./components/TableView";

export default function JobManagementPage() {
  const [view, setView] = useState("kanban");

  return (
    <div className="px-8 py-6  ">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-medium text-[#0A0D14]">Projects</h3>
          <p className="text-sm font-normal text-[#525866]">
            Manage and track all your projects in one place.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            className="w-full sm:w-auto justify-center group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
          >
            <ExportIcon
              size={14}
              className="fill-[#525866] group-hover:fill-[#375DFB]"
            />
            Export
          </Button>

          <Button
            variant="primary"
            className="w-full sm:w-auto justify-center flex gap-2 items-center bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7] text-white text-sm"
          >
            <Plus size={14} />
            Add Project
          </Button>
        </div>
      </div>
      <div>
        {dummyProjects?.length > 0 ? (
          <div className="mt-6">
            <div className="  flex  justify-between gap-3 w-full min-w-0">
              <div className="relative w-full sm:max-w-80">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                />
                <Input
                  placeholder="Search Project"
                  className="w-full pl-10 bg-white"
                />
              </div>
              <div className="flex  gap-2  w-full sm:w-auto">
                <div className="flex w-full sm:w-auto">
                  <Button
                    onClick={() => setView("kanban")}
                    variant="outline"
                    className={`w-1/2 sm:w-auto rounded-l-xl rounded-r-none justify-center border-[#E2E4E9] ${
                      view === "kanban"
                        ? "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#E5E5E5] hover:text-[#0A0A0A]"
                        : "bg-[#F2F3F9] text-[#525866]  hover:border-[#E5E5E5] hover:text-[#0A0A0A]"
                    }`}
                  >
                    <span className="truncate">Kanban Board</span>
                  </Button>

                  <Button
                    onClick={() => setView("table")}
                    variant="outline"
                    className={`w-1/2 sm:w-auto rounded-r-xl rounded-l-none justify-center border-[#E2E4E9] ${
                      view === "table"
                        ? "bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#E5E5E5] hover:text-[#0A0A0A]"
                        : "bg-[#F2F3F9] text-[#525866]  hover:border-[#E5E5E5] hover:text-[#0A0A0A]"
                    }`}
                  >
                    <span className="truncate">Table List</span>
                  </Button>
                </div>

                <div className="flex w-auto gap-2">
                  <div className="flex gap-2 w-full">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="secondary"
                          className="w-auto xs:w-auto border border-[#E5E5E5] bg-white flex items-center justify-center xs:justify-between gap-2"
                        >
                          <span>Group by</span>

                          <ChevronDown size={16} className=" " />
                        </Button>
                      </DropdownMenuTrigger>
                    </DropdownMenu>

                    <Button
                      variant="secondary"
                      className="w-full xs:w-auto border border-[#E5E5E5] bg-white flex gap-2 justify-center"
                    >
                      <ListFilter size={16} />
                      <span>Filter</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <>
              {view === "kanban" ? (
                <div className=" h-[calc(100vh-150px)] mt-3 py-4 overflow-y-auto">
                  <KanbanView projects={dummyProjects} />
                </div>
              ) : (
                <div className="bg-[#F2F3F9] rounded-lg h-[calc(100vh-150px)] overflow-auto   mt-3 px-3 py-4">
                  <TableView projects={dummyProjects} />
                </div>
              )}
            </>
          </div>
        ) : (
          <div className="flex items-center justify-center  w-full bg-[#F2F3F9] rounded-lg h-[86vh] mt-6 px-2 py-4">
            <div className="flex flex-col items-center justify-center gap-4">
              <Image
                src="/assets/components/JobEmpty.svg"
                alt="empty"
                width={160}
                height={160}
              />
              <div className="flex flex-col items-center gap-2">
                <h1 className="text-[#0A0D14] font-medium text-lg">
                  No Projects Yet
                </h1>
                <p className="text-[#525866] text-sm font-normal w-3/4 text-center">
                  Get started by creating your first project to track progress,
                  deadlines, and ownership.
                </p>
              </div>
              <Button
                variant="primary"
                className="w-full sm:w-auto justify-center flex gap-2 items-center bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7] text-white text-sm"
              >
                <Plus size={14} />
                Add Project
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
