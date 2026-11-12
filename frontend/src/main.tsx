import ReactDOM from 'react-dom/client'

import { applyDevThemeOverride } from '@shared/dev/theme-override'

import { App } from './app'

/* Стенд тем: ?theme=p в dev-сборке перекрывает выбор по username. В проде
   import.meta.env.DEV — false, и Rollup вырезает вызов вместе с модулем. */
if (import.meta.env.DEV) applyDevThemeOverride()

const root = ReactDOM.createRoot(document.getElementById('root')!)
root.render(<App />)
