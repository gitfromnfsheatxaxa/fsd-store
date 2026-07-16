import { dateWithin, intBetween, weightedPick } from '@/src/shared/lib/deterministic';
import { ANALYTICS_WINDOW_DAYS, REFERENCE_EPOCH } from '@/src/shared/lib/time';
import type { User, UserDto, UserStatus } from '../model/types';

/**
 * Weighted so the panel shows a believable population — a healthy store is mostly active
 * accounts with a tail of dormant and just-signed-up ones. A uniform split would read as
 * obviously synthetic.
 */
const STATUS_WEIGHTS: readonly (readonly [UserStatus, number])[] = [
    ['active', 68],
    ['inactive', 22],
    ['pending', 10],
];

/**
 * Fill in what dummyjson omits — status, signup date, lifetime order count.
 *
 * Every value is keyed on the user id, so a user's status is identical on the dashboard feed,
 * in the users table, and on the analytics page. See `shared/lib/deterministic.ts` for why
 * this must never be `Math.random()`.
 */
export function deriveUser(dto: UserDto): User {
    return {
        ...dto,
        fullName: `${dto.firstName} ${dto.lastName}`,
        status: weightedPick(`user:${dto.id}:status`, STATUS_WEIGHTS),
        registeredAt: dateWithin(`user:${dto.id}:registered`, REFERENCE_EPOCH, ANALYTICS_WINDOW_DAYS, 1.6),
        orderCount: intBetween(`user:${dto.id}:orders`, 0, 24),
    };
}
