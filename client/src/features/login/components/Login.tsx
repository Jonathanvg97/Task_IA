import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Eye,
  EyeOff,
  LogIn,
  BrainCircuit,
  Loader2,
} from "lucide-react";
import { useLogin } from "../hooks/useLogin";

// Esquema de validación con Zod
const formSchema = z.object({
  email: z.string().email("Por favor ingresa un email válido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export function Login() {
  const { login } = useLogin();
  //
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Configuración del formulario con React Hook Form y Zod
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Función que se ejecuta al enviar el formulario
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    await login(values.email, values.password);
  };
  //
  return (
    <div className="Login min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="absolute top-6 left-6 flex items-center gap-2">
        <BrainCircuit className="h-8 w-8 text-purple-400" />
        <span className="text-xl font-bold text-white">Task Manager IA</span>
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 mt-8">
            Bienvenido a{" "}
            <span className="text-purple-400">Task Manager IA</span>
          </h1>
          <p className="text-slate-300">
            Gestiona tus tareas con inteligencia artificial
          </p>
        </div>

        <Card className="bg-slate-800 border-slate-700 shadow-xl shadow-purple-900/20">
          <CardHeader className="space-y-4 pb-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-purple-500/10 p-3">
                <LogIn className="h-6 w-6 text-purple-400" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center text-white">
              Inicia sesión en tu cuenta
            </CardTitle>
            <CardDescription className="text-center text-slate-400">
              Ingresa tus credenciales para acceder a tu espacio de trabajo
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5"
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-300">
                        Correo electrónico
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="usuario@ejemplo.com"
                          className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 focus:ring-purple-500"
                          {...field}
                          disabled={form.formState.isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-slate-300">
                          Contraseña
                        </FormLabel>
                        <a
                          href="#"
                          className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                        >
                          ¿Olvidaste tu contraseña?
                        </a>
                      </div>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            className="bg-slate-700 border-slate-600 text-white pr-10 focus:ring-purple-500"
                            {...field}
                            disabled={form.formState.isSubmitting}
                          />
                          <button
                            type="button"
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={form.formState.isSubmitting}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Iniciando sesión...
                    </>
                  ) : (
                    <>
                      <LogIn className="mr-2 h-4 w-4" />
                      Iniciar sesión
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-sm text-slate-400">
          Al iniciar sesión, aceptas nuestros{" "}
          <a href="#" className="text-purple-400 hover:underline">
            Términos de Servicio
          </a>{" "}
          y{" "}
          <a href="#" className="text-purple-400 hover:underline">
            Política de Privacidad
          </a>
          .
        </div>
      </div>
    </div>
  );
}
