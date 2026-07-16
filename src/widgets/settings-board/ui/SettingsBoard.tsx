'use client';

import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LOCALE_LABELS, LOCALES, useLocaleStore, type Locale } from '@/src/features/locale';
import { THEMES, useThemeStore, type Theme } from '@/src/features/theme';
import { Panel, PanelHeader } from '@/src/shared/ui/Panel';
import { NotificationsPanel } from './NotificationsPanel';
import { OperatorPanel } from './OperatorPanel';
import { OptionGroup, type Option } from './OptionGroup';

const THEME_ICONS: Record<Theme, typeof Sun> = {
    light: Sun,
    dark: Moon,
    system: Monitor,
};

/**
 * Settings (TZ: «Настройки»).
 *
 * A single column at reading measure rather than a two-column grid: these are four unrelated
 * decisions made one at a time, and a grid would only invite the eye to compare a theme against a
 * notification. Nothing here is a form — every control commits on change and persists, so there is
 * no Save button to leave someone wondering whether they pressed it.
 */
export function SettingsBoard() {
    const t = useTranslations('settings');

    const theme = useThemeStore((state) => state.theme);
    const setTheme = useThemeStore((state) => state.setTheme);
    const locale = useLocaleStore((state) => state.locale);
    const setLocale = useLocaleStore((state) => state.setLocale);

    const themeOptions: Option<Theme>[] = THEMES.map((option) => {
        const Icon = THEME_ICONS[option];
        return { value: option, label: t(option), visual: <Icon className="size-4" /> };
    });

    // A flag would be the reflex here and it is the wrong mark: a flag names a country, not a
    // language. The tag is what the panel actually switches, set in the display serif.
    const localeOptions: Option<Locale>[] = LOCALES.map((option) => ({
        value: option,
        label: LOCALE_LABELS[option],
        visual: <span className="heading-primary text-sm uppercase">{option}</span>,
    }));

    return (
        <div className="max-w-[42rem] space-y-4">
            <p className="text-sm text-[var(--color-text-muted)]">{t('subtitle')}</p>

            <Panel>
                <PanelHeader title={t('appearance')} description={t('appearanceHint')} />
                <div className="p-4 md:p-5">
                    <OptionGroup
                        label={t('theme')}
                        value={theme}
                        options={themeOptions}
                        onChange={setTheme}
                        className="grid-cols-3"
                    />
                </div>
            </Panel>

            <Panel>
                <PanelHeader title={t('language')} description={t('languageHint')} />
                <div className="p-4 md:p-5">
                    <OptionGroup
                        label={t('language')}
                        value={locale}
                        options={localeOptions}
                        onChange={setLocale}
                        className="grid-cols-2"
                    />
                </div>
            </Panel>

            <NotificationsPanel />

            <OperatorPanel />

            {/* Persistence is a feature, and an invisible feature is not one: a page with no Save
                button has to say out loud that it saved. */}
            <p className="flex items-start gap-2 px-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-[var(--tone-positive-ink)]" />
                <span>
                    <span className="font-medium text-[var(--color-text-primary)]">{t('saved')}</span>{' '}
                    {t('savedHint')}
                </span>
            </p>
        </div>
    );
}
