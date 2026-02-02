"use client";

import { apiGet } from "@/app/helper/api";
import { formatUSD, getCreatedTime } from "@/lib/utils";
import { Button, Calendar, Dialog, DialogContent, DialogFooter, DialogTitle, ListTable, SearchableSelect, Spinner } from "@spmfrontend/ui-components";
import { format } from "date-fns";
import { Activity, Check, Dot, Download, Flag, MoveRight, Pencil, Plus, Send, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import Cookies from 'js-cookie';
import StatusBadge from "../list/StatusBadge";

const stageDurationOptions = [
    { label: 'Today', value: 'today' },
    { label: 'This Week', value: 'this_week' },
    { label: 'This Month', value: 'this_month' },
    { label: 'Last 6 months', value: '6_month' },
    { label: 'Last 12 months', value: '12_month' },
    { label: 'Last 24 months', value: '24_month' },
    { label: 'Custom', value: 'custom' },
]

const winRateDurationOptions = [
    { label: 'Last 6 months', value: '6_month' },
    { label: 'Last 12 months', value: '12_month' },
    { label: 'Last 24 months', value: '24_month' }
]

const MONTH_MAP: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

export default function ProposalOverviewPage() {
    const router = useRouter();
    const [userData, setUserData] = useState<any>(null);
    const [showCustomRangeModal, setShowCustomRangeModal] = useState(false);
    const [currentTab, setCurrentTab] = useState('');
    const [validProposalColums, setValidProposalColums] = useState<any>([]);
    const [proposalStage, setProposalStage] = useState<any>({
        options: {
            chart: {
                id: 'proposal-stage-distribution'
            },
            xaxis: {
                categories: ['Draft', 'Awaiting', 'Viewed', 'Accepted', 'Declined', 'Expired'],
                labels: {
                    formatter: (val: any) => `${val}`,
                    style: {
                        colors: '#525866',
                        fontSize: '12px',
                        fontWeight: 400,
                    }
                }
            },
            yaxis: {
                min: 0,
                max: 100,
                tickAmount: 5,
                labels: {
                    formatter: (value: number) => Math.round(value).toString(),
                },
            },
            tooltip: {
                theme: "dark",
                x: {
                    show: false,
                    formatter: (val: any) => `${val}`,
                },
                y: {
                    formatter: (val: number, opts: any) => {
                        const label = opts.w.globals.labels[opts.dataPointIndex];
                        return `${label}: ${val}`;
                    },
                    title: {
                        formatter: () => "",
                    },
                },
            },
            dataLabels: {
                enabled: false,
            },
            plotOptions: {
                bar: {
                    distributed: true,
                    borderRadius: 6,
                    columnWidth: '35px',
                },
            },
            colors: ["#9CA3AF", "#F17B2C", "#375DFB", "#38C793", "#DF1C41", "#F2AE40"],
            legend: {
                show: false,
            },
        },
        series: [
            {
                name: 'Proposals',
                data: [0, 0, 0, 0, 0, 0],
            }
        ]
    });
    const [revenueChartData, setRevenueChartData] = useState({
        options: {
            chart: {
                id: 'revenue-distribution',
            },

            labels: ["Sent", "View", "Accepted"],
            colors: ["#3B5BFF", "#F97316", "#38BDF8", '#E2E4E9'],
            plotOptions: {
                pie: {
                    startAngle: -90,
                    endAngle: 90,
                    expandOnClick: false,
                    donut: {
                        size: "72%",
                        labels: {
                            show: true,
                            name: {
                                show: false,
                            },
                            value: {
                                show: false
                            },
                        },
                    },
                },
            },

            grid: {
                padding: {
                    top: -10,
                    bottom: 20,
                },
            },

            dataLabels: {
                enabled: false,
            },

            legend: {
                show: false,
            },

            stroke: {
                width: 2,
                colors: ["#FFFFFF"],
            },
        },

        series: [0, 0, 0, 0],
    });
    const [winRateChartData, setWinRateChartData] = useState<any>({
        options: {
            chart: {
                type: "area",
                height: 300,
                toolbar: { show: false },
                zoom: { enabled: false },
            },
            stroke: {
                curve: "smooth",
                width: 2.5,
                colors: ["#6D4AFF"],
            },
            fill: {
                type: "gradient",
                gradient: {
                    shadeIntensity: 0.4,
                    opacityFrom: 0.35,
                    opacityTo: 0.05,
                    stops: [0, 90, 100],
                },
            },
            colors: ["#6D4AFF"],
            dataLabels: {
                enabled: false,
            },
            grid: {
                strokeDashArray: 4,
                borderColor: "#EEF2F7",
            },
            xaxis: {
                type: "datetime",
                labels: {
                    style: {
                        colors: "#6B7280",
                        fontSize: "12px",
                    },
                    datetimeFormatter: {
                        month: "MMM yyyy",
                    },
                },
                axisBorder: { show: false },
                axisTicks: { show: false },
            },

            yaxis: {
                min: 0,
                max: 100,
                tickAmount: 5,
                labels: {
                    formatter: (val: any) => `${val}%`,
                    style: {
                        colors: "#6B7280",
                        fontSize: "12px",
                    },
                },
            },

            tooltip: {
                theme: "dark",
                x: {
                    show: false,
                    formatter: (val: any) => {
                        const date = new Date(val);
                        return format(date, "dd MMM, yyyy");
                    }
                },
                y: {
                    formatter: (val: number, opts: any) => {
                        let label = opts.w.globals.seriesX[opts.seriesIndex][opts.dataPointIndex];
                        label = format(label, "dd MMM, yyyy");
                        return `${label}: ${val}%`;
                    },
                    title: {
                        formatter: () => "",
                    },
                },
            },

            markers: {
                size: 0,
                hover: {
                    size: 6,
                },
                colors: ["#6D4AFF"],
            },

            legend: {
                show: false,
            },
        },
        series: [
            {
                name: "Win Rate",
                data: [],
            },
        ]
    });
    const [statData, setStatData] = useState<any>({
        loading: true,
        filter_type: 'today',
        filter_custom_from: '',
        filter_custom_to: '',
        custom_range_month: '',
        data: {}
    });
    const [proposalStageData, setProposalStageData] = useState<any>({
        loading: true,
        filter_type: 'today',
        filter_custom_from: '',
        filter_custom_to: '',
        custom_range_month: '',
        data: {}
    })
    const [revenueData, setRevenueData] = useState<any>({
        loading: true,
        filter_type: 'today',
        filter_custom_from: '',
        filter_custom_to: '',
        custom_range_month: '',
        data: {}
    })
    const [winrateData, setWinrateData] = useState<any>({
        loading: true,
        filter_type: '6_month',
        filter_custom_from: '',
        filter_custom_to: '',
        custom_range_month: '',
        data: {}
    })
    const [latestProposals, setLatestProposals] = useState<any>({
        loading: true,
        filter_type: 'high_value',
        data: []
    });
    const [activityData, setActivityData] = useState<any>({
        loading: true,
        filter_type: 'today',
        filter_custom_from: '',
        filter_custom_to: '',
        data: []
    })

    const addNewProposal = () => {
        router.push("/proposal/create");
    }

    const handleStatFilter = (type: string) => {
        setStatData((prev: any) => ({
            ...prev,
            filter_type: type
        }));
        getProposalStats(type, statData.filter_custom_from, statData.filter_custom_to);
    }

    const handleSelectCustom = (key: any) => {
        setShowCustomRangeModal(true);
        switch (key) {
            case 'stat':
                setStatData((prev: any) => ({
                    ...prev,
                    filter_type: 'custom'
                }));
                setCurrentTab('stat');
                break;
            case 'stage':
                setProposalStageData((prev: any) => ({
                    ...prev,
                    filter_type: 'custom'
                }));
                setCurrentTab('stage');
                break;
            case 'revenue':
                setRevenueData((prev: any) => ({
                    ...prev,
                    filter_type: 'custom'
                }));
                setCurrentTab('revenue');
                break;
            case 'activity':
                setActivityData((prev: any) => ({
                    ...prev,
                    filter_type: 'custom'
                }))
                setCurrentTab('activity');
                break;
            default:
                break;
        }
    }

    const handleChangeStageFilterType = (value: any) => {
        setProposalStageData((prev: any) => ({
            ...prev,
            filter_type: value
        }))
        if (value == 'custom') {
            handleSelectCustom('stage');
        } else {
            getProposalStage(value, proposalStageData.filter_custom_from, proposalStageData.filter_custom_to);
        }
    }

    const handleChangeWinRateFilterType = (value: any) => {
        setWinrateData((prev: any) => ({
            ...prev,
            filter_type: value
        }))
        getProposalWinrate(value, winrateData.filter_custom_from, winrateData.filter_custom_to);
    }

    const handleChangeRevenueFilter = (value: any) => {
        setRevenueData((prev: any) => ({
            ...prev,
            filter_type: value
        }));
        if (value == 'custom') {
            handleSelectCustom('revenue');
        } else {
            getProposalRevenue(value, revenueData.filter_custom_from, revenueData.filter_custom_to);
        }
    }

    const handleChangeActivityFilter = (value: any) => {
        setActivityData((prev: any) => ({
            ...prev,
            filter_type: value
        }));
        if (value == 'custom') {
            handleSelectCustom('activity');
        } else {
            getActivityList(value, activityData.filter_custom_from, activityData.filter_custom_to);
        }
    }

    const handleDateChange = (date: any) => {
        switch (currentTab) {
            case 'stat':
                setStatData((prev: any) => ({
                    ...prev,
                    filter_custom_from: date?.from,
                    filter_custom_to: date?.to
                }))
                break;
            case 'stage':
                setProposalStageData((prev: any) => ({
                    ...prev,
                    filter_custom_from: date?.from,
                    filter_custom_to: date?.to
                }))
                break;
            case 'revenue':
                setRevenueData((prev: any) => ({
                    ...prev,
                    filter_custom_from: date?.from,
                    filter_custom_to: date?.to
                }))
                break;
            case 'activity':
                setActivityData((prev: any) => ({
                    ...prev,
                    filter_custom_from: date?.from,
                    filter_custom_to: date?.to
                }))
                break;
            default:
                break;
        }
    }

    const getSelectedDateRange = () => {
        let date: any = {from: new Date(), to: new Date()};
        switch (currentTab) {
            case 'stat':
                date.from = statData.filter_custom_from;
                date.to = statData.filter_custom_to;
                break;
            case 'stage':
                date.from = proposalStageData.filter_custom_from;
                date.to = proposalStageData.filter_custom_to;
                break;
            case 'revenue':
                date.from = revenueData.filter_custom_from;
                date.to = revenueData.filter_custom_to;
                break;
            case 'activity':
                date.from = activityData.filter_custom_from;
                date.to = activityData.filter_custom_to;
                break;
            default:
                break;
        }
        return date;
    }

    const applyDateRange = async () => {
        switch (currentTab) {
            case 'stat':
                getProposalStats('custom', statData.filter_custom_from, statData.filter_custom_to);
                break;
            case 'stage':
                getProposalStage('custom', proposalStageData.filter_custom_from, proposalStageData.filter_custom_to);
                break;
            case 'revenue':
                getProposalRevenue('custom', revenueData.filter_custom_from, revenueData.filter_custom_to);
                break;
            case 'activity':
                getActivityList('custom', activityData.filter_custom_from, activityData.filter_custom_to);
                break;
            default:
                break;
        }
    }

    const cancelDateRange = () => {
        setShowCustomRangeModal(false);
        setStatData((prev: any) => ({
            ...prev,
            filter_type: 'today',
            filter_custom_from: '',
            filter_custom_to: '',
            custom_range_month: ''
        }))
    }

    const handleProposalTypeChange = (value: any) => {
        setLatestProposals((prev: any) => ({
            ...prev,
            filter_type: value
        }))
        getLatestProposals(value);
    }

    const getLatestProposals = async (type?: string) => {
        setLatestProposals((prev: any) => ({
            ...prev,
            loading: true,
        }));
        switch (type) {
            case 'high_value':
                setValidProposalColums(['Client','Proposal Name','Status','Value'])
                break;
            case 'starting_soon':
                setValidProposalColums(['Client','Proposal Name','Status','Start Date'])
                break;
            case 'ending_soon':
                setValidProposalColums(['Client','Proposal Name','Status','Expires In'])
                break;
            default:
                break;
        }
        await apiGet<any>(`/proposal/overview/latest/proposals?filter_type=${type}`)
            .then(res => {
                if (res?.data?.success) {
                    setLatestProposals((prev: any) => ({
                        ...prev,
                        loading: false,
                        data: res?.data?.data
                    }));
                }
            })
            .catch(err => {
                setLatestProposals((prev: any) => ({
                    ...prev,
                    loading: false,
                }));
            });
    }

    const getActivityList = async (type?: string, from?: string, to?: string) => {
        setActivityData((prev: any) => ({
            ...prev,
            loading: true
        }))
        await apiGet<any>(`/proposal/overview/latest/activity?filter_type=${type}&filter_custom_from=${from}&filter_custom_to=${to}`)
            .then(res => {
                if (res?.data?.success) {
                    let activityData = res?.data?.data;
                    setShowCustomRangeModal(false);
                    setActivityData((prev: any) => ({
                        ...prev,
                        loading: false,
                        data: activityData
                    }));
                }
            }).catch((err) => {
                console.log('error in getting activity list', err);
                setActivityData((prev: any) => ({
                    ...prev,
                    loading: false,
                }));
            })
    }

    const getProposalRevenue = async (type?: string, from?: string, to?: string) => {
        setRevenueData((prev: any) => ({
            ...prev,
            loading: true,
        }));
        await apiGet<any>(`/proposal/overview/revenue?filter_type=${type}&filter_custom_from=${from}&filter_custom_to=${to}`)
            .then(res => {
                if (res?.data?.success) {
                    let revenueData = res?.data?.data;
                    setShowCustomRangeModal(false);
                    setRevenueData((prev: any) => ({
                        ...prev,
                        loading: false,
                        data: res?.data?.data
                    }));
                    setRevenueChartData((prev: any) => ({
                        ...prev,
                        series: [revenueData?.sentAmount, revenueData?.viewedAmount, revenueData?.acceptedAmount]
                    }))
                    if (revenueData?.sentAmount == 0 && revenueData?.viewedAmount == 0 && revenueData?.acceptedAmount == 0) {
                        setRevenueChartData((prev: any) => ({
                            ...prev,
                            series: [0, 0, 0, 100]
                        }))
                    }
                } else {
                    setRevenueData((prev: any) => ({
                        ...prev,
                        loading: false,
                    }));
                }
            }).catch((err) => {
                console.log('error in getting proposal revenue', err);
                setRevenueData((prev: any) => ({
                    ...prev,
                    loading: false,
                }));
            })
    }

    const transformWinRateData = (data: any[]) => {
        return data.map(item => {
            const monthIndex = MONTH_MAP[item.label];
            const year = Number(item.labelYear);

            return {
                x: new Date(year, monthIndex, 1).getTime(),
                y: item.winRate ?? 0,
            };
        });
    }


    const getProposalWinrate = async (type?: string, from?: string, to?: string) => {
        setWinrateData((prev: any) => ({
            ...prev,
            loading: true,
        }));
        await apiGet<any>(`/proposal/overview/win/rate?filter_type=${type}&filter_custom_from=${from}&filter_custom_to=${to}`)
            .then(res => {
                if (res?.data?.success) {
                    let winrateData = res?.data?.data;
                    const transformedSeries = transformWinRateData(winrateData);
                    setShowCustomRangeModal(false);
                    setWinrateData((prev: any) => ({
                        ...prev,
                        loading: false,
                        data: res?.data?.data
                    }));
                    setWinRateChartData((prev: any) => ({
                        ...prev,
                        series: [
                            {
                                name: "Win Rate",
                                data: transformedSeries,
                            }
                        ]
                    }))
                } else {
                    setWinrateData((prev: any) => ({
                        ...prev,
                        loading: false,
                    }));
                }
            }).catch((err) => {
                console.log('error in getting proposal winrate', err);
                setWinrateData((prev: any) => ({
                    ...prev,
                    loading: false,
                }));
            })
    }

    const getProposalStage = async (type?: string, from?: string, to?: string) => {
        setProposalStageData((prev: any) => ({
            ...prev,
            loading: true,
        }));
        await apiGet<any>(`/proposal/overview/stages?filter_type=${type}&filter_custom_from=${from}&filter_custom_to=${to}`)
            .then(res => {
                if (res?.data?.success) {
                    let stageData = res?.data?.data;
                    setShowCustomRangeModal(false);
                    setProposalStageData((prev: any) => ({
                        ...prev,
                        loading: false,
                        data: res?.data?.data
                    }));
                    setProposalStage((prev: any) => ({
                        ...prev,
                        series: [{
                            ...prev.series,
                            data: [stageData?.DRAFT, stageData?.AWAITING_ACCEPTANCE, stageData?.VIEWED, stageData?.ACCEPTED, stageData?.REJECTED, stageData?.EXPIRED]
                        }]
                    }))
                } else {
                    setProposalStageData((prev: any) => ({
                        ...prev,
                        loading: false,
                    }));
                }
            }).catch(err => {
                console.log('error in getting proposal stages', err);
                setProposalStageData((prev: any) => ({
                    ...prev,
                    loading: false,
                }));
            });
    }

    const getProposalStats = async (type?: string, from?: string, to?: string) => {
        setStatData((prev: any) => ({
            ...prev,
            loading: true,
        }));
        await apiGet<any>(`/proposal/overview/stat?filter_type=${type}&filter_custom_from=${from}&filter_custom_to=${to}`)
            .then(res => {
                if (res?.data?.success) {
                    setShowCustomRangeModal(false);
                    setStatData((prev: any) => ({
                        ...prev,
                        loading: false,
                        data: res?.data?.data
                    }));
                } else {
                    setStatData((prev: any) => ({
                        ...prev,
                        loading: false,
                    }));
                }
            })
            .catch(err => {
                console.log('error in getting proposal stats', err);
                setStatData((prev: any) => ({
                    ...prev,
                    loading: false,
                }));
            });
    }

    const getCurrentIcon = (type: string) => {
        switch (type) {
            case "CREATE":
                return <Plus className="w-4 h-4" />;
            case 'UPDATE':
                return <Pencil className="w-4 h-4" />;
            case 'UPDATE_STATUS':
                return <Flag className="w-4 h-4" />;
            case 'DELETE':
            case 'BULK_DELETE':
                return <Trash2 className="w-4 h-4" />;
            case 'SEND':
                return <Send className="w-4 h-4" />;
            case 'PROPOSAL_ACCEPTED':
                return <Check className="w-4 h-4" />;
            case 'PROPOSAL_REJECTED':
                return <X className="w-4 h-4" />;
            default:
                return <Activity className="w-4 h-4" />;
        }
    }

    useEffect(() => {
        getProposalStats(statData?.filter_type, statData?.filter_custom_from, statData?.filter_custom_to);
        getProposalStage(proposalStageData?.filter_type, proposalStageData?.filter_custom_from, proposalStageData?.filter_custom_to);
        getProposalRevenue(revenueData?.filter_type, revenueData?.filter_custom_from, revenueData?.filter_custom_to);
        getProposalWinrate(winrateData?.filter_type, winrateData?.filter_custom_from, winrateData?.filter_custom_to);
        getLatestProposals(latestProposals?.filter_type);
        getActivityList(activityData?.filter_type, activityData?.filter_custom_from, activityData?.filter_custom_to);
        let currentUser: string = Cookies.get("currentUser") || "";
            currentUser = currentUser ? JSON.parse(currentUser) : null;
            setUserData(currentUser || null);
    }, []);

    return (
        <>
            <Dialog open={showCustomRangeModal} onOpenChange={() => setShowCustomRangeModal(false)}>
                <DialogContent isClosable={false} className="w-[600px] rounded-[16px] py-6">
                    <DialogTitle></DialogTitle>
                    <Calendar
                        className="rounded-md border border-[#E2E4E9]"
                        captionLayout="dropdown"
                        mode="range"
                        numberOfMonths={2}
                        onSelect={handleDateChange}
                        selected={getSelectedDateRange()}
                    />
                    <DialogFooter>
                        <div className="flex items-center gap-2 justify-end">
                            <Button
                                variant="secondaryoutline"
                                className="w-full"
                                onClick={() => cancelDateRange()}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                className="w-full"
                                onClick={() => applyDateRange()}
                            >
                                Apply
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <div className="px-8 py-6">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                        <h1 className="font-[500]">Proposal Overview</h1>
                        <span className="text-[#525866] text-[12px]">A complete overview of your proposal activity, acceptance trends, and follow-up alerts.</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button onClick={() => addNewProposal()} variant="primary" className="bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]">
                            <Plus size={16} strokeWidth={2} color="white" />
                            Create Proposal
                        </Button>
                    </div>
                </div>
                <div className="space-y-4 pt-8">
                    <div className="bg-[#F2F3F9] rounded-[22px] p-4 h-[85vh] overflow-y-auto">
                        <div className="flex items-center justify-between">
                            <div className="bg-[#F5F5F5] rounded-[10px] border border-[#E5E5E5] flex items-center overflow-hidden">
                                <div
                                    className={`text-[11px] py-3 px-6 border-r border-[#E5E5E5] cursor-pointer ${statData.filter_type === 'today' ? 'bg-white' : ''}`}
                                    onClick={() => handleStatFilter('today')}
                                >
                                    Today
                                </div>
                                <div
                                    className={`text-[11px] py-3 px-6 border-r border-[#E5E5E5] cursor-pointer ${statData.filter_type === 'this_week' ? 'bg-white' : ''}`}
                                    onClick={() => handleStatFilter('this_week')}
                                >
                                    This Week
                                </div>
                                <div
                                    className={`text-[11px] py-3 px-6 border-r border-[#E5E5E5] cursor-pointer ${statData.filter_type === 'this_month' ? 'bg-white' : ''}`}
                                    onClick={() => handleStatFilter('this_month')}
                                >
                                    This Month
                                </div>
                                <div
                                    className={`text-[11px] py-3 px-6 border-r border-[#E5E5E5] cursor-pointer ${statData.filter_type === '6_month' ? 'bg-white' : ''}`}
                                    onClick={() => handleStatFilter('6_month')}
                                >
                                    6 Month
                                </div>
                                <div
                                    className={`text-[11px] py-3 px-6 border-r border-[#E5E5E5] cursor-pointer ${statData.filter_type === '1_year' ? 'bg-white' : ''}`}
                                    onClick={() => handleStatFilter('1_year')}
                                    >
                                        1 Years
                                    </div>
                                <div
                                    className={`text-[11px] py-3 px-6 cursor-pointer ${statData.filter_type === 'custom' ? 'bg-white' : ''}`}
                                    onClick={() => handleSelectCustom('stat')}
                                >
                                    Custom
                                </div>
                            </div>
                            <div>
                                <Button
                                    variant="secondaryoutline"
                                    className="flex items-center gap-2 bg-white hover:bg-white"
                                >
                                    <Download size={16} strokeWidth={2} />
                                    Download Report
                                </Button>
                            </div>
                        </div>
                        <div className="flex items-center justify-between w-full gap-4 mt-4">
                            <div className="flex flex-col gap-1 bg-white rounded-[16px] w-full">
                                <span className="text-[12px] text-[#525866] px-4 pt-4 pb-2">Total Proposals Sent</span>
                                <div className="flex items-center gap-1 px-4 pb-2">
                                    <span className="text-[20px]">{statData?.data?.totalSent}</span>
                                    <span
                                        className="text-[11px] border rounded-full px-2 py-1"
                                        style={{
                                            color: parseFloat(statData?.data?.increaseRate || 0) >= 0 ? '#287F6E' : '#FF0000',
                                            backgroundColor: parseFloat(statData?.data?.increaseRate || 0) >= 0 ? '#EFFEFA' : '#FFEBEB',
                                            borderColor: parseFloat(statData?.data?.increaseRate || 0) >= 0 ? '#40C4AA33' : '#FF0000'
                                        }}
                                    >
                                        {statData?.data?.increaseRate}%
                                    </span>
                                </div>
                                <div className="border-t border-[#E2E4E9] flex items-center justify-between p-3">
                                    <span className="text-[11px] cursor-pointer hover:underline">View Details</span>
                                    <span className="cursor-pointer"><MoveRight size={14} strokeWidth={2} /></span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 bg-white rounded-[16px] w-full">
                                <span className="text-[12px] text-[#525866] px-4 pt-4 pb-2">Revenue in Pipeline</span>
                                <div className="flex items-center gap-1 px-4 pb-2">
                                    <span className="text-[20px]">{formatUSD(statData?.data?.totalRevenue || 0)}</span>
                                </div>
                                <div className="border-t border-[#E2E4E9] flex items-center justify-between p-3">
                                    <span className="text-[11px] cursor-pointer hover:underline">View Details</span>
                                    <span className="cursor-pointer"><MoveRight size={14} strokeWidth={2} /></span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 bg-white rounded-[16px] w-full">
                                <span className="text-[12px] text-[#525866] px-4 pt-4 pb-2">Avg. Proposal Turnaround Time</span>
                                <div className="flex items-center gap-1 px-4 pb-2">
                                    <span className="text-[20px]">{statData?.data?.avgTurnaroundTime || 0} days</span>
                                </div>
                                <div className="border-t border-[#E2E4E9] flex items-center justify-between p-3">
                                    <span className="text-[11px] cursor-pointer hover:underline">View Details</span>
                                    <span className="cursor-pointer"><MoveRight size={14} strokeWidth={2} /></span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 bg-white rounded-[16px] w-full">
                                <span className="text-[12px] text-[#525866] px-4 pt-4 pb-2">Avg. Proposal Response Time</span>
                                <div className="flex items-center gap-1 px-4 pb-2">
                                    <span className="text-[20px]">{statData?.data?.avgResponseTime || 0} days</span>
                                </div>
                                <div className="border-t border-[#E2E4E9] flex items-center justify-between p-3">
                                    <span className="text-[11px] cursor-pointer hover:underline">View Details</span>
                                    <span className="cursor-pointer"><MoveRight size={14} strokeWidth={2} /></span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 bg-white rounded-[16px] w-full">
                                <span className="text-[12px] text-[#525866] px-4 pt-4 pb-2">Proposal Win Rate</span>
                                <div className="flex items-center gap-1 px-4 pb-2">
                                    <span className="text-[20px]">{statData?.data?.proposalWinRate || 0}%</span>
                                </div>
                                <div className="border-t border-[#E2E4E9] flex items-center justify-between p-3">
                                    <span className="text-[11px] cursor-pointer hover:underline">View Details</span>
                                    <span className="cursor-pointer"><MoveRight size={14} strokeWidth={2} /></span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 w-full mt-4">
                            <div className="w-[65%]">
                                <div className="bg-white rounded-[16px] p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[14px] font-[550]">Proposal Stage Distribution</span>
                                        <SearchableSelect
                                            options={stageDurationOptions}
                                            value={proposalStageData?.filter_type}
                                            onValueChange={(value) => handleChangeStageFilterType(value)}
                                            placeholder="Select Duration"
                                            selectClassName="w-[150px] float-right"
                                            showAsDropdown={true}
                                        />
                                    </div>
                                    <div className="flex items-center mt-4">
                                        <div className="flex flex-col border-r border-[#E2E4E9] w-[17%]">
                                            <span className="text-[12px] text-[#868C98]">Draft</span>
                                            <span>{proposalStageData?.data?.DRAFT || 0}</span>
                                        </div>
                                        <div className="flex flex-col border-r border-[#E2E4E9] w-[17%] ps-4">
                                            <span className="text-[12px] text-[#868C98]">Awaiting</span>
                                            <span>{proposalStageData?.data?.AWAITING_ACCEPTANCE || 0}</span>
                                        </div>
                                        <div className="flex flex-col border-r border-[#E2E4E9] w-[17%] ps-4">
                                            <span className="text-[12px] text-[#868C98]">Viewed</span>
                                            <span>{proposalStageData?.data?.VIEWED || 0}</span>
                                        </div>
                                        <div className="flex flex-col border-r border-[#E2E4E9] w-[17%] ps-4">
                                            <span className="text-[12px] text-[#868C98]">Accepted</span>
                                            <span>{proposalStageData?.data?.ACCEPTED || 0}</span>
                                        </div>
                                        <div className="flex flex-col border-r border-[#E2E4E9] w-[17%] ps-4">
                                            <span className="text-[12px] text-[#868C98]">Declined</span>
                                            <span>{proposalStageData?.data?.REJECTED || 0}</span>
                                        </div>
                                        <div className="flex flex-col w-[17%] ps-4">
                                            <span className="text-[12px] text-[#868C98]">Expired</span>
                                            <span>{proposalStageData?.data?.EXPIRED || 0}</span>
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <Chart
                                            options={proposalStage.options}
                                            series={proposalStage.series}
                                            type="bar"
                                            width="100%"
                                            height="280px"
                                        />
                                    </div>
                                </div>
                                <div className="bg-white rounded-[16px] p-4 mt-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[14px] font-[550]">Proposal Win Rate</span>
                                        <SearchableSelect
                                            options={winRateDurationOptions}
                                            value={winrateData?.filter_type}
                                            onValueChange={(value) => handleChangeWinRateFilterType(value)}
                                            placeholder="Select Duration"
                                            selectClassName="w-[150px] float-right"
                                            showAsDropdown={true}
                                        />
                                    </div>
                                    <div className="mt-4">
                                        <Chart
                                            options={winRateChartData.options}
                                            series={winRateChartData.series}
                                            type="area"
                                            width="100%"
                                            height="280px"
                                        />
                                    </div>
                                </div>
                                <div className="bg-white rounded-[16px] p-4 mt-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[14px] font-[550]">Latest Proposal</span>
                                        <div className="bg-[#F5F5F5] rounded-[10px] border border-[#E5E5E5] flex items-center overflow-hidden">
                                            <div onClick={() => handleProposalTypeChange('high_value')} className={`text-[11px] py-3 px-6 border-r border-[#E5E5E5] cursor-pointer ${latestProposals?.filter_type === 'high_value' ? 'bg-white' : ''}`}>High Value</div>
                                            <div onClick={() => handleProposalTypeChange('starting_soon')} className={`text-[11px] py-3 px-6 border-r border-[#E5E5E5] cursor-pointer ${latestProposals?.filter_type === 'starting_soon' ? 'bg-white' : ''}`}>Starting Soon</div>
                                            <div onClick={() => handleProposalTypeChange('ending_soon')} className={`text-[11px] py-3 px-6 cursor-pointer ${latestProposals?.filter_type === 'ending_soon' ? 'bg-white' : ''}`}>Ending Soon</div>
                                        </div>
                                    </div>
                                    {latestProposals?.loading ?
                                            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-5">
                                                <Spinner />
                                                <p className="text-sm text-gray-600">Loading...</p>
                                            </div>
                                        : latestProposals?.data?.length > 0 ?
                                            <div className="mt-4">
                                                <ListTable
                                                    columns={validProposalColums}
                                                    data={latestProposals?.data || []}
                                                    showCheckBox={false}
                                                    showPagination={false}
                                                    pagination={{ page: 1, limit: 10, totalPage: 1 }}
                                                    onPageChange={() => { }}
                                                    loading={latestProposals?.loading}
                                                    showAction={false}
                                                    renderRow={(item: any) => (
                                                        <tr key={item.id} className="hover:bg-gray-50 border border-[#E5E5E5]">
                                                            <td className={`px-4 py-3 font-medium`}>
                                                                {item.client?.client_name}
                                                            </td>
                                                            <td className={`px-4 py-3`}>
                                                                <div className="font-medium">{item.proposal_name}</div>
                                                                <div className="text-xs text-gray-400">
                                                                    {item.id.slice(0, 8)}
                                                                </div>
                                                            </td>
                                                            <td className={`px-4 py-3 w-fit text-nowrap`}>
                                                                <StatusBadge status={item.status} />
                                                            </td>
                                                            <td className="px-4 py-3 text-[13px]">
                                                                {latestProposals?.filter_type === 'high_value' ? formatUSD(item?.service_total_amount || 0)
                                                                    : latestProposals?.filter_type === 'starting_soon' ? item?.contract_start_date ? format(item?.contract_start_date, 'dd MMM yyyy') : ''
                                                                    : latestProposals?.filter_type === 'ending_soon' ? item?.contract_end_date ? format(item?.contract_end_date, 'dd MMM yyyy') : ''
                                                                    : ''
                                                                }
                                                            </td>
                                                        </tr>
                                                    )}
                                                />
                                                <div className="flex w-full mt-4">
                                                    <Button
                                                        variant='secondaryoutline'
                                                        className="flex items-center gap-1 w-full"
                                                        onClick={() => router.push('/proposal/list')}
                                                    >
                                                        View All
                                                    </Button>
                                                </div>
                                            </div>
                                            :
                                            <div className="flex flex-col items-center justify-center gap-2 max-w-[60%] mx-auto my-8">
                                                <img
                                                    src="/assets/components/no-data.svg"
                                                    alt="No data"
                                                    className="w-[100px] h-[100px]"
                                                />
                                                <div className="text-[16px] font-[450] mt-4">No Proposals Yet</div>
                                                <div className="text-[#525866] text-[14px] font-[350] text-center">You haven’t created any proposals. New proposals will appear here along with their status and value.</div>
                                                <Button
                                                    variant='primary'
                                                    className="flex items-center gap-1"
                                                    onClick={() => addNewProposal()}
                                                >
                                                    <Plus size={16} strokeWidth={2} color="white" />
                                                    Create Proposal
                                                </Button>
                                            </div>}
                                </div>
                            </div>
                            <div className="w-[35%]">
                                {userData?.role == 'ADMIN' &&<div className="bg-white rounded-[16px] p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[14px] font-[550]">Revenue in Pipeline</span>
                                        <SearchableSelect
                                            options={stageDurationOptions}
                                            value={revenueData?.filter_type}
                                            onValueChange={(value) => handleChangeRevenueFilter(value)}
                                            placeholder="Select Duration"
                                            selectClassName="w-[150px] float-right"
                                            showAsDropdown={true}
                                        />
                                    </div>
                                    <div className="mt-8 relative">
                                        <Chart
                                            options={revenueChartData.options}
                                            series={revenueChartData.series}
                                            type="donut"
                                            height="330px"
                                        />
                                        <div className="flex flex-col items-center justify-center absolute top-[27%] left-[32%]">
                                            <span className="text-[22px]">{formatUSD(revenueData?.data?.totalPipelineRevenue || 0)}</span>
                                            <span className="text-[12px] text-[#525866]">In Active Proposal</span>
                                        </div>
                                        <div className="border-t border-[#E2E4E9] flex items-center justify-between p-4 absolute bottom-[10%] w-full">
                                            <div className="flex flex-col gap-1 justify-center">
                                                <span>{formatUSD(revenueData?.data?.sentAmount || 0)}</span>
                                                <span className="flex items-center gap-1 text-[#525866] text-[12px]"><span><Dot size={16} strokeWidth={10} color="#375DFB" /></span>Sent</span>
                                            </div>
                                            <div className="flex flex-col gap-1 justify-center">
                                                <span>{formatUSD(revenueData?.data?.viewedAmount || 0)}</span>
                                                <span className="flex items-center gap-1 text-[#525866] text-[12px]"><span><Dot size={16} strokeWidth={10} color="#F17B2C" /></span>View</span>
                                            </div>
                                            <div className="flex flex-col gap-1 justify-center items-center">
                                                <span>{formatUSD(revenueData?.data?.acceptedAmount || 0)}</span>
                                                <span className="flex items-center gap-1 text-[#525866] text-[12px]"><span><Dot size={16} strokeWidth={10} color="#35B9E9" /></span>Accepted</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>}

                                <div className="bg-white rounded-[16px] p-4 mt-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[14px] font-[550]">Activity</span>
                                        <SearchableSelect
                                            options={stageDurationOptions}
                                            value={activityData?.filter_type}
                                            onValueChange={(value) => handleChangeActivityFilter(value)}
                                            placeholder="Select Duration"
                                            selectClassName="w-[150px] float-right"
                                            showAsDropdown={true}
                                        />
                                    </div>
                                    {activityData?.loading ?
                                        <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-5">
                                                <Spinner />
                                                <p className="text-sm text-gray-600">Loading...</p>
                                            </div>
                                        :
                                        activityData?.data?.length > 0 ?
                                        <div className="mt-4 flex flex-col gap-4 h-[57.5rem] overflow-auto">
                                            {activityData?.data?.map((item: any, index: number) => (
                                                <div key={index} className="border border-[#EAEEF1] rounded-[12px] p-3">
                                                    <div className="flex items-start gap-2">
                                                        <div className="bg-[#EBF1FF] p-3 rounded-full flex items-center justify-center">{getCurrentIcon(item?.type)}</div>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-[13px]" dangerouslySetInnerHTML={{__html: item?.message}}></span>
                                                            <span className="text-[11px] text-[#737373] font-[400]">{getCreatedTime(item?.created_at)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        :
                                        <div className="flex flex-col items-center justify-center gap-2  mx-auto my-8">
                                            <img
                                                src="/assets/components/no-data.svg"
                                                alt="No data"
                                                className="w-[100px] h-[100px]"
                                            />
                                            <div className="text-[16px] font-[450] mt-4">No Recent Activity</div>
                                            <div className="text-[#525866] text-[14px] font-[350] text-center">There haven’t been any updates yet. All proposal movements and client interactions will appear here once activity begins.</div>
                                        </div>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}