import {
    ActionIcon,
    Badge,
    Button,
    Card,
    Group,
    Progress,
    Stack,
    Text
} from '@mantine/core'
import { IconCopy, IconPlugConnected, IconQrcode } from '@tabler/icons-react'
import clsx from 'clsx'

import { TelegramLogo } from '@shared/ui/telegram-logo'
import { ACCOUNT_LABEL } from '@shared/constants'
import { vibrate } from '@shared/utils/vibrate'

import { useSubscriptionHero } from './use-subscription-hero'
import classes from './subscription-info-hero.module.css'

interface IProps {
    isMobile: boolean
}

export const SubscriptionInfoHeroWidget = ({ isMobile }: IProps) => {
    const {
        badge,
        baseTranslations,
        displayName,
        expiresValue,
        handleConnect,
        handleCopy,
        handleShowQr,
        headline,
        hideGetLink,
        state,
        supportUrl,
        t,
        texts,
        trafficValue
    } = useSubscriptionHero()

    /*
     * У новичка строка «Трафик 0 / ∞» — не факт, а тот самый признак, по
     * которому блок и переключился: показывать её значит занимать место пустым
     * значением.
     */
    const rows: Array<{ label: string; value: string }> = [
        { label: ACCOUNT_LABEL, value: displayName },
        ...(state.kind === 'onboarding'
            ? []
            : [{ label: t(baseTranslations.bandwidth), value: trafficValue }]),
        { label: t(baseTranslations.expires), value: expiresValue }
    ]

    return (
        <Card
            className={classes.card}
            data-tone={state.tone}
            p={{ base: 'sm', xs: 'md', sm: 'lg', md: 'xl' }}
            radius="lg"
        >
            <Stack gap={isMobile ? 'sm' : 'md'}>
                <Group gap="sm" wrap="nowrap">
                    <Text className={classes.username} fw={700} size={isMobile ? 'lg' : 'xl'}>
                        {displayName}
                    </Text>
                    <Badge
                        className={classes.badge}
                        data-badge-tone={badge.tone}
                        radius="sm"
                        tt="none"
                        variant="light"
                    >
                        {badge.label}
                    </Badge>
                </Group>

                {state.kind === 'onboarding' ? (
                    <Stack gap={6}>
                        <Text className={clsx(classes.headline, classes.headlineCompact)}>
                            {texts.neverConnectedTitle}
                        </Text>
                        <Text c="dimmed" size="sm">
                            {texts.neverConnectedHint}
                        </Text>
                    </Stack>
                ) : (
                    <Stack gap={6}>
                        <Text className={classes.headline}>{headline}</Text>

                        {/*
                            Заполнение не тоньше 10px: при остатке в доли процента
                            полоса вырождалась в точку у левого края, которую легко
                            принять за артефакт рендера. Дорожка тонируется в цвет
                            состояния — тогда полоса читается целиком, а не одним
                            заполнением.
                        */}
                        <Progress
                            classNames={{
                                root: classes.progressRoot,
                                section: clsx(
                                    classes.progressSection,
                                    state.progress > 0 && classes.progressSectionFilled
                                )
                            }}
                            radius="xl"
                            size="sm"
                            value={state.progress}
                        />
                    </Stack>
                )}

                <Stack gap={0}>
                    {rows.map((row) => (
                        <Group
                            className={classes.row}
                            gap="sm"
                            justify="space-between"
                            key={row.label}
                            wrap="nowrap"
                        >
                            <Text c="dimmed" size="sm">
                                {row.label}
                            </Text>
                            <Text className={classes.rowValue} fw={600} size="sm">
                                {row.value}
                            </Text>
                        </Group>
                    ))}
                </Stack>

                {/*
                    У истёкшей подписки ссылка мертва: копировать и сканировать
                    нечего, единственное осмысленное действие — продлить.
                */}
                {state.kind === 'expired' && supportUrl !== '' && (
                    <Button
                        color="kimiko"
                        component="a"
                        fullWidth
                        href={supportUrl}
                        leftSection={<TelegramLogo size={18} />}
                        onClick={() => vibrate('tap')}
                        radius="md"
                        rel="noopener noreferrer"
                        target="_blank"
                        variant="filled"
                    >
                        {state.isRanOut ? texts.renew : texts.support}
                    </Button>
                )}

                {state.kind === 'onboarding' && (
                    <Button
                        color="kimiko"
                        fullWidth
                        leftSection={<IconPlugConnected size={18} />}
                        onClick={handleConnect}
                        radius="md"
                        size="md"
                        variant="filled"
                    >
                        {texts.connect}
                    </Button>
                )}

                {state.kind !== 'expired' && !hideGetLink && (
                    <Group gap="xs" wrap="nowrap">
                        <Button
                            color="kimiko"
                            flex={1}
                            leftSection={<IconCopy size={18} />}
                            onClick={handleCopy}
                            radius="md"
                            variant="light"
                        >
                            {t(baseTranslations.copyLink)}
                        </Button>
                        <ActionIcon
                            className={classes.qrButton}
                            onClick={handleShowQr}
                            radius="md"
                            size={36}
                            variant="default"
                        >
                            <IconQrcode size={18} />
                        </ActionIcon>
                    </Group>
                )}
            </Stack>
        </Card>
    )
}
