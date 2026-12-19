import { renderToString } from 'react-dom/server'
import App from './App'
export { routes } from './router'

export const render = (url: string) => renderToString(<App url={url} />)
