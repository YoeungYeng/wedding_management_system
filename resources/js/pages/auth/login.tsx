import { Form, Head } from '@inertiajs/react';
import { Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';

type Props = {
    status?: string;
    defaultEmail?: string;
};

export default function Login({ status, defaultEmail }: Props) {
    const [email, setEmail] = useState(
        defaultEmail || 'yeng.yoeung@invareiv.com.kh',
    );
    const [password, setPassword] = useState('');

    return (
        <>
            <Head title="Admin Portal Login" />

            {status && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-center text-sm font-medium text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="flex flex-col gap-3.5">
                            {/* Email Input */}
                            <div className="grid gap-1.5">
                                <Label htmlFor="email" className="sr-only">
                                    Email Address (អ៊ីមែលបុគ្គលិក)
                                </Label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute top-3.5 left-4 size-5 text-amber-600/80 dark:text-amber-400" />
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        aria-label="Email Address (អ៊ីមែលបុគ្គលិក)"
                                        placeholder={
                                            defaultEmail ||
                                            'Enter your Email (អ៊ីមែល)'
                                        }
                                        className="h-12 rounded-2xl border-[#EFE0D5] bg-[#FFF9F5] pl-11 text-base text-stone-800 shadow-xs placeholder:text-stone-400 focus-visible:border-amber-400 focus-visible:ring-amber-400/25 md:text-base dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                                    />
                                </div>
                                <InputError message={errors.email} />
                            </div>

                            {/* Password Input */}
                            <div className="grid gap-1.5">
                                <Label htmlFor="password" className="sr-only">
                                    Password (ពាក្យសម្ងាត់)
                                </Label>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute top-3.5 left-4 z-10 size-5 text-amber-600/80 dark:text-amber-400" />
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        aria-label="Password (ពាក្យសម្ងាត់)"
                                        placeholder="Enter Password (ពាក្យសម្ងាត់)"
                                        className="h-12 rounded-2xl border-[#EFE0D5] bg-[#FFF9F5] pl-11 text-base text-stone-800 shadow-xs placeholder:text-stone-400 focus-visible:border-amber-400 focus-visible:ring-amber-400/25 md:text-base dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                                    />
                                </div>
                                <InputError message={errors.password} />
                            </div>

                            {/* Primary Golden Login Button (matching reference screenshot) */}
                            <Button
                                type="submit"
                                className="group relative mt-1 h-12 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[#FFD400] via-[#FACC15] to-[#F5B700] text-base font-bold text-[#5C1A24] shadow-lg shadow-amber-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#FACC15] hover:to-[#EAB308] hover:shadow-xl hover:shadow-amber-500/35 active:translate-y-0 active:scale-[0.985] dark:text-stone-950"
                                tabIndex={3}
                                disabled={processing}
                                data-test="login-button"
                            >
                                <span
                                    aria-hidden="true"
                                    className="animate-khmer-btn-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                                />
                                {processing ? (
                                    <Spinner className="relative z-10 size-5" />
                                ) : (
                                    <Lock className="relative z-10 size-4.5 transition-transform duration-200 group-hover:scale-110" />
                                )}
                                <span className="relative z-10">
                                    Login · ចូលប្រើប្រព័ន្ធ
                                </span>
                            </Button>
                        </div>

                        {/* Soft Blush Administrative Security Notice Pill */}
                        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/75 px-3.5 py-2.5 text-center dark:border-rose-500/25 dark:bg-rose-950/30">
                            <p className="text-sm leading-relaxed font-medium text-[#6D192B]/90 dark:text-rose-200">
                                🔒 គណនីបុគ្គលិកត្រូវបានបង្កើត និងកំណត់សិទ្ធិដោយ Admin ប៉ុណ្ណោះ
                            </p>
                        </div>

                        {/* Subtle Version & Powered By Footer */}
                        <div className="space-y-0.5 pt-1 text-center text-xs text-stone-500 dark:text-zinc-400">
                            <div>Version 1.0.0</div>
                            <div className="font-medium text-stone-600 dark:text-zinc-300">
                                Powered by Wedding Management System
                            </div>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: '👋 Welcome Back',
    description: 'Sign in to continue to',
    subtitleBrand: 'Wedding Management System',
    subtitleKhmer: 'ប្រព័ន្ធគ្រប់គ្រងពិធីមង្គលការ',
    hideBackLink: true,
};
