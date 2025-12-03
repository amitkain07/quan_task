import { cn } from "@/lib/utils";
import { Progress } from "../ui/progress";

export const title = "Empty Progress";

const ProgressBar = ({
    value,
    className
} : {
    value?: number
    className?: string
}) => <Progress className={cn('w-full', className)} value={value || 0} />;

export default ProgressBar;
