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
    secndryBtnText = "Cancel"
} : {
    show: boolean
    setShow: any
    title: string
    description: any
    primaryBtnText: string
    showSecondaryBtn?: boolean
    secndryBtnText?: string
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
                            {showSecondaryBtn && <Button>{secndryBtnText}</Button>}
                            <Button onClick={() => setShow(false)}>{primaryBtnText}</Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
    )
}

export default ConfirmationDialog;