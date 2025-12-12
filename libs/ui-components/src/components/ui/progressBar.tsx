import { cn } from "../../lib/utils";
import { Progress } from "./progress";

const ProgressBar = ({
    value,
    className
} : {
    value?: number
    className?: string
}) => <Progress className={cn('w-full', className)} value={value || 0} />;

export { ProgressBar };
