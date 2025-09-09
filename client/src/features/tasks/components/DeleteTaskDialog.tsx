import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DeleteTaskDialogProps {
  taskName: string;
  onConfirm: () => void;
  open: boolean;
  onClose: (open: boolean) => void;
  disabled: boolean;
}

export const DeleteTaskDialog = ({
  taskName,
  onConfirm,
  open,
  onClose,
  disabled,
}: DeleteTaskDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar tarea?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer. Se eliminará la tarea{" "}
            <span className="font-semibold">"{taskName}"</span> permanentemente.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel
            className="cursor-pointer"
            onClick={() => onClose(false)}
            disabled={disabled}
          >
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              onConfirm();
              onClose(false);
            }}
            disabled={disabled}
            className="bg-red-600 hover:bg-red-700 cursor-pointer"
          >
            {disabled ? "Eliminando..." : "Eliminar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
