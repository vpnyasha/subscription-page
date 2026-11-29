import { modals } from '@mantine/modals'
import { ReactNode } from 'react'

import { DESKTOP_QUERY } from '@shared/constants'
import { openDimmedModal } from '@shared/utils/dim-modal'

import classes from './kimiko-sheet.module.css'

interface IOptions {
    /** Содержимое получает `close`, чтобы закрыть шторку после выбора. */
    render: (close: () => void) => ReactNode
    title: ReactNode
}

/**
 * Шторка как в макете: телефон — снизу, ПК — по центру. Ширина решается в
 * момент открытия: шторка живёт секунды, переворот экрана во время неё не важен.
 */
export function openKimikoSheet({ title, render }: IOptions) {
    const isDesktop = window.matchMedia(DESKTOP_QUERY).matches
    const close = () => modals.close(modalId)

    const modalId = openDimmedModal({
        title,
        centered: isDesktop,
        size: isDesktop ? 440 : undefined,
        classNames: isDesktop
            ? {
                  content: classes.dialog,
                  header: classes.header,
                  title: classes.title,
                  body: classes.body
              }
            : {
                  inner: classes.inner,
                  content: classes.content,
                  header: classes.header,
                  title: classes.title,
                  body: classes.body
              },
        transitionProps: isDesktop
            ? { transition: 'pop', duration: 180 }
            : { transition: 'slide-up', duration: 220 },
        children: render(close)
    })

    return modalId
}
