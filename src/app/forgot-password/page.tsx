"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { requestPasswordReset } from "@/actions/auth";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'email' | 'success'>('email');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setFormErrors({});

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormErrors({ email: 'Email inválido' });
      setIsLoading(false);
      return;
    }

    const result = await requestPasswordReset(formData);

    if (result.success) {
      setStep('success');
      toast.success('Si el email existe, recibirás instrucciones para restablecer tu contraseña');
    } else {
      toast.error(result.error || 'Error al solicitar restablecimiento');
      setFormErrors({ form: result.error || 'Error al solicitar restablecimiento' });
    }

    setIsLoading(false);
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-2xl">
                E
              </div>
            </Link>
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-6">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">¡Email enviado!</h2>
            <p className="mt-2 text-gray-600">
              Hemos enviado un enlace para restablecer tu contraseña a tu correo electrónico.
              Revisa tu bandeja de entrada (y carpeta de spam).
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <Button className="w-full" onClick={() => setStep('email')}>
                  Volver a intentarlo
                </Button>
                <Button variant="outline" className="w-full" onClick={() => router.push('/login')}>
                  Iniciar sesión
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-2xl">
              E
            </div>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">¿Olvidaste tu contraseña?</h2>
          <p className="mt-2 text-gray-600">
            Introduce tu email y te enviaremos un enlace para restablecerla
          </p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold">Restablecer contraseña</CardTitle>
            <CardDescription>
              Te enviaremos un enlace seguro a tu email
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {formErrors.form && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{formErrors.form}</span>
                </div>
              )}

              <Input
                label="Email"
                type="email"
                name="email"
                placeholder="tu@email.com"
                autoComplete="email"
                required
                disabled={isLoading}
                error={formErrors.email}
                icon={<Mail className="h-4 w-4 text-gray-400" />}
              />

              <Button type="submit" className="w-full" disabled={isLoading} size="lg">
                {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Enviar enlace
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link href="/login" className="inline-flex items-center gap-1 text-primary hover:underline">
                <ArrowLeft className="h-4 w-4" />
                Volver al login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}