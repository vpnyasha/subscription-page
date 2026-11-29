export interface IPluralForms {
    few?: string
    many?: string
    one: string
    other: string
}

/** «1 шаг», «3 шага», «5 шагов» — категория из Intl.PluralRules текущего языка. */
export function plural(lang: string, count: number, forms: IPluralForms): string {
    const category = new Intl.PluralRules(lang).select(count)
    const word =
        (category === 'one' && forms.one) ||
        (category === 'few' && forms.few) ||
        (category === 'many' && forms.many) ||
        forms.other
    return `${count} ${word}`
}
