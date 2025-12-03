import { useState } from "react";
import { cn } from "@/lib/utils";
import { Check, CloudUpload, Download, Upload, X } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import DataTable from "../../../../../../../libs/ui-components/src/components/ui/dataTable";
import * as XLSX from "xlsx";
import { useToast } from "../../../../../../../libs/ui-components/src/components/ui/ToastProvider";
import ProgressBar from "../../../../../../../libs/ui-components/src/components/ui/progressBar";
import { Button } from "@/components/ui/button";

type ExcelSample = {
  client_name: string;
  email: string;
  phone: string;
  company_name: string;
  status: string;
};

const data: ExcelSample[] = [
  {
    client_name: "John Doe",
    email: "john@example.com",
    phone: "08123456789",
    company_name: "Alpha Studio",
    status: "Active",
  },
  {
    client_name: "Maria Santoso",
    email: "maria@email.com",
    phone: "08234567890",
    company_name: "Bright Agency",
    status: "Active",
  },
];

const columns: ColumnDef<ExcelSample>[] = [
  {
    accessorKey: "client_name",
    header: "Client Name",
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("client_name")}</div>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => <div className="lowercase">{row.getValue("email")}</div>,
  },
  {
    accessorKey: "phone",
    header: "Phone",
    cell: ({ row }) => <div className="lowercase">{row.getValue("phone")}</div>,
  },
  {
    accessorKey: "company_name",
    header: "Company Name",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("company_name")}</div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("status")}</div>
    ),
  },
];
export default function UploadFile({
  uploadedFile,
  setUploadedFile,
  handleFileSubmit,
}: {
  uploadedFile: File | null;
  setUploadedFile: React.Dispatch<React.SetStateAction<File | null>>;
  handleFileSubmit: () => void;
}) {
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | 0>(0);
  let toast = useToast();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  const handleFiles = (files: FileList) => {
    const file = files[0];
    console.log("Uploaded file:", file);

    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      toast.push({
        message: "Please upload an Excel or CSV file.",
        type: "error",
      });
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.push({
        message: "File size exceeds the maximum limit of 50 MB.",
        type: "error",
      });
      return;
    }

    setUploadedFile(file);
    setIsUploading(true);
    setUploadProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setIsUploading(false);
        // Here you would parse the file and go to next step
        console.log("Upload complete:", file);
      }
      setUploadProgress(progress);
    }, 300);
  };

  const removeFile = () => {
    setUploadedFile(null);
    setUploadProgress(0);
    setIsUploading(false);
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      ["Client Name", "Email", "Phone", "Company", "Status"],
      [
        "Jhon Doe",
        "test@domain.com",
        "98887888xx",
        "Company name",
        "Active/Inactive",
      ],
    ];

    // 2. Create a new workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(templateData);

    // 3. Optional: Make the first row bold (nice touch)
    const range = XLSX.utils.decode_range(ws["!ref"]!);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellRef = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!ws[cellRef]) continue;
      ws[cellRef].s = { font: { bold: true } };
    }

    // 4. Set column widths
    ws["!cols"] = [
      { wch: 18 },
      { wch: 25 },
      { wch: 15 },
      { wch: 20 },
      { wch: 15 },
    ];

    // 5. Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

    // 6. Generate file and trigger download
    const fileName = "Bulk upload template.xlsx";
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="">
      <div className="">
        {/* Upload Card */}
        <div className="bg-white rounded-2xl shadow-sm pt-3">
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-semibold text-gray-900 flex items-center gap-3">
              <div className="w-9 h-9 bg-[#4D4DFE] rounded-lg flex items-center justify-center">
                <Upload className="w-5 h-5 text-white" />
              </div>
              Upload File
            </h1>

            <button
              onClick={() => handleDownloadTemplate()}
              className="flex items-center gap-2 text-[#4D4DFE] hover:text-[#4D4DFE] font-medium transition-colors"
            >
              <Download className="w-5 h-5" />
              Download Template
            </button>
          </div>

          {uploadedFile && (
            <div className="mb-8 bg-gray-50/70 border border-gray-200 rounded-xl p-4 flex flex-col items-start justify-between">
              <div className={`flex items-center justify-between w-full ${isUploading && "mb-3"}`}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <div className="text-green-600 font-semibold text-xs">
                      XLSX
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {uploadedFile.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {isUploading
                        ? `${Math.round(uploadProgress)}% of 5MB • Uploading...`
                        :  <div className="flex items-center gap-2">
                            <span className="text-sm">0 KB of {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB •</span>
                            <span className="text-sm flex items-center gap-1">
                              <div className="rounded-full bg-[#38C793] p-[2px]">
                                <Check color="#fff" size={10} />
                              </div>
                              Completed
                            </span>
                          </div>}
                    </p>
                  </div>
                </div>

                {!isUploading && (
                  <button
                    onClick={removeFile}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

            {isUploading && (
                <ProgressBar
                  value={uploadProgress}
                  className="w-full"
                />
            )}
            </div>
          )}
          {/* Drag & Drop Zone */}
          {!uploadedFile && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                "relative border-2 border-dashed rounded-xl p-4 text-center transition-all cursor-pointer",
                dragActive
                  ? "border-purple-500 bg-purple-50/50"
                  : "border-gray-300 bg-gray-50 hover:bg-gray-100"
              )}
            >
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              <div className="max-w-md mx-auto">
                <div className="my-3 flex items-center justify-center">
                  <CloudUpload className="text-gray-500" />
                </div>

                <p className="text-[14px] font-medium text-gray-700 mb-2">
                  Upload your CSV or Excel file to begin mapping your data
                </p>
                <p className="text-[12px] text-gray-500 mb-8">
                  Accepts: .csv, .xlsx, up to 50 MB
                </p>

                <div className="inline-flex items-center gap-3 px-3 py-2 mb-2 bg-white border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition">
                  <Upload className="" />
                  Click or drop files here
                </div>
              </div>
            </div>
          )}
        </div>

        {uploadedFile && !isUploading &&<div className="flex justify-end">
          <Button
            onClick={handleFileSubmit}
            className="bg-[#4646E6] hover:bg-[#4646E6] text-white rounded-[10px]"
          >
            Submit
          </Button>
        </div>}

        {!uploadedFile && (<div className="mt-6">
          <span className="font-[500]">Sample Data — Client List</span>
          <DataTable
            className="mt-4"
            data={data}
            columns={columns}
            headerRowClassName="border-[#E5E5E5]"
            headerCellClassName="bg-[#FAFAFA] h-10"
            bodyRowClassName="border-[#E5E5E5]"
            bodyCellClassName="p-[14px]"
          />
        </div>)}
      </div>
    </div>
  );
}
