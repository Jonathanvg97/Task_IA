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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BrainCircuit } from "lucide-react";
import { useAuthUser } from "@/hooks/useAuthUser";
import { Roles } from "@/types/enumRoles";
import { motion } from "framer-motion";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { useUsers } from "@/features/users/hooks/useUser";
import type { UserCreateInterface } from "@/features/users/types/user.interface";

const userSchema = z.object({
  username: z
    .string()
    .min(3, "El username debe tener al menos 3 caracteres")
    .max(50),
  email: z.string().email("El email no es válido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  role: z.enum(Roles),
});

export type TaskFormValues = z.infer<typeof userSchema>;

export const UserForm = () => {
  //
  const { isLoadingUser, createOrUpdateUser, getUser, selectedUser } =
    useUsers();
  const { userData } = useAuthUser();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  //

  //
  const id = searchParams.get("id");
  const isModeCreate = useLocation().pathname.includes("create");

  //
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      role: Roles.USER,
    },
  });

  // Cargar datos cuando es update
  useEffect(() => {
    if (!id && !isModeCreate) {
      navigate("/users");
      return;
    }
    if (id && !isModeCreate) {
      getUser(Number(id));
    }
  }, [id, navigate, isModeCreate, getUser]);

  // Resetear formulario cuando llega selectedUser
  useEffect(() => {
    if (selectedUser && !isModeCreate) {
      form.reset({
        username: selectedUser.username,
        email: selectedUser.email,
        password: "",
        role: selectedUser.role,
      });
    }
  }, [selectedUser, isModeCreate, form]);

  //
  const onSubmit = async (values: TaskFormValues) => {
    const user: UserCreateInterface = {
      username: values.username,
      email: values.email,
      password: values.password,
      role: values.role,
    };
    await createOrUpdateUser({
      user,
      id: Number(id),
      isCreate: isModeCreate,
    });
  };

  //
  return (
    <div className="UserForm min-h-screen flex flex-col gap-6 items-center justify-center bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex items-center gap-3 mb-6"
      >
        <BrainCircuit className="h-12 w-12 text-purple-400 drop-shadow-lg" />
        <h1 className="text-4xl md:text-5xl font-extrabold text-white">
          {isModeCreate ? "Nuevo usuario" : "Actualizar usuario"}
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
            {/* username */}
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem className="col-span-1">
                  <FormLabel className="font-semibold">Nombre</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Escribe el nombre del usuario"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/*email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="col-span-1">
                  <FormLabel className="font-semibold">Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Escribe el email del usuario"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/*password */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="col-span-1">
                  <FormLabel className="font-semibold">Password</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Escribe la contraseña del usuario"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Prioridad */}
            {userData?.role === Roles.ADMIN && (
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="col-span-1">
                    <FormLabel className="font-semibold">Rol</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un rol" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(Roles).map((role) => (
                          <SelectItem key={role} value={role}>
                            {role}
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
                disabled={isLoadingUser || !form.formState.isDirty}
              >
                {isLoadingUser
                  ? isModeCreate
                    ? "Creando..."
                    : "Actualizando..."
                  : isModeCreate
                  ? "Crear usuario"
                  : "Actualizar usuario"}
              </Button>
            </div>
          </form>
        </Form>
      </motion.div>
    </div>
  );
};
