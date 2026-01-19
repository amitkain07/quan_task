'use client';
import { useEffect, useState } from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, ExportIcon, Input, Label, LabelInput, useToast } from "@spmfrontend/ui-components";
import { ArrowLeft, Plus, Search, Trash, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from 'uuid';
import { useRouter } from "next/navigation";
import CreateEditService from "../CreateEditService";
export default function PackageCreatePage() {
    const router = useRouter();
    const toast = useToast();
    const [openDiscardDialog,setOpenDiscardDialog]=useState(false)
    const [currentPackage, setCurrentPackage] = useState<any>(null)
    const [servicesList, setServicesList] = useState<any>([]);
    const [addServiceIndex, setAddServiceIndex] = useState(null);
    const [showServiceListModal, setShowServiceListModal] = useState(false);
    const [selectedServiceData, setSelectedServiceData] = useState<any>([]);
    const [currentSelectedService, setCurrentSelectedService] = useState<any>([]);
    const [showServiceTypeModal, setShowServiceTypeModal] = useState(false);
    const [currentPackageName, setCurrentPackageName] = useState("");


 const DUMMY_SERVICE_LIST = [
  {
    id: 1,
    service_name: "Website Design",
    price_type: "FIXED",
    price: "300",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "10",
    discount_type: "PERCENTAGE",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 100,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 2,
    service_name: "Hourly Consultation",
    price_type: "UNIT_PRICE",
    price: "50",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "custom",
    tax_custom_rate: "7.5",
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: "per_hour",
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 3,
    service_name: "Minimum Setup Fee",
    price_type: "MINIMUM_PRICE",
    price: "150",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "0",
    discount_type: "FIXED",
    tax_rate: "0",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 4,
    service_name: "Design Range Package",
    price_type: "PRICE_RANGE",
    price: "150",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: true,
    price_charge_type: null,
    price_range_start: "100",
    price_range_end: "250"
  },
  {
    id: 5,
    service_name: "Included Training",
    price_type: "INCLUDED",
    price: "0",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "0",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 6,
    service_name: "Branding Add-on",
    price_type: "FIXED",
    price: "250",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "20",
    discount_type: "FIXED",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 50,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 7,
    service_name: "SEO Monthly",
    price_type: "UNIT_PRICE",
    price: "80",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "5",
    discount_type: "PERCENTAGE",
    tax_rate: "custom",
    tax_custom_rate: "5",
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: "per_month",
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 8,
    service_name: "Onsite Setup (min)",
    price_type: "MINIMUM_PRICE",
    price: "300",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "FIXED",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 100,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 9,
    service_name: "Campaign Strategy (range)",
    price_type: "PRICE_RANGE",
    price: "350",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: true,
    price_charge_type: null,
    price_range_start: "300",
    price_range_end: "800"
  },
  {
    id: 10,
    service_name: "Micro-Campaigns",
    price_type: "FIXED",
    price: "45",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "0",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 11,
    service_name: "Monitoring Add-on",
    price_type: "FIXED",
    price: "135",
    quantity: 1,
    billing_mode: "AUTOMATIC",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "10",
    tax_custom_rate: null,
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: null,
    price_range_start: null,
    price_range_end: null
  },
  {
    id: 12,
    service_name: "Workshop — Half day",
    price_type: "UNIT_PRICE",
    price: "450",
    quantity: 1,
    billing_mode: "MANUAL",
    discount: "0",
    discount_type: "PERCENTAGE",
    tax_rate: "custom",
    tax_custom_rate: "7",
    tax: null,
    deposit_amount: 0,
    is_optional: false,
    price_charge_type: "per_workshop",
    price_range_start: null,
    price_range_end: null
  }
];


const DUMMY_SERVICE_GROUPS = [
  {
    id: 1,
    package: "Starter Package",
    type: "recurring",
    service_subtotal: 1550,
    tax_rate_enabled: true,
    showServiceSetting: false,
    services: [
      {
        id: 1,
        service_name: "Website Design",
        price_type: "FIXED",
        price: "300",
        quantity: 2,
        billing_mode: "AUTOMATIC",
        discount: "10",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 100,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: 2,
        service_name: "Hourly Consultation",
        price_type: "UNIT_PRICE",
        price: "50",
        quantity: 4,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "7.5",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: 3,
        service_name: "Setup Fee",
        price_type: "MINIMUM_PRICE",
        price: "150",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "FIXED",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: 4,
        service_name: "Design Options",
        price_type: "PRICE_RANGE",
        price: "150",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: 5,
        service_name: "Included Training",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: 6,
        service_name: "Branding Add-on",
        price_type: "FIXED",
        price: "250",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "20",
        discount_type: "FIXED",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 50,
        is_optional: false,
        price_charge_type: null
      }
    ]
  },

  {
    id: 2,
    package: "Starter Package",
    package_id: 1,
    type: "one_off",
    service_subtotal: 1240,
    tax_rate_enabled: false,
    showServiceSetting: false,
    services: [
      {
        id: 1,
        service_name: "Landing Page Build",
        price_type: "FIXED",
        price: "400",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 50,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: 2,
        service_name: "Consulting Session",
        price_type: "UNIT_PRICE",
        price: "80",
        quantity: 3,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "5",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: 3,
        service_name: "Domain Setup",
        price_type: "MINIMUM_PRICE",
        price: "100",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "10",
        discount_type: "FIXED",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: 4,
        service_name: "SEO Package",
        price_type: "PRICE_RANGE",
        price: "300",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: 5,
        service_name: "Reporting",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: 6,
        service_name: "Extra Revisions",
        price_type: "FIXED",
        price: "150",
        quantity: 2,
        billing_mode: "MANUAL",
        discount: "5",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      }
    ]
  },

  {
    id: 2,
    package: "Growth Pack",
    package_id: 2,
    type: "recurring",
    service_subtotal: 1560,
    tax_rate_enabled: true,
    showServiceSetting: false,
    services: [
      {
        id: "g3-s1",
        service_name: "Platform Maintenance",
        price_type: "FIXED",
        price: "500",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 200,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g3-s2",
        service_name: "Support Hours",
        price_type: "UNIT_PRICE",
        price: "60",
        quantity: 5,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "8",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: "g3-s3",
        service_name: "Onboarding Fee",
        price_type: "MINIMUM_PRICE",
        price: "250",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "25",
        discount_type: "FIXED",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 50,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g3-s4",
        service_name: "Campaign Management",
        price_type: "PRICE_RANGE",
        price: "250",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: "g3-s5",
        service_name: "Training",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g3-s6",
        service_name: "Analytics Add-on",
        price_type: "FIXED",
        price: "120",
        quantity: 3,
        billing_mode: "AUTOMATIC",
        discount: "10",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      }
    ]
  },

  {
    id: "g-4",
    package: "Growth Pack",
    type: "deposit",
    service_subtotal: 620,
    tax_rate_enabled: false,
    showServiceSetting: false,
    services: [
      {
        id: "g4-s1",
        service_name: "Project Deposit",
        price_type: "FIXED",
        price: "200",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 200,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g4-s2",
        service_name: "Scoping Hours",
        price_type: "UNIT_PRICE",
        price: "75",
        quantity: 2,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "6",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: "g4-s3",
        service_name: "Baseline Config",
        price_type: "MINIMUM_PRICE",
        price: "100",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "FIXED",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g4-s4",
        service_name: "UX Work",
        price_type: "PRICE_RANGE",
        price: "120",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: "g4-s5",
        service_name: "Quick Audit",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g4-s6",
        service_name: "Minor Customisation",
        price_type: "FIXED",
        price: "90",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      }
    ]
  },

  {
    id: "g-5",
    package: "Enterprise Pack",
    type: "recurring",
    service_subtotal: 2900,
    tax_rate_enabled: true,
    showServiceSetting: false,
    services: [
      {
        id: "g5-s1",
        service_name: "Enterprise Hosting",
        price_type: "FIXED",
        price: "1200",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 500,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g5-s2",
        service_name: "Dedicated Hours",
        price_type: "UNIT_PRICE",
        price: "150",
        quantity: 2,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "9",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: "g5-s3",
        service_name: "Onsite Setup",
        price_type: "MINIMUM_PRICE",
        price: "500",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "50",
        discount_type: "FIXED",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 100,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g5-s4",
        service_name: "Integration Work",
        price_type: "PRICE_RANGE",
        price: "600",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: "g5-s5",
        service_name: "Compliance Training",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g5-s6",
        service_name: "Reporting Suite",
        price_type: "FIXED",
        price: "250",
        quantity: 2,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      }
    ]
  },

  {
    id: "g-6",
    package: "Enterprise Pack",
    type: "one_off",
    service_subtotal: 1020,
    tax_rate_enabled: true,
    showServiceSetting: false,
    services: [
      {
        id: "g6-s1",
        service_name: "Custom Integration",
        price_type: "FIXED",
        price: "350",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 100,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g6-s2",
        service_name: "Expert Hours",
        price_type: "UNIT_PRICE",
        price: "95",
        quantity: 2,
        billing_mode: "MANUAL",
        discount: "10",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "8",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: "g6-s3",
        service_name: "Security Audit",
        price_type: "MINIMUM_PRICE",
        price: "180",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "FIXED",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g6-s4",
        service_name: "Optimization",
        price_type: "PRICE_RANGE",
        price: "170",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: "g6-s5",
        service_name: "Knowledge Transfer",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g6-s6",
        service_name: "Small Fixes",
        price_type: "FIXED",
        price: "60",
        quantity: 3,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      }
    ]
  },

  {
    id: "g-7",
    package: null,
    type: "one_off",
    service_subtotal: 680,
    tax_rate_enabled: false,
    showServiceSetting: false,
    services: [
      {
        id: "g7-s1",
        service_name: "Micro-site",
        price_type: "FIXED",
        price: "75",
        quantity: 4,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g7-s2",
        service_name: "Quick Consulting",
        price_type: "UNIT_PRICE",
        price: "20",
        quantity: 10,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "5",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: "g7-s3",
        service_name: "Setup Min",
        price_type: "MINIMUM_PRICE",
        price: "50",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "FIXED",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g7-s4",
        service_name: "Small Campaign",
        price_type: "PRICE_RANGE",
        price: "50",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: "g7-s5",
        service_name: "Intro Training",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g7-s6",
        service_name: "One-off Tweak",
        price_type: "FIXED",
        price: "100",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      }
    ]
  },

  {
    id: "g-8",
    package: "Custom Pack",
    type: "recurring",
    service_subtotal: 855,
    tax_rate_enabled: true,
    showServiceSetting: false,
    services: [
      {
        id: "g8-s1",
        service_name: "Managed Service",
        price_type: "FIXED",
        price: "225",
        quantity: 2,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 150,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g8-s2",
        service_name: "Extra Hours",
        price_type: "UNIT_PRICE",
        price: "40",
        quantity: 3,
        billing_mode: "MANUAL",
        discount: "5",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "7",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: "g8-s3",
        service_name: "Starter Min",
        price_type: "MINIMUM_PRICE",
        price: "90",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "FIXED",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g8-s4",
        service_name: "Optimization",
        price_type: "PRICE_RANGE",
        price: "90",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: "g8-s5",
        service_name: "Onboard",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g8-s6",
        service_name: "Monitoring Add-on",
        price_type: "FIXED",
        price: "135",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      }
    ]
  },

  {
    id: "g-9",
    package: "Marketing Pack",
    type: "one_off",
    service_subtotal: 790,
    tax_rate_enabled: true,
    showServiceSetting: false,
    services: [
      {
        id: "g9-s1",
        service_name: "Landing & Copy",
        price_type: "FIXED",
        price: "275",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 50,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g9-s2",
        service_name: "Workshop Hours",
        price_type: "UNIT_PRICE",
        price: "65",
        quantity: 2,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "custom",
        tax_custom_rate: "7",
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: "per_hour"
      },
      {
        id: "g9-s3",
        service_name: "Creative Min",
        price_type: "MINIMUM_PRICE",
        price: "110",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "15",
        discount_type: "FIXED",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g9-s4",
        service_name: "Ad Spend",
        price_type: "PRICE_RANGE",
        price: "140",
        quantity: 1,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "10",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null
      },
      {
        id: "g9-s5",
        service_name: "Post-launch Support",
        price_type: "INCLUDED",
        price: "0",
        quantity: 1,
        billing_mode: "AUTOMATIC",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      },
      {
        id: "g9-s6",
        service_name: "Micro-campaigns",
        price_type: "FIXED",
        price: "45",
        quantity: 4,
        billing_mode: "MANUAL",
        discount: "0",
        discount_type: "PERCENTAGE",
        tax_rate: "0",
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null
      }
    ]
  }
];

const DUMMY_SELECTED_SERVICE_DATA = [
  {
    // ungrouped card
    package: '',
    package_id: null,
    type: 'recurring',
    service_subtotal: 200.0, // bookkeeping + payroll
    service_duration_type: 'MONTHS',
    service_duration: 1,
    service_billing_on: 'ACCEPTANCE',
    service_billing_start_date: Date.now(),
    service_card_id: 'card-ungrouped-1',
    tax_rate_enabled: false,
    showServiceSetting: false,
    services: [
      {
        id: 'svc-bookkeeping-1',
        service_name: 'Monthly Bookkeeping',
        price_type: 'fixed',
        price: '150.00',
        quantity: 1,
        billing_mode: 'MONTHLY',
        discount: '0',
        discount_type: 'fixed',
        tax_rate: 10, // percent
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null,
        price_range_start: null,
        price_range_end: null,
      },
      {
        id: 'svc-payroll-1',
        service_name: 'Payroll Processing',
        price_type: 'per_unit',
        price: '10.00',
        quantity: 5,
        billing_mode: 'MONTHLY',
        discount: '0',
        discount_type: 'fixed',
        tax_rate: 10,
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null,
        price_range_start: null,
        price_range_end: null,
      },
    ],
  },

  {
    // package group
    package: 'Package A',
    package_id: 'pkg-a-001',
    type: 'recurring',
    service_subtotal: 2250.0,
    service_duration_type: 'MONTHS',
    service_duration: 3,
    service_billing_on: 'ACCEPTANCE',
    service_billing_start_date: Date.now(),
    service_card_id: 'card-package-a-1',
    tax_rate_enabled: true,
    showServiceSetting: false,
    services: [
      {
        id: 'svc-website-1',
        service_name: 'Website Setup',
        price_type: 'fixed',
        price: '1200.00',
        quantity: 1,
        billing_mode: 'ONE_TIME',
        discount: '0',
        discount_type: 'fixed',
        tax_rate: 10,
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null,
        price_range_start: null,
        price_range_end: null,
      },
      {
        id: 'svc-seo-1',
        service_name: 'SEO - Monthly',
        price_type: 'fixed',
        price: '250.00',
        quantity: 3,
        billing_mode: 'MONTHLY',
        discount: '50.00', // fixed discount on the group member
        discount_type: 'fixed',
        tax_rate: 10,
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null,
        price_range_start: null,
        price_range_end: null,
      },
      {
        id: 'svc-logo-optional-1',
        service_name: 'Logo Design (optional)',
        price_type: 'fixed',
        price: '300.00',
        quantity: 1,
        billing_mode: 'ONE_TIME',
        discount: '0',
        discount_type: 'fixed',
        tax_rate: 10,
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: true,
        price_charge_type: null,
        price_range_start: null,
        price_range_end: null,
      },
    ],
  },

  {
    // one-off / consulting card in Package B
    package: 'Package B',
    package_id: 'pkg-b-001',
    type: 'one-off',
    service_subtotal: 750.0,
    service_duration_type: 'HOURS',
    service_duration: 10,
    service_billing_on: 'ON_COMPLETE',
    service_billing_start_date: Date.now(),
    service_card_id: 'card-package-b-1',
    tax_rate_enabled: true,
    showServiceSetting: false,
    services: [
      {
        id: 'svc-consulting-1',
        service_name: 'Consulting (hourly)',
        price_type: 'hourly',
        price: '75.00',
        quantity: 10,
        billing_mode: 'ONE_TIME',
        discount: '0',
        discount_type: 'fixed',
        tax_rate: 15,
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 0,
        is_optional: false,
        price_charge_type: null,
        price_range_start: null,
        price_range_end: null,
      },
    ],
  },

  {
    // example card with deposit and price range
    package: '',
    package_id: null,
    type: 'one-off',
    service_subtotal: 100.0,
    service_duration_type: 'ONETIME',
    service_duration: 1,
    service_billing_on: 'ACCEPTANCE',
    service_billing_start_date: Date.now(),
    service_card_id: 'card-ungrouped-2',
    tax_rate_enabled: false,
    showServiceSetting: false,
    services: [
      {
        id: 'svc-custom-range-1',
        service_name: 'Custom Scope (range)',
        price_type: 'fixed',
        price: '0.00',
        quantity: 1,
        billing_mode: 'ONE_TIME',
        discount: '0',
        discount_type: 'fixed',
        tax_rate: 0,
        tax_custom_rate: null,
        tax: null,
        deposit_amount: 100, // contains a deposit amount
        is_optional: false,
        price_charge_type: 'range',
        price_range_start: '100.00',
        price_range_end: '200.00',
      },
    ],
  },
];

    useEffect(() => {
        setServicesList(DUMMY_SERVICE_LIST);
    }, []);

        const calculateServiceSubtotal = (services: any) => {
        let total = 0;
        services?.map((item: any) => {
            switch (item.price_type) {
                case 'FIXED':
                    total += item.price * item.quantity;
                    break;
                case 'MINIMUM_PRICE':
                    total += item.price ? parseFloat(item.price) : 0;
                    break;
                case 'PRICE_RANGE':
                    total += item.price_range_start ? parseFloat(item.price_range_start) : 0;
                    break;
                default:
                    break;
            }
        })
        return total;
    }

    const createSelectedService = (service: any) => ({
  ...service,                 // includes master id
  selected_service_id: uuidv4(), // UNIQUE per add
});


        const handleSelectService = (service: any) => {
            const selectedService = createSelectedService(service);
            if (addServiceIndex !== null) {
                let currentServiceData = [...selectedServiceData];
                currentServiceData[addServiceIndex].services.push(selectedService);
                currentServiceData[addServiceIndex].service_subtotal = calculateServiceSubtotal(currentServiceData[addServiceIndex].services);
                setSelectedServiceData(currentServiceData);
                setAddServiceIndex(null);
                setShowServiceListModal(false);
            } else {
                setCurrentSelectedService(selectedService);
                setShowServiceTypeModal(true);
                setShowServiceListModal(false);
            }
        }

          const handleDiscardPackage =() => {
          setOpenDiscardDialog(false)
          router.push("list")
        }

            const handleServiceClose = () => {
                setShowServiceListModal(false);
                setAddServiceIndex(null);
            }

             const selectSeriveType = (type: any) => {
                    let currentServiceData = [...selectedServiceData];
                    if (currentServiceData.length == 0) {
                        currentServiceData[0] = {
                            type: type,
                            package: currentPackage ? currentPackage : '',
                            service_subtotal: calculateServiceSubtotal([currentSelectedService]),
                            service_duration_type: 'MONTHS',
                            service_duration: 1,
                            service_billing_on: 'ACCEPTANCE',
                            service_billing_start_date: Date.now(),
                            service_card_id: uuidv4(),
                            services: [currentSelectedService],
                            tax_rate_enabled: false
                        };
                    } else {
                        let newData = {
                            type: type,
                            package: currentPackage ? currentPackage : '',
                            service_subtotal: calculateServiceSubtotal([currentSelectedService]),
                            service_duration_type: 'MONTHS',
                            service_duration: 1,
                            service_billing_on: 'ACCEPTANCE',
                            service_billing_start_date: Date.now(),
                            service_card_id: uuidv4(),
                            services: [currentSelectedService],
                            tax_rate_enabled: false
                        }
                        currentServiceData.push(newData);
                    }
                    setSelectedServiceData(currentServiceData);
                    setCurrentSelectedService(null);
                    setShowServiceTypeModal(false);
                }
            
        

    return (
        <>
            <div className="px-8 py-6">
                <Dialog open={showServiceListModal} onOpenChange={handleServiceClose}>
                    <DialogContent className="w-[500px] p-0">
                        <DialogHeader className="border-b border-[#E2E4E9] py-4 px-5 flex flex-col gap-4">
                            <DialogTitle className="text-[15px] font-[500]">Select Services</DialogTitle>
                            <div className="relative">
                                <Search color="#868C98" size={18} className="absolute left-2 top-1/2 -translate-y-1/2" />
                                <Input
                                    type="text"
                                    placeholder="Search services..."
                                    className="w-full ps-8"
                                />
                            </div>
                        </DialogHeader>
                        <div className="flex flex-col gap-3 px-3 max-h-[35vh] overflow-y-auto">
                            {servicesList.map((service: any, index: any) => (
                                <span
                                    key={`${index}_${service.service_name}`}
                                    className="px-4 py-2 cursor-pointer hover:bg-[#f1f5f9] rounded-md"
                                    onClick={() => handleSelectService(service)}
                                >
                                    {service.service_name}
                                </span>
                            ))}
                        </div>
                        <DialogFooter className="border-t border-[#E2E4E9] p-3">
                            <Button
                                variant="secondaryoutline"
                                className="w-full flex items-center justify-center gap-2"
                            >
                                <Plus size={14} />
                                Add Services
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                                <Dialog open={openDiscardDialog}>
                    <DialogContent isClosable={false} className="p-0 min-w-[25rem]">
                    <DialogTitle></DialogTitle>
                    <div className="flex flex-col items-center gap-2 px-6 pt-6">
                        <div className="flex justify-center items-center w-10 h-10 rounded-lg bg-[#FDEDF0]">
                        <Trash2 size={20} className="text-red-600" />
                        </div>
                        <h3 className="text-base font-[600] text-center">
                        Discard Package?
                        </h3>
                    </div>
                    <div className="flex flex-col items-center px-6 max-w-[25rem]">
                        <span className="text-[12px] text-[#525866] ">{`Are you sure you want to discard ${
                        currentPackage?.package
                            ? `"${currentPackage.package}"`
                            : "this package"
                        }?`}</span>
                    </div>
                    <DialogFooter className="border-t border-t-[#E2E4E9] py-4 px-6 justify-center">
                        <DialogTrigger asChild>
                        <Button
                            variant="secondaryoutline"
                            className="w-full"
                            onClick={() => setOpenDiscardDialog(false)}
                        >
                            Cancel
                        </Button>
                        </DialogTrigger>
                        <DialogTrigger asChild>
                        <Button
                            variant="danger"
                            className="w-full"
                            onClick={() => handleDiscardPackage()}
                        >
                            Discard
                        </Button>
                        </DialogTrigger>
                    </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={showServiceTypeModal} onOpenChange={setShowServiceTypeModal}>
                    <DialogContent isClosable={false} className="w-[750px] p-0">
                        <DialogHeader className="py-4 px-5 flex items-center">
                            <DialogTitle className="text-[15px] font-[500]">What type of service?</DialogTitle>
                        </DialogHeader>
                        <div className="flex items-center justify-center gap-3 p-4">
                            <div onClick={() => selectSeriveType('recurring')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
                                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                    <img
                                        src="/assets/components/recurring.svg"
                                        alt="Recurring Logo"
                                        className="w-5"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="font-[450] text-[15px]">Recurring</span>
                                    <span className="text-[#525866]">Billed on a regular schedule</span>
                                </div>
                            </div>
                            <div onClick={() => selectSeriveType('one_off')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
                                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                    <img
                                        src="/assets/components/one-off.svg"
                                        alt="One Off Logo"
                                        className="w-5"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="font-[450] text-[15px]">One Off</span>
                                    <span className="text-[#525866]">A single service billed once only.</span>
                                </div>
                            </div>
                            <div onClick={() => selectSeriveType('deposit')} className="cursor-pointer flex flex-col justify-around items-start gap-2 border border-[#E2E4E9] p-5 rounded-[10px] w-[16rem] h-[11.3rem] duration-200 hover:bg-[#F6F8FA] hover:scale-[1.02] hover:border-[#C2D6FF] hover:shadow-[0px_4px_20px_rgba(55,93,251,0.2)]">
                                <div className="bg-[#EBF1FF] p-3 rounded-[8px]">
                                    <img
                                        src="/assets/components/deposit.svg"
                                        alt="Deposit Logo"
                                        className="w-5"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="font-[450] text-[15px]">Deposit</span>
                                    <span className="text-[#525866]">An upfront amount paid before the work begins.</span>
                                </div>
                            </div>
                        </div>
                        <DialogDescription>
                        </DialogDescription>
                    </DialogContent>
                </Dialog>
                <CreateEditService 
                 mode ="create"
                 showServiceListModal={showServiceListModal}
                 setShowServiceListModal={setShowServiceListModal}
                 addServiceIndex={addServiceIndex}
                 setAddServiceIndex={setAddServiceIndex}
                 selectedServiceData={selectedServiceData}
                 setSelectedServiceData={setSelectedServiceData}
                 setOpenDiscardDialog={setOpenDiscardDialog}
                 currentPackageName={currentPackageName}
                 setCurrentPackageName={setCurrentPackageName}
                />
            </div>
        </>
    )
}
