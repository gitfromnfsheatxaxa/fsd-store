import { StatusDot, type StatusTone } from '@/src/shared/ui/StatusDot';
import type { UserStatus } from '../model/types';

const TONES: Record<UserStatus, StatusTone> = {
    active: 'positive',
    inactive: 'neutral',
    pending: 'waiting',
};

const LABELS: Record<UserStatus, string> = {
    active: 'Active',
    inactive: 'Inactive',
    pending: 'Pending',
};

export function UserStatusBadge({ status }: { status: UserStatus }) {
    return <StatusDot tone={TONES[status]} label={LABELS[status]} />;
}
