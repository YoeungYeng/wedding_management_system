import { Form, Head } from '@inertiajs/react';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';

type Props = {
    status?: string;
    defaultEmail?: string;
};

export default function Login({ status, defaultEmail }: Props) {
    const [email, setEmail] = useState(defaultEmail || 'yeng.yoeung@invareiv.com.kh');
    const [password, setPassword] = useState('');

    return (
        <>
            <Head title="Staff & Admin Portal Login" />

            {status && (
                <div className="rounded-xl bg-emerald-50 p-3.5 text-center text-sm font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            {/* Email Input */}
                            <div className="grid gap-2">
                                <Label htmlFor="email" className="text-sm font-semibold text-foreground sm:text-base">
                                    Email Address (អ៊ីមែលបុគ្គលិក)
                                </Label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3.5 top-3.5 size-5 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        placeholder={defaultEmail || 'e.g. admin@wedding.com'}
                                        className="h-12 rounded-xl pl-11 text-base"
                                    />
                                </div>
                                <InputError message={errors.email} />
                            </div>

                            {/* Password Input */}
                            <div className="grid gap-2">
                                <Label htmlFor="password" className="text-sm font-semibold text-foreground sm:text-base">
                                    Password (ពាក្យសម្ងាត់)
                                </Label>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 z-10 size-5 text-muted-foreground" />
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        placeholder="••••••••"
                                        className="h-12 rounded-xl pl-11 text-base"
                                    />
                                </div>
                                <InputError message={errors.password} />
                            </div>

                            {/* Remember Me */}
                            <div className="flex items-center space-x-2.5 pt-1">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                    defaultChecked
                                    className="size-4.5"
                                />
                                <Label
                                    htmlFor="remember"
                                    className="cursor-pointer select-none text-sm text-foreground/80 sm:text-base"
                                >
                                    Remember me on this browser (ចងចាំការចូលប្រើ)
                                </Label>
                            </div>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="mt-2 h-12 w-full rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 text-base font-semibold text-white shadow-md shadow-rose-600/25 transition active:scale-[0.99] hover:from-rose-700 hover:to-rose-800"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing ? (
                                    <Spinner className="mr-2" />
                                ) : (
                                    <ArrowRight className="mr-2 size-5" />
                                )}
                                <span>Log In to Portal (ចូលប្រើប្រព័ន្ធ)</span>
                            </Button>
                        </div>

                        {/* Administrative Security Notice */}
                        <div className="rounded-2xl border border-border/60 bg-muted/50 p-3.5 text-center">
                            <div className="text-xs font-semibold text-foreground/90 sm:text-sm">
                                🔒 Administrator Provisioned Portal
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                                គណនីបុគ្គលិកត្រូវបានបង្កើត និងកំណត់សិទ្ធិដោយ Admin។
                            </p>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Staff & Administrator Login (ចូលប្រើប្រព័ន្ធ)',
    description: 'Enter your authorized email and password to access the wedding portal.',
};
