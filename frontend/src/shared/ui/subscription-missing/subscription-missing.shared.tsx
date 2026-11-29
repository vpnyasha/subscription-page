import { Button, Card, Center, Stack, Text, Title } from '@mantine/core'
import { TSubscriptionPageLanguageCode } from '@remnawave/subscription-page-types'
import { IconMessageCircle, IconShieldCheck } from '@tabler/icons-react'

/**
 * Заглушка для голого домена: панель отдаёт данные подписки только по ссылке
 * с ключом, поэтому корень сайта остаётся пустым. Тексты живут здесь —
 * baseTranslations такого ключа не содержат.
 */
const TEXTS: Record<string, { hint: string; support: string; title: string }> = {
    en: {
        title: 'Nothing here',
        hint: 'Open your personal subscription link — the one the bot gave you. The bare address shows nothing.',
        support: 'Contact support'
    },
    ru: {
        title: 'Здесь ничего нет',
        hint: 'Откройте персональную ссылку на подписку — ту, что выдал бот. Адрес без ключа ничего не показывает.',
        support: 'Написать в поддержку'
    }
}

interface IProps {
    lang: TSubscriptionPageLanguageCode
    supportUrl: string
}

export function SubscriptionMissingShared({ lang, supportUrl }: IProps) {
    const texts = TEXTS[lang] ?? TEXTS.en

    return (
        <Center p="md" pt="8vh" style={{ alignItems: 'flex-start' }}>
            <Card maw={420} px={22} py={28} radius="lg" w="100%">
                <Stack align="center" gap="sm">
                    <div
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: 16,
                            background: 'var(--kimiko-ink)',
                            color: 'var(--kimiko-on-ink)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <IconShieldCheck size={28} stroke={1.75} />
                    </div>

                    <Title c="var(--mantine-color-text)" fz={19} order={2} ta="center">
                        {texts.title}
                    </Title>

                    <Text c="dimmed" size="sm" ta="center">
                        {texts.hint}
                    </Text>

                    {supportUrl !== '' && (
                        <Button
                            color="kimiko"
                            component="a"
                            href={supportUrl}
                            fullWidth
                            h={48}
                            leftSection={<IconMessageCircle size={20} stroke={1.75} />}
                            radius="md"
                            rel="noopener noreferrer"
                            target="_blank"
                            variant="default"
                        >
                            {texts.support}
                        </Button>
                    )}
                </Stack>
            </Card>
        </Center>
    )
}
