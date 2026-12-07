"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Eye, EyeOff, Loader2, Mail, Lock, User, AlertCircle } from "lucide-react";
import { registerUser } from "@/actions/auth";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [passwordStrength, setPasswordStrength] = useState(0);

  const checkPasswordStrength = (password: string): number => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return Math.min(strength, 4);
  };

  const getStrengthColor = (strength: number) => {
    if (strength <= 1) return 'bg-red-500';
    if (strength === 2) return 'bg-yellow-500';
    if (strength === 3) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStrengthLabel = (strength: number) => {
    if (strength <= 1) return 'Muy débil';
    if (strength === 2) return 'Débil';
    if (strength === 3) return 'Media';
    return 'Fuerte';
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPasswordStrength(checkPasswordStrength(value));
    setFormErrors(prev => ({ ...prev, password: '' }));
  };

  const validateForm = (formData: FormData): string[] => {
    const errors: string[] = [];
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    const name = formData.get('name') as string;
    const lastName = formData.get('lastName') as string;
    const acceptTerms = formData.get('acceptTerms') === 'on';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Email inválido');
    }

    if (!password || password.length < 8) {
      errors.push('La contraseña debe tener al menos 8 caracteres');
    }

    if (password !== confirmPassword) {
      errors.push('Las contraseñas no coinciden');
    }

    if (!name || name.trim().length < 2) {
      errors.push('El nombre debe tener al menos 2 caracteres');
    }

    if (!lastName || lastName.trim().length < 2) {
      errors.push('Los apellidos deben tener al menos 2 caracteres');
    }

    if (!acceptTerms) {
      errors.push('Debes aceptar los términos y condiciones');
    }

    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setFormErrors({});

    const formData = new FormData(e.currentTarget);
    const errors = validateForm(formData);

    if (errors.length > 0) {
      setFormErrors({ form: errors.join('. ') });
      toast.error(errors[0]);
      setIsLoading(false);
      return;
    }

    const result = await registerUser(formData);

    if (result.success) {
      toast.success('¡Cuenta creada correctamente! Bienvenido.');
      router.push('/account');
      router.refresh();
    } else {
      toast.error(result.error || 'Error al crear la cuenta');
      setFormErrors({ form: result.error || 'Error al crear la cuenta' });
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-2xl">
              E
            </div>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Crear cuenta</h2>
          <p className="mt-2 text-gray-600">
            Regístrate para disfrutar de una mejor experiencia de compra
          </p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold">Regístrate</CardTitle>
            <CardDescription>
              Completa el formulario para crear tu cuenta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {formErrors.form && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formErrors.form}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Nombre *"
                  type="text"
                  name="name"
                  placeholder="Juan"
                  autoComplete="given-name"
                  required
                  disabled={isLoading}
                  error={formErrors.name}
                  icon={<User className="h-4 w-4 text-gray-400" />}
                />
                <Input
                  label="Apellidos *"
                  type="text"
                  name="lastName"
                  placeholder="García López"
                  autoComplete="family-name"
                  required
                  disabled={isLoading}
                  error={formErrors.lastName}
                  icon={<User className="h-4 w-4 text-gray-400" />}
                />
              </div>

              <Input
                label="Email *"
                type="email"
                name="email"
                placeholder="tu@email.com"
                autoComplete="email"
                required
                disabled={isLoading}
                error={formErrors.email}
                icon={<Mail className="h-4 w-4 text-gray-400" />}
              />

              <div className="relative">
                <Input
                  label="Contraseña *"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  error={formErrors.password}
                  onChange={handlePasswordChange}
                  icon={<Lock className="h-4 w-4 text-gray-400" />}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              {/* Password Strength Meter */}
              <div className="space-y-1">
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${getStrengthColor(passwordStrength)}`}
                    style={{ width: `${(passwordStrength / 4) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Fuerza de la contraseña: <span className="font-medium">{getStrengthLabel(passwordStrength)}</span>
                </p>
              </div>

              <div className="relative">
                <Input
                  label="Confirmar contraseña *"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  error={formErrors.confirmPassword}
                  icon={<Lock className="h-4 w-4 text-gray-400" />}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600"
                  aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              <Input
                label="Teléfono (opcional)"
                type="tel"
                name="phone"
                placeholder="+34 600 000 000"
                autoComplete="tel"
                disabled={isLoading}
                icon={<svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>}
              />

              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="acceptTerms"
                    required
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <div className="text-sm text-gray-600">
                    Acepto los <Link href="/terms" className="text-primary hover:underline">Términos y Condiciones</Link> y la <Link href="/privacy" className="text-primary hover:underline">Política de Privacidad</Link> *
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="acceptMarketing"
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <div className="text-sm text-gray-600">
                    Quiero recibir ofertas y novedades por email
                  </div>
                </label>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading} size="lg">
                {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Crear cuenta
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">O regístrate con</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={isLoading}
                onClick={() => toast.info('Registro con Google próximamente')}
              >
                <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={isLoading}
                onClick={() => toast.info('Registro con Apple próximamente')}
              >
                <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.05 20.653c-1.157.747-2.455.997-3.72.648-1.416-.392-2.65-1.26-3.695-2.532-.404-.488-.748-1.019-.967-1.612h.03c.53.7.91 1.278 1.218 1.753.752.855 1.53 1.412 2.364 1.644.664.2 1.343.237 2.064.032.676-.245 1.22-.753 1.595-1.538.403-.898.25-1.914-.51-2.724-.904-.95-2.163-1.533-3.55-1.46-.53.024-1.008.147-1.398.378-.542.297-.964.765-1.16 1.317-.553 1.527-.583 3.13-.115 4.713.208.702.523 1.366.926 1.966.932 1.412 2.376 2.086 3.955 1.71 1.386-.332 2.54-1.09 3.265-2.285.747-1.225.798-2.706.32-4.023-.58-1.558-1.805-2.875-3.47-3.752C6.416 11.573 3.88 13.19 2.25 15.57c-.315.466-.53 1.005-.64 1.588a42.537 42.537 0 00-.065 3.03c0 .58.06 1.148.18 1.652.65 2.116 2.012 3.885 3.91 5.048 1.573.96 3.476 1.388 5.438 1.042 1.436-.245 2.764-.862 3.89-1.772 1.047-.85 1.75-1.958 1.94-3.117.185-1.147-.248-2.286-1.08-3.255-.778-.91-1.812-1.575-2.977-1.865-.65-.16-1.357-.215-2.06-.081z"/>
                </svg>
                Apple
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-600">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}