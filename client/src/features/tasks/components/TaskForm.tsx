import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { BrainCircuit, CalendarIcon, Loader2, Wand2 } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Priority, type TaskInterface } from "../types/task.interface";
import { useAuthUser } from "@/hooks/useAuthUser";
import { Roles } from "@/types/enumRoles";
import { motion } from "framer-motion";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTasks } from "../hooks/useTasks";
import { useEffect, useState } from "react";
import { useUsers } from "@/features/users/hooks/useUser";

const dateSchema = z.custom<Date>(
  (val) => val instanceof Date && !isNaN(val.getTime()),
  { message: "Selecciona una fecha válida" }
);

const taskSchema = z.object({
  title: z
    .string()
    .min(3, "El título debe tener al menos 3 caracteres")
    .max(100),
  description: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(500),
  done: z.boolean(),
  due_date: dateSchema,
  priority: z.enum(Priority),
  user: z.string().optional(),
});

export type TaskFormValues = z.infer<typeof taskSchema>;

export const TaskForm = () => {
  //
  const { users, isLoadingUser } = useUsers();
  const { userData } = useAuthUser();
  const {
    selectedTask,
    getTask,
    isLoading,
    createOrUpdateTask,
    suggestDescription,
  } = useTasks();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  //
  const [suggestedText, setSuggestedText] = useState<string>("");
  // Handler cuando se pide sugerencia
  const handleSuggestDescription = async (title: string) => {
    const response = await suggestDescription(title);
    if (response?.suggested_description) {
      setSuggestedText(response?.suggested_description);
    }
  };
  //
  const id = searchParams.get("id");
  const isModeCreate = useLocation().pathname.includes("create");

  //
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      done: false,
      due_date: new Date(),
      priority: Priority.LOW,
      user: "",
    },
  });

  // Cargar datos cuando es update
  useEffect(() => {
    if (!id && !isModeCreate) {
      navigate("/tasks");
      return;
    }
    if (id && !isModeCreate) {
      getTask(Number(id));
    }
  }, [id, navigate, isModeCreate, getTask]);

  // Resetear formulario cuando llega selectedTask
  useEffect(() => {
    if (selectedTask && !isModeCreate) {
      form.reset({
        title: selectedTask.title,
        description: selectedTask.description,
        done: selectedTask.done,
        due_date: selectedTask.due_date
          ? new Date(selectedTask.due_date)
          : new Date(),
        priority: selectedTask.priority,
        user: selectedTask.user ? selectedTask.user.toString() : "",
      });
    }
  }, [selectedTask, isModeCreate, form]);

  // Efecto máquina de escribir
  useEffect(() => {
    if (!suggestedText) return;

    let index = 0;
    form.setValue("description", ""); // limpiar antes de escribir

    const interval = setInterval(() => {
      index++;
      form.setValue("description", suggestedText.slice(0, index));
      if (index === suggestedText.length) {
        clearInterval(interval);
      }
    }, 40); // velocidad de escritura (40ms por letra)

    return () => clearInterval(interval);
  }, [suggestedText, form]);

  //
  const onSubmit = async (values: TaskFormValues) => {
    const task: Omit<TaskInterface, "id" | "created_at"> = {
      title: values.title,
      description: values.description,
      done: values.done,
      due_date: format(values.due_date, "yyyy-MM-dd"),
      priority: values.priority,
    };

    // Agregar user solo si es admin y tiene valor
    if (userData?.role === Roles.ADMIN && values.user) {
      task.user = Number(values.user);
    }

    await createOrUpdateTask({
      task,
      id: Number(id),
      isCreate: isModeCreate,
    });
  };

  //
  return (
    <div className="TaskForm min-h-screen flex flex-col gap-6 items-center justify-center bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex items-center gap-3 mb-6"
      >
        <BrainCircuit className="h-12 w-12 text-purple-400 drop-shadow-lg" />
        <h1 className="text-4xl md:text-5xl font-extrabold text-white">
          {isModeCreate ? "Nueva tarea" : "Actualizar tarea"}
        </h1>
      </motion.div>

      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-3xl"
      >
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200 p-6"
          >
            {/* Título */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="col-span-1">
                  <FormLabel className="font-semibold">Título</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Escribe el título de la tarea"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Prioridad */}
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem className="col-span-1">
                  <FormLabel className="font-semibold">Prioridad</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una prioridad" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Baja</SelectItem>
                      <SelectItem value="medium">Media</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.watch("title") && (
              <div className="flex flex-col gap-2 p-3 border rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground">
                  ¿Quieres que la IA te recomiende la descripción de la tarea?
                </p>

                <Button
                  type="button"
                  onClick={() => handleSuggestDescription(form.watch("title"))}
                  disabled={isLoading}
                  variant="secondary"
                  className="w-fit flex items-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generando...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      Recomendar con IA
                    </>
                  )}
                </Button>
              </div>
            )}
            {/* Descripción */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="col-span-1 md:col-span-2">
                  <FormLabel className="font-semibold">Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe la tarea..."
                      className="resize-none"
                      rows={4}
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Fecha de vencimiento */}
            <FormField
              control={form.control}
              name="due_date"
              render={({ field }) => (
                <FormItem className="col-span-1">
                  <FormLabel className="font-semibold">
                    Fecha de vencimiento
                  </FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className="w-full pl-3 text-left font-normal"
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Selecciona una fecha</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Checkbox */}
            <FormField
              control={form.control}
              name="done"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0 col-span-1">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(!!checked)}
                    />
                  </FormControl>
                  <FormLabel className="font-semibold">
                    ¿Tarea completada?
                  </FormLabel>
                </FormItem>
              )}
            />

            {/* Usuario (solo admin) */}
            {userData?.role === Roles.ADMIN && (
              <FormField
                control={form.control}
                name="user"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2">
                    <FormLabel className="font-semibold">Usuario</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Asignar a un usuario" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={String(user.id)}>
                            {user.username}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Botón */}
            <div className="col-span-1 md:col-span-2 flex justify-center">
              <Button
                type="submit"
                className="w-full md:w-1/2 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:opacity-90 text-white font-bold py-2 rounded-xl shadow-lg transition-all duration-300 cursor-pointer"
                disabled={isLoadingUser || isLoading || !form.formState.isDirty}
              >
                {isLoadingUser || isLoading
                  ? isModeCreate
                    ? "Creando..."
                    : "Actualizando..."
                  : isModeCreate
                  ? "Crear tarea"
                  : "Actualizar tarea"}
              </Button>
            </div>
          </form>
        </Form>
      </motion.div>
    </div>
  );
};
