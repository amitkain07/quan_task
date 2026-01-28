import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@radix-ui/react-dialog"
import { DialogFooter, DialogHeader } from "./dialog"
import { Button } from "./button"

const ConfirmationDialog = ({
    show,
    setShow,
    title,
    description,
    primaryBtnText = "Confirm",
    showSecondaryBtn = false,
    secndryBtnText = "Cancel",
    onYes
} : {
    show: boolean
    setShow: any
    title: string
    description: any
    primaryBtnText: string
    showSecondaryBtn?: boolean
    secndryBtnText?: string
    onYes : any
}) => {
    return (
        <Dialog open={show} onOpenChange={setShow}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{title}</DialogTitle>
                    </DialogHeader>
                    <DialogDescription>
                        {description}
                    </DialogDescription>
                    <DialogFooter>
                        <DialogTrigger asChild>
                            {showSecondaryBtn && <Button onClick={() => onYes()}>{secndryBtnText}</Button>}
                            <Button onClick={() => setShow(false)}>{primaryBtnText}</Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
    )
}

export default ConfirmationDialog;