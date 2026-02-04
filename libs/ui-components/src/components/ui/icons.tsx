"use client";

const DashboardIcon = ({ fill }: any) => {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M14.166 8.33366H15.8327C17.4993 8.33366 18.3327 7.50033 18.3327 5.83366V4.16699C18.3327 2.50033 17.4993 1.66699 15.8327 1.66699H14.166C12.4993 1.66699 11.666 2.50033 11.666 4.16699V5.83366C11.666 7.50033 12.4993 8.33366 14.166 8.33366Z"
        stroke={fill}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.16602 18.3337H5.83268C7.49935 18.3337 8.33268 17.5003 8.33268 15.8337V14.167C8.33268 12.5003 7.49935 11.667 5.83268 11.667H4.16602C2.49935 11.667 1.66602 12.5003 1.66602 14.167V15.8337C1.66602 17.5003 2.49935 18.3337 4.16602 18.3337Z"
        stroke={fill}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.99935 8.33366C6.8403 8.33366 8.33268 6.84127 8.33268 5.00033C8.33268 3.15938 6.8403 1.66699 4.99935 1.66699C3.1584 1.66699 1.66602 3.15938 1.66602 5.00033C1.66602 6.84127 3.1584 8.33366 4.99935 8.33366Z"
        stroke={fill}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.9993 18.3337C16.8403 18.3337 18.3327 16.8413 18.3327 15.0003C18.3327 13.1594 16.8403 11.667 14.9993 11.667C13.1584 11.667 11.666 13.1594 11.666 15.0003C11.666 16.8413 13.1584 18.3337 14.9993 18.3337Z"
        stroke={fill}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const ProposalIcon = ({ fill }: any) => {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17.5 5.83366V14.167C17.5 16.667 16.25 18.3337 13.3333 18.3337H6.66667C3.75 18.3337 2.5 16.667 2.5 14.167V5.83366C2.5 3.33366 3.75 1.66699 6.66667 1.66699H13.3333C16.25 1.66699 17.5 3.33366 17.5 5.83366Z"
        stroke={fill}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.084 3.75V5.41667C12.084 6.33333 12.834 7.08333 13.7507 7.08333H15.4173"
        stroke={fill}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66602 10.833H9.99935"
        stroke={fill}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66602 14.167H13.3327"
        stroke={fill}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const ExportIcon = ({ fill, className }: any) => {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M7.75 3.24956V4.74956H4V15.2496H16V8.49956H17.5V15.9996C17.5 16.1985 17.421 16.3892 17.2803 16.5299C17.1397 16.6705 16.9489 16.7496 16.75 16.7496H3.25C3.05109 16.7496 2.86032 16.6705 2.71967 16.5299C2.57902 16.3892 2.5 16.1985 2.5 15.9996V3.99956C2.5 3.80065 2.57902 3.60988 2.71967 3.46923C2.86032 3.32858 3.05109 3.24956 3.25 3.24956H7.75ZM15.2125 4.74956L13 2.53706L14.0605 1.47656L18.0655 5.48156C18.1284 5.54449 18.1711 5.62464 18.1885 5.71188C18.2058 5.79912 18.1969 5.88954 18.1629 5.97172C18.1288 6.05389 18.0712 6.12415 17.9973 6.1736C17.9234 6.22305 17.8364 6.24948 17.7475 6.24956H11.5C11.1022 6.24956 10.7206 6.4076 10.4393 6.6889C10.158 6.97021 10 7.35174 10 7.74956V12.2496H8.5V7.74956C8.5 6.95391 8.81607 6.19085 9.37868 5.62824C9.94129 5.06563 10.7044 4.74956 11.5 4.74956H15.2125Z"
        fill={fill}
      />
    </svg>
  );
};

const DocumentHubIcon = ({ fill = "#525866" }: { fill?: string }) => {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M15.2417 18.9582H4.75837C1.92504 18.9582 1.77504 17.3998 1.65004 16.1415L1.31671 11.9665C1.24171 11.1582 1.47504 10.3498 1.99171 9.69984C2.60837 8.94984 3.48337 8.5415 4.42504 8.5415H15.575C16.5 8.5415 17.375 8.94984 17.9667 9.65817L18.1084 9.84984C18.5584 10.4665 18.7584 11.2165 18.6834 11.9748L18.35 16.1332C18.225 17.3998 18.075 18.9582 15.2417 18.9582Z"
        fill={fill}
      />

      <path
        d="M17.0833 10.1836C16.7416 10.1836 16.4583 9.90023 16.4583 9.55856V8.0669C16.4583 5.58356 16.025 5.15023 13.5416 5.15023H11.4166C10.475 5.15023 10.15 4.81689 9.79163 4.34189L8.71663 2.91689C8.34996 2.43356 8.26663 2.31689 7.51663 2.31689H6.45829C3.97496 2.31689 3.54163 2.75023 3.54163 5.23356V9.52523C3.54163 9.86689 3.25829 10.1502 2.91663 10.1502C2.57496 10.1502 2.29163 9.86689 2.29163 9.52523V5.23356C2.29163 2.04189 3.26663 1.06689 6.45829 1.06689H7.52496C8.80829 1.06689 9.20829 1.48356 9.72496 2.16689L10.7916 3.58356C11.0166 3.88356 11.0333 3.90023 11.425 3.90023H13.55C16.7416 3.90023 17.7166 4.87523 17.7166 8.0669V9.55856C17.7083 9.90023 17.425 10.1836 17.0833 10.1836Z"
        fill={fill}
      />

      <path
        d="M12.1416 14.7915H7.85828C7.51661 14.7915 7.23328 14.5082 7.23328 14.1665C7.23328 13.8248 7.51661 13.5415 7.85828 13.5415H12.1416C12.4833 13.5415 12.7666 13.8248 12.7666 14.1665C12.7666 14.5082 12.4916 14.7915 12.1416 14.7915Z"
        fill={fill}
      />
    </svg>
  );
};

const JobManagementIcon = ({
  stroke = "#525866",
}: {
  stroke?: string;
}) => {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6.66636 18.3333H13.333C16.683 18.3333 17.283 16.9917 17.458 15.3583L18.083 8.69167C18.308 6.65833 17.7247 5 14.1664 5H5.83303C2.27469 5 1.69136 6.65833 1.91636 8.69167L2.54136 15.3583C2.71636 16.9917 3.31636 18.3333 6.66636 18.3333Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M6.66699 4.99996V4.33329C6.66699 2.85829 6.66699 1.66663 9.33366 1.66663H10.667C13.3337 1.66663 13.3337 2.85829 13.3337 4.33329V4.99996"
        stroke={stroke}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M11.6663 10.8333V11.6667C11.6663 11.675 11.6663 11.675 11.6663 11.6833C11.6663 12.5917 11.658 13.3333 9.99967 13.3333C8.34967 13.3333 8.33301 12.6 8.33301 11.6917V10.8333C8.33301 10 8.33301 10 9.16634 10H10.833C11.6663 10 11.6663 10 11.6663 10.8333Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M18.042 9.16663C16.117 10.5666 13.917 11.4 11.667 11.6833"
        stroke={stroke}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M2.18359 9.39172C4.05859 10.6751 6.17526 11.4501 8.33359 11.6917"
        stroke={stroke}
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export { DashboardIcon, ProposalIcon, ExportIcon, DocumentHubIcon ,JobManagementIcon};
