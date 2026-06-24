import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';

const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD')
  .optional()
  .or(z.literal(''));

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(120),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  dateOfBirth: dateStr,
  phone: z.string().max(20).optional().or(z.literal('')),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().max(255).optional().or(z.literal('')),
  emergencyContact: z.string().max(120).optional().or(z.literal('')),
  joinDate: dateStr,
  status: z.enum(['Active', 'Expired', 'Suspended']).default('Active'),
});

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  fullName: '',
  gender: undefined,
  dateOfBirth: '',
  phone: '',
  email: '',
  address: '',
  emergencyContact: '',
  joinDate: today(),
  status: 'Active',
};

function Field({ label, error, children, htmlFor }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error.message}</p>}
    </div>
  );
}

export default function MemberForm({ defaultValues, onSubmit, submitting }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { ...EMPTY, ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full Name" error={errors.fullName} htmlFor="fullName">
          <Input id="fullName" {...register('fullName')} placeholder="Jane Doe" />
        </Field>

        <Field label="Gender" error={errors.gender}>
          <Controller
            control={control}
            name="gender"
            render={({ field }) => (
              <Select value={field.value || ''} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </Field>

        <Field label="Date of Birth" error={errors.dateOfBirth} htmlFor="dateOfBirth">
          <Controller
            control={control}
            name="dateOfBirth"
            render={({ field }) => (
              <DatePicker
                id="dateOfBirth"
                placeholder="Select date"
                clearable
                value={field.value || ''}
                onChange={field.onChange}
              />
            )}
          />
        </Field>

        <Field label="Phone" error={errors.phone} htmlFor="phone">
          <Input id="phone" {...register('phone')} placeholder="0123456789" />
        </Field>

        <Field label="Email" error={errors.email} htmlFor="email">
          <Input id="email" type="email" {...register('email')} placeholder="jane@example.com" />
        </Field>

        <Field label="Emergency Contact" error={errors.emergencyContact} htmlFor="emergencyContact">
          <Input id="emergencyContact" {...register('emergencyContact')} placeholder="Name / phone" />
        </Field>

        <Field label="Join Date" error={errors.joinDate} htmlFor="joinDate">
          <Controller
            control={control}
            name="joinDate"
            render={({ field }) => (
              <DatePicker id="joinDate" value={field.value || ''} onChange={field.onChange} />
            )}
          />
        </Field>

        <Field label="Status" error={errors.status}>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Expired">Expired</SelectItem>
                  <SelectItem value="Suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </Field>
      </div>

      <Field label="Address" error={errors.address} htmlFor="address">
        <Textarea id="address" rows={2} {...register('address')} placeholder="Street, city…" />
      </Field>

      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save Member'}
        </Button>
      </div>
    </form>
  );
}
